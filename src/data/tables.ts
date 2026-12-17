// The signed-in user's rows, mirrored in memory. Only src/data/* imports this.
//
// After sign-in, loadAll() reads the three tables once (a single user's content is small).
// Screens read from these in-memory tables, so every change shows everywhere at once.
//
// Two ways to write:
// - mutate(): for one-off changes (a status pick, a quick-add, a delete). Applied locally,
//   sent at once, rolled back with a notice if Supabase says no.
// - queueSave(): for typing. Applied locally on every keystroke, sent 0.8 s after the
//   last one (or on blur). If it fails, the text stays on screen and a notice says so.
import type { Letter, Post, Video } from '../types/content'
import { supabase } from '../lib/supabase'
import { createBox, createTable, type Table } from './store'

export const lettersTable = createTable<Letter>()
export const videosTable = createTable<Video>()
export const postsTable = createTable<Post>()

export type TableName = 'letters' | 'videos' | 'posts'
const TABLES: Record<TableName, Table<{ id: string }>> = {
  letters: lettersTable as unknown as Table<{ id: string }>,
  videos: videosTable as unknown as Table<{ id: string }>,
  posts: postsTable as unknown as Table<{ id: string }>,
}

export type LoadState = { state: 'idle' | 'loading' | 'ready' | 'error'; error?: string }
export const loadState = createBox<LoadState>({ state: 'idle' })

/** Last failed save, shown as a small notice. */
export const saveError = createBox<string | null>(null)

/** Drives the "Saving… / Saved" indicator. */
/** queued: edits waiting for the typing pause; pending: requests in flight. */
export type SaveStatus = { queued: number; pending: number; failed: boolean; savedOnce: boolean }
export const saveStatus = createBox<SaveStatus>({ queued: 0, pending: 0, failed: false, savedOnce: false })
const setQueued = (queued: number) => saveStatus.set({ ...saveStatus.get(), queued })

async function tracked<T extends { error: { message: string } | null }>(op: () => PromiseLike<T>): Promise<T> {
  saveStatus.set({ ...saveStatus.get(), pending: saveStatus.get().pending + 1 })
  const result = await op()
  const s = saveStatus.get()
  saveStatus.set({ ...s, pending: s.pending - 1, failed: Boolean(result.error), savedOnce: true })
  return result
}

export async function loadAll(): Promise<void> {
  loadState.set({ state: 'loading' })
  const [l, v, p] = await Promise.all([
    supabase.from('letters').select('*'),
    supabase.from('videos').select('*'),
    supabase.from('posts').select('*'),
  ])
  const error = l.error ?? v.error ?? p.error
  if (error) {
    loadState.set({ state: 'error', error: error.message })
    return
  }
  const byCreated = <T extends { created_at: string }>(rows: T[]) =>
    [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))
  lettersTable.set(byCreated(l.data as Letter[]))
  videosTable.set(byCreated(v.data as Video[]))
  postsTable.set(byCreated(p.data as Post[]))
  loadState.set({ state: 'ready' })
}

/** Forget everything (on sign-out). */
export function clearAll() {
  lettersTable.set([])
  videosTable.set([])
  postsTable.set([])
  loadState.set({ state: 'idle' })
}

/**
 * One-off write: change the local tables now, then persist.
 * If Supabase rejects it, put every table back as it was and show a notice.
 */
export async function mutate(
  local: () => void,
  remote: () => PromiseLike<{ error: { message: string } | null }>,
  what = 'that change',
): Promise<boolean> {
  const before = { l: lettersTable.get(), v: videosTable.get(), p: postsTable.get() }
  local()
  const { error } = await tracked(remote)
  if (error) {
    lettersTable.set(before.l)
    videosTable.set(before.v)
    postsTable.set(before.p)
    saveError.set(`Couldn't save ${what}. ${error.message}`)
    return false
  }
  return true
}

/** Change fields of one row in memory only (everything on screen updates). */
export function patchLocal(table: TableName, id: string, patch: Record<string, unknown>) {
  const t = TABLES[table]
  t.set(t.get().map((r) => (r.id === id ? { ...r, ...patch } : r)))
}

// ---- typing: debounced saves, merged per row ---------------------------------

const SAVE_DELAY_MS = 800
type Pending = { table: TableName; id: string; patch: Record<string, unknown>; timer: ReturnType<typeof setTimeout> }
const pending = new Map<string, Pending>()

async function sendPending(key: string) {
  const job = pending.get(key)
  if (!job) return
  clearTimeout(job.timer)
  pending.delete(key)
  setQueued(pending.size)
  const { error } = await tracked(() => supabase.from(job.table).update(job.patch).eq('id', job.id))
  // Keep the text on screen either way; just say it didn't save.
  if (error) saveError.set(`Couldn't save your last edit. Your text is still here; it'll try again when you next type. ${error.message}`)
}

/** Show the change now; save it 0.8 s after the last change to this row. */
export function queueSave(table: TableName, id: string, patch: Record<string, unknown>) {
  patchLocal(table, id, patch)
  const key = `${table}:${id}`
  const existing = pending.get(key)
  if (existing) clearTimeout(existing.timer)
  const merged = { ...existing?.patch, ...patch }
  pending.set(key, { table, id, patch: merged, timer: setTimeout(() => void sendPending(key), SAVE_DELAY_MS) })
  setQueued(pending.size)
}

/** Save anything still waiting (on blur, before leaving the page). */
export function flushSaves() {
  for (const key of [...pending.keys()]) void sendPending(key)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushSaves)
  window.addEventListener('beforeunload', (e) => {
    if (pending.size > 0) {
      flushSaves()
      e.preventDefault()
    }
  })
}

/** Drop any queued save for a row (it's being deleted). */
export function cancelSaves(table: TableName, id: string) {
  const key = `${table}:${id}`
  const job = pending.get(key)
  if (job) clearTimeout(job.timer)
  pending.delete(key)
  setQueued(pending.size)
}
