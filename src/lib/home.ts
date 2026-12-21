// Home's rules, as plain functions over rows. No React, no data source:
// the same code runs on mock data now and on Supabase rows after step 8.
import type { Letter, Post, Video } from '../types/content'
import { channelOf, type Channel } from '../data/channels'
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

// ---- Next 7 days ----------------------------------------------------------------

export type DayItem = { kind: 'letter'; letter: Letter } | { kind: 'post'; post: Post }
export type DayGroup = { date: string; items: DayItem[] }

const itemDate = (i: DayItem) => (i.kind === 'letter' ? i.letter.publish_date : i.post.post_date) ?? ''
// Letters first on a day (they're what the posts hang off), then posts in the order they were made.
const byDateLetterFirst = (a: DayItem, b: DayItem) =>
  itemDate(a).localeCompare(itemDate(b)) || (a.kind === b.kind ? 0 : a.kind === 'letter' ? -1 : 1)

/**
 * Everything going live from today to 6 days ahead (7 days in all), grouped by day, empty days left out:
 * letters on their publish date, posts on their post date.
 * `earlier`: anything dated before today that isn't out yet (posts not posted, letters not published).
 */
export function nextSevenDays(letters: Letter[], posts: Post[], today: string): { earlier: DayItem[]; days: DayGroup[] } {
  const last = addDays(today, 6)
  const items: DayItem[] = [
    ...letters.filter((l) => l.publish_date).map((letter) => ({ kind: 'letter' as const, letter })),
    ...posts.filter((p) => p.post_date).map((post) => ({ kind: 'post' as const, post })),
  ]
  const earlier = items
    .filter((i) => itemDate(i) < today && (i.kind === 'letter' ? i.letter.stage !== 'published' : i.post.status !== 'posted'))
    .sort(byDateLetterFirst)
  const days: DayGroup[] = []
  for (const i of items.filter((i) => itemDate(i) >= today && itemDate(i) <= last).sort(byDateLetterFirst)) {
    const date = itemDate(i)
    if (days.at(-1)?.date !== date) days.push({ date, items: [] })
    days.at(-1)!.items.push(i)
  }
  return { earlier, days }
}

// ---- Post today -----------------------------------------------------------------

const byTime = (a: Post, b: Post) => (a.post_time ?? '99').localeCompare(b.post_time ?? '99')

/**
 * What goes out today, in time order: letters publishing today and posts dated today that aren't out yet.
 * `earlier`: anything dated before today that still isn't marked as out.
 */
export function postToday(letters: Letter[], posts: Post[], today: string): { today: DayItem[]; earlier: DayItem[]; doneToday: number } {
  const dueLetters = letters.filter((l) => l.publish_date === today && l.stage !== 'published').map((letter) => ({ kind: 'letter' as const, letter }))
  const duePosts = posts.filter((p) => p.post_date === today && p.status !== 'posted').sort(byTime).map((post) => ({ kind: 'post' as const, post }))
  const earlier: DayItem[] = [
    ...letters.filter((l) => l.publish_date && l.publish_date < today && l.stage !== 'published').map((letter) => ({ kind: 'letter' as const, letter })),
    ...posts.filter((p) => p.post_date && p.post_date < today && p.status !== 'posted').map((post) => ({ kind: 'post' as const, post })),
  ].sort(byDateLetterFirst)
  const doneToday = posts.filter((p) => p.post_date === today && p.status === 'posted').length
  return { today: [...dueLetters, ...duePosts], earlier, doneToday }
}

// ---- The week per channel -------------------------------------------------------

export type ChannelWeek = {
  channel: Channel
  /** Seven days, Monday first. */
  days: DayItem[][]
  /** Posts in the week (the letter isn't counted against the rhythm). */
  count: number
}

/**
 * One row per channel, seven day cells each. The letter sits in the Substack row on its publish date.
 * `channels` carries the rules (rhythm, best days) from the channel_rules table: see useChannels().
 */
export function weekByChannel(letters: Letter[], posts: Post[], start: string, channels: readonly Channel[]): ChannelWeek[] {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  return channels.map((channel) => {
    const mine = posts.filter((p) => p.post_date && channelOf(channels, p.platform).id === channel.id)
    const days = dates.map((date) => {
      const items: DayItem[] = mine.filter((p) => p.post_date === date).sort(byTime).map((post) => ({ kind: 'post' as const, post }))
      if (channel.id === 'substack')
        items.unshift(...letters.filter((l) => l.publish_date === date).map((letter) => ({ kind: 'letter' as const, letter })))
      return items
    })
    const count = days.flat().filter((i) => i.kind === 'post').length
    return { channel, days, count }
  })
}
