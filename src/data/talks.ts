// Screens read and change talks (talks, pitches, workshops, juries) only through these hooks and actions.
import { useMemo } from 'react'
import type { Post, Talk, TalkKind, TalkStatus } from '../types/content'
import { supabase } from '../lib/supabase'
import { nowIso } from './store'
import { cancelSaves, loadState, mutate, postsTable, queueSave, talksTable } from './tables'

type Result<T> = { data: T; loading: boolean }
const useLoading = () => loadState.use().state !== 'ready'

export function useTalks(): Result<Talk[]> {
  return { data: talksTable.use(), loading: useLoading() }
}

export function useTalk(id: string | undefined): Result<Talk | null> {
  const all = talksTable.use()
  const data = useMemo(() => all.find((t) => t.id === id) ?? null, [all, id])
  return { data, loading: useLoading() }
}

/** Posts about this talk, soonest first. */
export function usePostsForTalk(talkId: string | undefined): Result<Post[]> {
  const all = postsTable.use()
  const data = useMemo(
    () => all.filter((p) => p.talk_id === talkId).sort((a, b) => (a.post_date ?? '9999').localeCompare(b.post_date ?? '9999')),
    [all, talkId],
  )
  return { data, loading: useLoading() }
}

export { talkDate } from '../lib/talks'

export type TalkEditable = Partial<Omit<Talk, 'id' | 'created_at' | 'updated_at'>>

/** Quick-add from the Talks page: a title and a kind, status idea, nothing else yet. */
export async function addTalk(title: string, kind: TalkKind): Promise<Talk> {
  const now = nowIso()
  const talk: Talk = {
    id: crypto.randomUUID(),
    title: title.trim(),
    kind,
    event: null,
    status: 'idea',
    event_date: null,
    deadline: null,
    fee_note: null,
    link: null,
    notes: null,
    created_at: now,
    updated_at: now,
  }
  await mutate(
    () => talksTable.set([...talksTable.get(), talk]),
    () => supabase.from('talks').insert({ id: talk.id, title: talk.title, kind, status: talk.status }),
    'the new talk',
  )
  return talk
}

/** For typing (title, event, fee, link, notes): shows at once, saves after a pause. */
export function editTalk(id: string, patch: TalkEditable) {
  queueSave('talks', id, patch)
}

/** For picks (status, kind, dates): saves at once, undone if it fails. */
export async function setTalkFields(id: string, patch: TalkEditable): Promise<void> {
  await mutate(
    () => talksTable.set(talksTable.get().map((t) => (t.id === id ? { ...t, ...patch } : t))),
    () => supabase.from('talks').update(patch).eq('id', id),
  )
}

export const setTalkStatus = (id: string, status: TalkStatus) => setTalkFields(id, { status })

/** Deleting a talk keeps its posts, just no longer linked (the database does the same: on delete set null). */
export async function deleteTalk(id: string): Promise<boolean> {
  cancelSaves('talks', id)
  return mutate(
    () => {
      talksTable.set(talksTable.get().filter((t) => t.id !== id))
      postsTable.set(postsTable.get().map((p) => (p.talk_id === id ? { ...p, talk_id: null } : p)))
    },
    () => supabase.from('talks').delete().eq('id', id),
    'the delete',
  )
}
