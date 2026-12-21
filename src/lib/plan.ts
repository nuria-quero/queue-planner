// Two ways in and out of Queue for the weekly planning chat with Claude:
// - weekAsText(): the week as plain text, to copy and paste into the chat.
// - parsePlan(): a plan pasted back from the chat (JSON), checked and turned into posts.
// Plain functions, no React.
import {
  ANGLES,
  AUDIENCES,
  AUDIENCE_LABELS,
  PLATFORMS,
  POST_KINDS,
  POST_KIND_LABELS,
  POST_STATUSES,
  type Letter,
  type Post,
  type Talk,
  type Video,
} from '../types/content'
import { LETTER_STAGE_META, PLATFORM_META, POST_STATUS_META, TALK_KIND_META, TALK_STATUS_META, VIDEO_STATUS_META } from '../components/ui/tones'
import { addDays, formatShort } from './dates'
import { talkDate } from './talks'
import { displayTitle } from './titles'

const shortId = (id: string) => id.slice(0, 8)

function postLine(p: Post, letters: Map<string, Letter>, videos: Map<string, Video>, talks: Map<string, Talk>): string {
  const parts = [
    `${p.post_date ? formatShort(p.post_date) : 'No date'}${p.post_time ? ` ${p.post_time}` : ''}`,
    PLATFORM_META[p.platform].label,
    POST_STATUS_META[p.status].label,
    `"${displayTitle(p.title)}"`,
  ]
  const from = p.letter_id ? letters.get(p.letter_id) : null
  const video = p.video_id ? videos.get(p.video_id) : null
  if (from) parts.push(`from letter: ${displayTitle(from.title)}`)
  if (video) parts.push(`from video: ${displayTitle(video.topic)}`)
  const talk = p.talk_id ? talks.get(p.talk_id) : null
  if (talk) parts.push(`about talk: ${displayTitle(talk.title)}`)
  if (p.kind) parts.push(`type: ${POST_KIND_LABELS[p.kind]}`)
  if (p.audience) parts.push(`for: ${AUDIENCE_LABELS[p.audience]}`)
  if (p.goal) parts.push(`why: ${p.goal}`)
  if (p.hook && p.hook !== p.title) parts.push(`hook: ${p.hook}`)
  parts.push(p.draft ? 'copy: written' : 'copy: missing')
  if (p.asset_link) parts.push('asset: linked')
  parts.push(`id: ${shortId(p.id)}`)
  return `- ${parts.join(' · ')}`
}

