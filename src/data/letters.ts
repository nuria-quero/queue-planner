// Screens read and change letters only through these hooks and actions.
import { useMemo } from 'react'
import type { Letter, LetterStage } from '../types/content'
import { supabase } from '../lib/supabase'
import { nowIso } from './store'
import { cancelSaves, lettersTable, loadState, mutate, postsTable, queueSave, videosTable } from './tables'

type Result<T> = { data: T; loading: boolean }
const useLoading = () => loadState.use().state !== 'ready'

export function useLetters(): Result<Letter[]> {
  return { data: lettersTable.use(), loading: useLoading() }
}

export function useLetter(id: string | null | undefined): Result<Letter | null> {
  const all = lettersTable.use()
  const data = useMemo(() => all.find((l) => l.id === id) ?? null, [all, id])
  return { data, loading: useLoading() }
}

export type LetterEditable = Partial<Omit<Letter, 'id' | 'created_at' | 'updated_at'>>

function blankLetter(title: string): Letter {
  const now = nowIso()
  return {
    id: crypto.randomUUID(),
    title,
    idea_no: Math.max(0, ...lettersTable.get().map((l) => l.idea_no ?? 0)) + 1,
    stage: 'idea',
    format: null,
    pillar: null,
    main_job: null,
    first_win: null,
    publish_date: null,
    publish_time: null,
    substack_url: null,
    talking_points: null,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    premise_angle: null,
    why_readers_care: null,
    builds: null,
    suggested_format: null,
    strategy_territory: null,
    strategy_ref: null,
    strategy_rank: null,
    strategy_score: null,
    strategy_why_here: null,
    strategy_status: null,
    strategy_note: null,
    conversion_hook: null,
    notes_plan: null,
    created_at: now,
    updated_at: now,
  }
}

async function insertLetter(letter: Letter): Promise<boolean> {
  return mutate(
    () => lettersTable.set([...lettersTable.get(), letter]),
    () => supabase.from('letters').insert({ id: letter.id, title: letter.title, idea_no: letter.idea_no, stage: letter.stage }),
    'the new letter',
  )
}

/** Quick-add a raw idea: just a title, stage idea, next idea number. */
export async function addIdea(title: string): Promise<Letter> {
  const letter = blankLetter(title.trim())
  await insertLetter(letter)
  return letter
}

/** "New letter": stage idea, blank title, next idea number. Resolves null if it couldn't be saved. */
export async function createLetter(): Promise<Letter | null> {
  const letter = blankLetter('')
  return (await insertLetter(letter)) ? letter : null
}

/** For typing (title, text fields): shows at once, saves after a pause. */
export function editLetter(id: string, patch: LetterEditable) {
  queueSave('letters', id, patch)
}

/** For picks (stage, pillar, dates…): saves at once, undone if it fails. */
export async function setLetterFields(id: string, patch: LetterEditable): Promise<void> {
  await mutate(
    () => lettersTable.set(lettersTable.get().map((l) => (l.id === id ? { ...l, ...patch } : l))),
    () => supabase.from('letters').update(patch).eq('id', id),
  )
}

export const setLetterStage = (id: string, stage: LetterStage) => setLetterFields(id, { stage })

/** Delete a letter. Its posts and videos stay, unlinked (the database does the same: on delete set null). */
export async function deleteLetter(id: string): Promise<boolean> {
  cancelSaves('letters', id)
  return mutate(
    () => {
      lettersTable.set(lettersTable.get().filter((l) => l.id !== id))
      postsTable.set(postsTable.get().map((p) => (p.letter_id === id ? { ...p, letter_id: null } : p)))
      videosTable.set(videosTable.get().map((v) => (v.letter_id === id ? { ...v, letter_id: null } : v)))
    },
    () => supabase.from('letters').delete().eq('id', id),
    'the delete',
  )
}
