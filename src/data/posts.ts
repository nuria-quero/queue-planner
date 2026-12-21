// Screens read and change posts only through these hooks and actions.
import { useMemo } from 'react'
import type { Platform, Post, PostStatus, ShortPlatform } from '../types/content'
import { supabase } from '../lib/supabase'
import { nowIso } from './store'
import { cancelSaves, loadState, mutate, postsTable, queueSave } from './tables'

type Result<T> = { data: T; loading: boolean }
const useLoading = () => loadState.use().state !== 'ready'

const byDate = (a: Post, b: Post) => (a.post_date ?? '9999').localeCompare(b.post_date ?? '9999')

function countBy(posts: Post[], key: 'letter_id' | 'video_id') {
  const counts: Record<string, number> = {}
  for (const p of posts) {
    const id = p[key]
    if (id) counts[id] = (counts[id] ?? 0) + 1
  }
  return counts
}

function newPost(fields: Pick<Post, 'title' | 'platform'> & Partial<Post>): Post {
  const now = nowIso()
  return {
    id: crypto.randomUUID(),
    status: 'planned',
    post_date: null,
    post_time: null,
    kind: null,
    audience: null,
    goal: null,
    how: null,
    asset_link: null,
    hook: null,
    angle: null,
    link: null,
    draft: null,
    letter_id: null,
    video_id: null,
    talk_id: null,
    created_at: now,
    updated_at: now,
    ...fields,
  }
}

/** A row as the database takes it: everything but the timestamps it sets itself. */
function toRow(post: Post) {
  const { created_at: _c, updated_at: _u, ...row } = post
  return row
}

function insert(post: Post) {
  const { id, title, platform, status, hook, letter_id, video_id } = post
  return mutate(
    () => postsTable.set([...postsTable.get(), post]),
    () => supabase.from('posts').insert({ id, title, platform, status, hook, letter_id, video_id }),
    'the new post',
  )
}

// ---- active / backlog / posted ------------------------------------------------

/**
 * Where a post sits. Nothing is ever hidden for good; views just start on what's active.
 * - posted: out.
 * - active: has a date, or is already drafted or ready.
 * - backlog: planned with no date yet (most of what came in from Notion and the strategy).
 */
export type PostBucket = 'active' | 'backlog' | 'posted'
export const POST_BUCKETS = ['active', 'backlog', 'posted'] as const

export function postBucket(p: Post): PostBucket {
  if (p.status === 'posted') return 'posted'
  return p.post_date || p.status !== 'planned' ? 'active' : 'backlog'
}

// ---- reads ------------------------------------------------------------------

export function usePosts(): Result<Post[]> {
  return { data: postsTable.use(), loading: useLoading() }
}

export function usePost(id: string | undefined): Result<Post | null> {
  const all = postsTable.use()
  const data = useMemo(() => all.find((p) => p.id === id) ?? null, [all, id])
  return { data, loading: useLoading() }
}

export function usePostsForLetter(letterId: string | undefined): Result<Post[]> {
  const all = postsTable.use()
  const data = useMemo(() => all.filter((p) => p.letter_id === letterId).sort(byDate), [all, letterId])
  return { data, loading: useLoading() }
}

export function usePostsForVideo(videoId: string | undefined): Result<Post[]> {
  const all = postsTable.use()
  const data = useMemo(() => all.filter((p) => p.video_id === videoId).sort(byDate), [all, videoId])
  return { data, loading: useLoading() }
}

/** Number of posts per letter id. */
export function usePostCountsByLetter(): Result<Record<string, number>> {
  const all = postsTable.use()
  return { data: useMemo(() => countBy(all, 'letter_id'), [all]), loading: useLoading() }
}

/** Number of shorts per video id. */
export function usePostCountsByVideo(): Result<Record<string, number>> {
  const all = postsTable.use()
  return { data: useMemo(() => countBy(all, 'video_id'), [all]), loading: useLoading() }
}

// ---- writes -----------------------------------------------------------------

/** Quick-add from the Posts page: title + platform, planned, no date, not linked. */
export async function addPost(title: string, platform: Platform): Promise<Post> {
  const post = newPost({ title: title.trim(), platform })
  await insert(post)
  return post
}

/** Plan a short cut from a video: status planned, no date yet. The hook doubles as the title for now. */
export async function planShort(videoId: string, platform: ShortPlatform, hook: string): Promise<Post> {
  const text = hook.trim()
  const post = newPost({ title: text, hook: text, platform, video_id: videoId })
  await insert(post)
  return post
}

/** A plan pasted in from Claude: new posts go in together, changed ones are updated. All or nothing. */
export async function importPlan(
  created: (Pick<Post, 'title' | 'platform'> & Partial<Post>)[],
  updated: { id: string; patch: PostEditable }[],
): Promise<boolean> {
  const fresh = created.map((c) => newPost(c))
  return mutate(
    () => {
      const patches = new Map(updated.map((u) => [u.id, u.patch]))
      postsTable.set([...postsTable.get().map((p) => (patches.has(p.id) ? { ...p, ...patches.get(p.id) } : p)), ...fresh])
    },
    async () => {
      if (fresh.length) {
        const { error } = await supabase.from('posts').insert(fresh.map(toRow))
        if (error) return { error }
      }
      for (const u of updated) {
        const { error } = await supabase.from('posts').update(u.patch).eq('id', u.id)
        if (error) return { error }
      }
      return { error: null }
    },
    'the plan',
  )
}

export type PostEditable = Partial<Omit<Post, 'id' | 'created_at' | 'updated_at'>>

/** For typing (title, hook, link, draft): shows at once, saves after a pause. */
export function editPost(id: string, patch: PostEditable) {
  queueSave('posts', id, patch)
}

/** For picks: saves at once, undone if it fails. */
export async function setPostFields(id: string, patch: PostEditable): Promise<void> {
  await mutate(
    () => postsTable.set(postsTable.get().map((p) => (p.id === id ? { ...p, ...patch } : p))),
    () => supabase.from('posts').update(patch).eq('id', id),
  )
}

export const setPostStatus = (id: string, status: PostStatus) => setPostFields(id, { status })

/** Made from a letter OR a video (or neither): setting one always clears the other. */
export function setPostSource(id: string, source: { letter_id: string } | { video_id: string } | null) {
  const patch = {
    letter_id: source && 'letter_id' in source ? source.letter_id : null,
    video_id: source && 'video_id' in source ? source.video_id : null,
  }
  return setPostFields(id, patch)
}

export async function deletePost(id: string): Promise<boolean> {
  cancelSaves('posts', id)
  return mutate(
    () => postsTable.set(postsTable.get().filter((p) => p.id !== id)),
    () => supabase.from('posts').delete().eq('id', id),
    'the delete',
  )
}