/** The week starting on `start` (a Monday), plus what's waiting around it, as text for the chat. */
export function weekAsText(letters: Letter[], posts: Post[], videos: Video[], talks: Talk[], start: string, today: string): string {
  const end = addDays(start, 6)
  const letterMap = new Map(letters.map((l) => [l.id, l]))
  const videoMap = new Map(videos.map((v) => [v.id, v]))
  const talkMap = new Map(talks.map((t) => [t.id, t]))
  const byDate = (a: Post, b: Post) =>
    (a.post_date ?? '').localeCompare(b.post_date ?? '') || (a.post_time ?? '').localeCompare(b.post_time ?? '')
  const line = (p: Post) => postLine(p, letterMap, videoMap, talkMap)
  const out: string[] = [`Queue · week of ${formatShort(start)} to ${formatShort(end)}`, '']

  const weekLetters = letters.filter((l) => l.publish_date && l.publish_date >= start && l.publish_date <= end)
  out.push('LETTER THIS WEEK')
  if (weekLetters.length === 0) out.push('- none dated this week')
  for (const l of weekLetters) {
    out.push(
      `- ${formatShort(l.publish_date)}${l.publish_time ? ` ${l.publish_time}` : ''} · ${LETTER_STAGE_META[l.stage].label} · "${displayTitle(l.title)}"${l.idea_no ? ` · #${l.idea_no}` : ''}${
        l.first_win ? ` · first win: ${l.first_win}` : ''
      }`,
    )
  }

  const inWeek = posts.filter((p) => p.post_date && p.post_date >= start && p.post_date <= end).sort(byDate)
  out.push('', `POSTS THIS WEEK (${inWeek.length})`, ...(inWeek.length ? inWeek.map(line) : ['- none']))

  const late = posts.filter((p) => p.post_date && p.post_date < start && p.post_date < today && p.status !== 'posted').sort(byDate)
  if (late.length) out.push('', `EARLIER, NOT POSTED (${late.length})`, ...late.map(line))

  const loose = posts.filter((p) => !p.post_date && (p.status === 'drafted' || p.status === 'ready' || p.status === 'scheduled'))
  if (loose.length) out.push('', `DRAFTED OR READY, NO DATE (${loose.length})`, ...loose.map(line))

  const nextUp = letters
    .filter((l) => (l.stage === 'next_up' || l.stage === 'drafted') && !weekLetters.includes(l))
    .sort((a, b) => (a.publish_date ?? '9999').localeCompare(b.publish_date ?? '9999'))
  if (nextUp.length) {
    out.push('', 'LETTERS NEXT UP')
    for (const l of nextUp)
      out.push(`- ${l.publish_date ? formatShort(l.publish_date) : 'No date'} · ${LETTER_STAGE_META[l.stage].label} · "${displayTitle(l.title)}"${l.idea_no ? ` · #${l.idea_no}` : ''}`)
  }

  const bank = videos.filter((v) => v.status !== 'posted' && v.status !== 'idea')
  if (bank.length) {
    out.push('', 'VIDEOS IN PROGRESS')
    for (const v of bank)
      out.push(
        `- ${VIDEO_STATUS_META[v.status].label} · "${displayTitle(v.topic)}"${v.publish_date ? ` · ${formatShort(v.publish_date)}${v.publish_time ? ` ${v.publish_time}` : ''}` : ''}`,
      )
  }

  // Talks still in play, soonest date that matters first, undated last.
  const openTalks = talks
    .filter((t) => t.status === 'idea' || t.status === 'pitched' || t.status === 'confirmed')
    .sort((a, b) => (talkDate(a)?.date ?? '9999').localeCompare(talkDate(b)?.date ?? '9999'))
  if (openTalks.length) {
    out.push('', `TALKS AND PITCHES (${openTalks.length})`)
    for (const t of openTalks) {
      const when = talkDate(t)
      const parts = [
        when ? `${when.label} ${formatShort(when.date)}` : 'No date',
        TALK_KIND_META[t.kind].label,
        TALK_STATUS_META[t.status].label,
        `"${displayTitle(t.title)}"`,
      ]
      if (t.event) parts.push(`event: ${t.event}`)
      parts.push(`id: ${shortId(t.id)}`)
      out.push(`- ${parts.join(' · ')}`)
    }
  }

  const backlog = posts.filter((p) => !p.post_date && p.status === 'planned').length
  out.push('', `Backlog not shown: ${backlog} planned posts with no date.`)
  return out.join('\n')
}

// ---- paste a plan ---------------------------------------------------------------

export type PlanRow = {
  /** Set when the row updates an existing post. */
  existing: Post | null
  fields: Pick<Post, 'title' | 'platform'> & Partial<Post>
  /** What to say next to the row: things that were dropped or couldn't be matched. */
  notes: string[]
}

export type ParsedPlan = { rows: PlanRow[]; error: string | null }

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): T | null => {
  const s = str(v)?.toLowerCase().replace(/[\s-]+/g, '_')
  return s && (allowed as readonly string[]).includes(s) ? (s as T) : null
}

/** The JSON Claude writes: { "posts": [ … ] } or just the array. Code fences around it are fine. */
export function parsePlan(text: string, letters: Letter[], posts: Post[], talks: Talk[]): ParsedPlan {
  const cleaned = text.trim().replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/, '')
  if (!cleaned) return { rows: [], error: null }
  let data: unknown
  try {
    data = JSON.parse(cleaned)
  } catch {
    return { rows: [], error: "This isn't the plan format. Paste the block exactly as Claude gave it." }
  }
  const list = Array.isArray(data) ? data : (data as { posts?: unknown })?.posts
  if (!Array.isArray(list)) return { rows: [], error: 'No posts found in this plan.' }

  const rows: PlanRow[] = []
  for (const raw of list as Record<string, unknown>[]) {
    if (!raw || typeof raw !== 'object') continue
    const notes: string[] = []
    const id = str(raw.id)
    const existing = id ? (posts.find((p) => p.id === id || p.id.startsWith(id)) ?? null) : null
    if (id && !existing) notes.push(`No post with id ${id}: added as new`)

    const platform = oneOf(raw.platform, PLATFORMS)
    const title = str(raw.title)
    if (!existing && (!platform || !title)) {
      rows.push({ existing: null, fields: { title: title ?? 'Untitled', platform: 'note' }, notes: ['Skipped: needs a title and a known platform'] })
      continue
    }

    const fields: Partial<Post> = {}
    if (title) fields.title = title
    if (platform) fields.platform = platform
    else if (raw.platform !== undefined) notes.push(`Unknown platform "${String(raw.platform)}"`)

    const date = str(raw.date)
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) fields.post_date = date
    else if (date) notes.push(`Date "${date}" ignored (needs YYYY-MM-DD)`)
    const time = str(raw.time)
    if (time && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fields.post_time = time
    else if (time) notes.push(`Time "${time}" ignored (needs HH:MM)`)

    const pick = <K extends keyof Post, T extends string>(key: K, value: unknown, allowed: readonly T[], name: string) => {
      if (value === undefined || value === null || value === '') return
      const v = oneOf(value, allowed)
      if (v) (fields as Record<string, unknown>)[key] = v
      else notes.push(`Unknown ${name} "${String(value)}"`)
    }
    pick('status', raw.status, POST_STATUSES, 'status')
    pick('kind', raw.kind ?? raw.type, POST_KINDS, 'type')
    pick('audience', raw.audience, AUDIENCES, 'audience')
    pick('angle', raw.angle, ANGLES, 'angle')

    for (const [key, from] of [['goal', raw.goal ?? raw.why], ['how', raw.how], ['hook', raw.hook], ['draft', raw.copy ?? raw.draft], ['asset_link', raw.asset_link ?? raw.asset], ['link', raw.link]] as const) {
      const v = str(from)
      if (v) (fields as Record<string, unknown>)[key] = v
    }

    // "letter": an idea number (12 or "#12") or the letter's title.
    const ref = raw.letter
    if (ref !== undefined && ref !== null && ref !== '') {
      const asNo = typeof ref === 'number' ? ref : /^#?\d+$/.test(String(ref).trim()) ? Number(String(ref).trim().replace('#', '')) : null
      const wanted = String(ref).trim().toLowerCase()
      const match = asNo !== null ? letters.find((l) => l.idea_no === asNo) : letters.find((l) => l.title.trim().toLowerCase() === wanted)
      if (match) {
        fields.letter_id = match.id
        fields.video_id = null
      } else notes.push(`Letter "${String(ref)}" not found: left unlinked`)
    }

    // "talk": the talk's 8-character id (from "Copy week") or its exact title. Separate from the letter.
    const talkRef = raw.talk
    if (talkRef !== undefined && talkRef !== null && talkRef !== '') {
      const wanted = String(talkRef).trim().toLowerCase()
      const byId = /^[0-9a-f]{8}(-[0-9a-f-]+)?$/.test(wanted) ? talks.find((t) => t.id.startsWith(wanted)) : undefined
      const match = byId ?? talks.find((t) => t.title.trim().toLowerCase() === wanted)
      if (match) fields.talk_id = match.id
      else notes.push(`Talk "${String(talkRef)}" not found: left unlinked`)
    }

    if (existing) rows.push({ existing, fields: { title: existing.title, platform: existing.platform, ...fields }, notes })
    else rows.push({ existing: null, fields: { ...fields, title: title!, platform: platform! }, notes })
  }
  return { rows, error: rows.length ? null : 'No posts found in this plan.' }
}

/** Rows that will actually be saved. */
export const usable = (rows: PlanRow[]) => rows.filter((r) => !r.notes.some((n) => n.startsWith('Skipped')))
