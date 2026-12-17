// Home's rules, as plain functions over rows. No React, no data source:
// the same code runs on mock data now and on Supabase rows after step 8.
import type { Letter, Post, Video } from '../types/content'
import { addDays, weekOf } from './dates'
import { displayTitle } from './titles'

const dateThenNo = (a: Letter, b: Letter) =>
  (a.publish_date ?? '9999').localeCompare(b.publish_date ?? '9999') || (a.idea_no ?? 0) - (b.idea_no ?? 0)

/**
 * The letter due this week: the one whose publish_date falls in the current week (Mon–Sun);
 * otherwise the earliest letter in next_up or drafted.
 */
export function thisWeeksLetter(letters: Letter[], today: string): Letter | null {
  const { start, end } = weekOf(today)
  const inWeek = letters.filter((l) => l.publish_date && l.publish_date >= start && l.publish_date <= end).sort(dateThenNo)
  if (inWeek.length) return inWeek[0]
  const queued = letters.filter((l) => l.stage === 'next_up' || l.stage === 'drafted').sort(dateThenNo)
  return queued[0] ?? null
}

export type ShelfCounts = { videosReady: number; postsReady: number; ideasWaiting: number; postedLast30: number }

export function shelfCounts(letters: Letter[], posts: Post[], videos: Video[], today: string): ShelfCounts {
  const from = addDays(today, -30)
  return {
    videosReady: videos.filter((v) => v.status === 'ready').length,
    postsReady: posts.filter((p) => p.status === 'ready').length,
    // Everything on the Ideas tab: raw ideas and next up.
    ideasWaiting: letters.filter((l) => l.stage === 'idea' || l.stage === 'next_up').length,
    postedLast30: posts.filter((p) => p.status === 'posted' && p.post_date && p.post_date >= from && p.post_date <= today).length,
  }
}

export type Move = { key: string; headline: string; detail?: string; to: string; action: string }

const byPostDate = (a: Post, b: Post) => (a.post_date ?? '9999').localeCompare(b.post_date ?? '9999')

/**
 * Every valid "next best move", in rule order. Home shows the first;
 * "something else" steps through the rest. Never empty.
 */
export function nextMoves(letters: Letter[], posts: Post[], videos: Video[], today: string): Move[] {
  const moves: Move[] = []

  // 1. No letter drafted for this week → draft it.
  const letter = thisWeeksLetter(letters, today)
  if (!letter) {
    moves.push({ key: 'draft', headline: "Draft this week's letter", detail: 'Pick one from your ideas first.', to: '/ideas', action: 'Open ideas' })
  } else if (letter.stage === 'idea' || letter.stage === 'next_up') {
    moves.push({ key: 'draft', headline: "Draft this week's letter", detail: displayTitle(letter.title), to: `/letters/${letter.id}`, action: 'Open the letter' })
  }

  // 2. A post that's ready → post it (soonest date first).
  for (const p of posts.filter((p) => p.status === 'ready').sort(byPostDate)) {
    moves.push({ key: `post-${p.id}`, headline: 'Post this', detail: displayTitle(p.title), to: `/posts/${p.id}`, action: 'Open the post' })
  }

  // 3. A video that's edited → finish it.
  for (const v of videos.filter((v) => v.status === 'edited')) {
    moves.push({ key: `finish-${v.id}`, headline: 'Finish this video', detail: displayTitle(v.topic), to: `/videos/${v.id}`, action: 'Open the video' })
  }

  // 4. A video that's shot → edit it.
  for (const v of videos.filter((v) => v.status === 'shot')) {
    moves.push({ key: `edit-${v.id}`, headline: 'Edit this video', detail: displayTitle(v.topic), to: `/videos/${v.id}`, action: 'Open the video' })
  }

  // 5. A video idea in the bank → shoot something.
  for (const v of videos.filter((v) => v.status === 'idea')) {
    moves.push({ key: `shoot-${v.id}`, headline: 'Shoot something from the bank', detail: displayTitle(v.topic), to: `/videos/${v.id}`, action: 'Open the video' })
  }

  // 6. Nothing at all.
  if (moves.length === 0) {
    moves.push({ key: 'idle', headline: 'Nothing to do.', detail: 'Add an idea when one comes.', to: '/ideas', action: 'Add an idea' })
  }
  return moves
}
