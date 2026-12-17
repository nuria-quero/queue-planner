// Notion snapshot → rows for Queue, plus a report of everything that was folded, guessed or skipped.
// Pure: no network, no files. The same snapshot always gives the same result.
import type { Block, Page } from './notion.ts'
import {
  blocksToMarkdown,
  placeholderSet,
  SECTION_LABEL,
  splitSections,
  stripPlaceholders,
  type Issue,
  type SectionKey,
} from './markdown.ts'

export const TEMPLATE_PAGE_ID = '43995921-bdf4-8151-9a73-d709224cf61e'

export type Snapshot = {
  fetchedAt: string
  letters: { page: Page; blocks: Block[] }[]
  posts: { page: Page; blocks: Block[] }[]
  template: Block[] | null
}

export type ImportLetter = {
  notion_id: string
  url: string
  title: string
  idea_no: number | null
  stage: 'idea' | 'next_up' | 'drafted' | 'published'
  notion_stage: string | null
  format: string | null
  pillar: string | null
  main_job: string | null
  first_win: string | null
  publish_date: string | null
  substack_url: string | null
  talking_points: string | null
  script_notes: string | null
  small_sections: string | null
  what_happened: string | null
}

export type ImportVideo = {
  /** Seed for the row's id: md5(seed)::uuid. */
  id_seed: string
  topic: string
  status: 'idea' | 'shot' | 'edited' | 'ready' | 'posted'
  letter_notion_id: string | null
  youtube_url: string | null
  notes: string | null
  from: string
}

export type ImportPost = {
  notion_id: string
  url: string
  title: string
  platform: string
  status: string
  post_date: string | null
  hook: string | null
  angle: string | null
  link: string | null
  draft: string | null
  letter_notion_id: string | null
}

export type Note = { page: string; url: string; what: string }

export type Result = {
  letters: ImportLetter[]
  videos: ImportVideo[]
  posts: ImportPost[]
  /** Substack-letter posts folded into their letter. */
  folded: Note[]
  /** Things that couldn't be mapped cleanly, or were skipped. Read these. */
  problems: Note[]
  /** Harmless changes worth knowing about (sections moved, placeholders dropped). */
  info: Note[]
}

// ---- property readers ---------------------------------------------------------

const prop = (p: Page, name: string) => {
  const want = name.toLowerCase()
  const key = Object.keys(p.properties).find((k) => k.trim().toLowerCase() === want)
  return key ? p.properties[key] : undefined
}
const plain = (rt: any[] | undefined) => (rt ?? []).map((t) => t.plain_text).join('').trim()
const titleOf = (p: Page, name: string) => plain(prop(p, name)?.title)
const textOf = (p: Page, name: string) => plain(prop(p, name)?.rich_text) || null
const choiceOf = (p: Page, name: string): string | null => {
  const v = prop(p, name)
  return (v?.select?.name ?? v?.status?.name ?? null)?.trim() || null
}
const urlOf = (p: Page, name: string): string | null => prop(p, name)?.url?.trim() || null
const numberOf = (p: Page, name: string): number | null => prop(p, name)?.number ?? null
const dateOf = (p: Page, name: string): { start: string | null; end: string | null } => {
  const d = prop(p, name)?.date
  return { start: d?.start ?? null, end: d?.end ?? null }
}
const relationOf = (p: Page, name: string): string[] => (prop(p, name)?.relation ?? []).map((r: any) => r.id)

const idKey = (id: string) => id.replace(/-/g, '').toLowerCase()

// ---- value maps ---------------------------------------------------------------

const k = (s: string | null) => (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim()

const STAGES: Record<string, ImportLetter['stage']> = {
  idea: 'idea',
  'next up': 'next_up',
  'talking points': 'drafted',
  recorded: 'drafted',
  edited: 'drafted',
  drafted: 'drafted',
  published: 'published',
}
const FORMATS: Record<string, string> = { 'video essay': 'video_essay', essay: 'essay', guide: 'guide', 'making post': 'making_post' }
const PILLARS: Record<string, string> = { thinking: 'thinking', making: 'making', sharing: 'sharing' }
const MAIN_JOBS: Record<string, string> = { attention: 'attention', authority: 'authority', conversion: 'conversion', 'all three': 'all_three' }
const ANGLES: Record<string, string> = { launch: 'launch', callback: 'callback', test: 'test', reply: 'reply' }
const POST_STATUSES: Record<string, string> = { planned: 'planned', drafted: 'drafted', ready: 'ready', posted: 'posted' }
const VIDEO_STATUS_FROM_POST: Record<string, ImportVideo['status']> = { planned: 'idea', drafted: 'idea', ready: 'ready', posted: 'posted' }
const PLATFORMS: Record<string, string> = {
  note: 'note',
  'substack note': 'note',
  linkedin: 'linkedin',
  tiktok: 'tiktok',
  'ig reel': 'ig_reel',
  'instagram reel': 'ig_reel',
  reel: 'ig_reel',
  'ig carousel': 'ig_carousel',
  'instagram carousel': 'ig_carousel',
  carousel: 'ig_carousel',
  'substack letter': 'FOLD_LETTER',
  substack: 'FOLD_LETTER',
  youtube: 'FOLD_VIDEO',
}

// ---- mapping ------------------------------------------------------------------

export function mapSnapshot(snap: Snapshot): Result {
  const problems: Note[] = []
  const info: Note[] = []
  const folded: Note[] = []
  const placeholders = placeholderSet(snap.template)

  const pick = (map: Record<string, string>, raw: string | null, what: string, note: (w: string) => void) => {
    if (!raw) return null
    const v = map[k(raw)]
    if (!v) note(`${what} "${raw}" isn't one of Queue's options; left empty`)
    return v ?? null
  }
  const dateOnly = (d: { start: string | null; end: string | null }, what: string, note: (w: string) => void) => {
    if (d.end) note(`${what} is a range (${d.start} → ${d.end}); kept the start date`)
    return d.start ? d.start.slice(0, 10) : null
  }
  const render = (blocks: Block[], pageNote: (w: string) => void, infoNote: (w: string) => void) => {
    const issues: Issue[] = []
    const dropped = { n: 0 }
    const md = blocksToMarkdown(stripPlaceholders(blocks, placeholders, dropped), issues)
    for (const i of issues) pageNote(i.detail)
    if (dropped.n) infoNote(`${dropped.n} unfilled template prompt${dropped.n === 1 ? '' : 's'} left out`)
    return md
  }

  // Letters ---------------------------------------------------------------------
  const letters: ImportLetter[] = []
  const letterById = new Map<string, ImportLetter>()

  for (const { page, blocks } of snap.letters) {
    const title = titleOf(page, 'Letter')
    const where = title || '(untitled letter)'
    const bad = (what: string) => problems.push({ page: where, url: page.url, what })
    const fyi = (what: string) => info.push({ page: where, url: page.url, what })

    if (idKey(page.id) === idKey(TEMPLATE_PAGE_ID) || (title === 'New letter' && !blocksHaveContent(blocks, placeholders))) {
      info.push({ page: where, url: page.url, what: 'the "New letter" template: skipped' })
      continue
    }
    if (!title) bad('has no title; imported as "Untitled"')

    const rawStage = choiceOf(page, 'Stage')
    let stage = STAGES[k(rawStage)]
    if (!stage) {
      stage = 'idea'
      if (rawStage) bad(`stage "${rawStage}" isn't known; imported as Idea`)
    }

    let idea_no = numberOf(page, 'Idea #')
    if (idea_no !== null && !Number.isInteger(idea_no)) {
      bad(`Idea # ${idea_no} isn't a whole number; rounded to ${Math.round(idea_no)}`)
      idea_no = Math.round(idea_no)
    }

    // Body → sections
    const sections: Record<SectionKey, string[]> = { talking_points: [], script_notes: [], small_sections: [], what_happened: [] }
    const extras: string[] = []
    let preamble = ''
    const seen = new Set<string>()
    for (const g of splitSections(blocks)) {
      const md = render(g.blocks, bad, () => {})
      if (g.key === 'preamble') preamble = md
      else if (g.key === 'extra') {
        if (md) {
          extras.push(`## ${g.heading}\n\n${md}`)
          fyi(`section "${g.heading}" isn't a Queue field; added to Script and notes under its heading`)
        }
      } else {
        if (seen.has(g.key) && md) fyi(`"${SECTION_LABEL[g.key]}" appears twice; both parts kept, one after the other`)
        seen.add(g.key)
        if (md) sections[g.key].push(md)
      }
    }
    if (preamble) fyi('text above the first heading added to the top of Script and notes')
    const totalDropped = { n: 0 }
    stripPlaceholders(blocks, placeholders, totalDropped)
    if (totalDropped.n) fyi(`${totalDropped.n} unfilled template prompt${totalDropped.n === 1 ? '' : 's'} left out`)

    const join = (parts: string[]) => (parts.filter(Boolean).join('\n\n') || null)

    const letter: ImportLetter = {
      notion_id: page.id,
      url: page.url,
      title,
      idea_no,
      stage,
      notion_stage: rawStage,
      format: pick(FORMATS, choiceOf(page, 'Format'), 'Format', bad),
      pillar: pick(PILLARS, choiceOf(page, 'Pillar'), 'Pillar', bad),
      main_job: pick(MAIN_JOBS, choiceOf(page, 'Main job'), 'Main job', bad),
      first_win: textOf(page, 'First win'),
      publish_date: dateOnly(dateOf(page, 'Publish date'), 'Publish date', bad),
      substack_url: urlOf(page, 'Substack link'),
      talking_points: join(sections.talking_points),
      script_notes: join([preamble, ...sections.script_notes, ...extras]),
      small_sections: join(sections.small_sections),
      what_happened: join(sections.what_happened),
    }
    letters.push(letter)
    letterById.set(idKey(page.id), letter)
  }

  // Posts -----------------------------------------------------------------------
  const posts: ImportPost[] = []
  const videos: ImportVideo[] = []
  const videoByLetter = new Map<string, ImportVideo[]>()

  for (const { page, blocks } of snap.posts) {
    const title = titleOf(page, 'Post')
    const where = title || '(untitled post)'
    const bad = (what: string) => problems.push({ page: where, url: page.url, what })
    const fyi = (what: string) => info.push({ page: where, url: page.url, what })

    const rel = relationOf(page, 'Letter')
    if (rel.length > 1) bad(`linked to ${rel.length} letters; kept the first one`)
    let letter = rel.length ? letterById.get(idKey(rel[0])) ?? null : null
    if (rel.length && !letter) bad("its letter isn't being imported (template or missing); imported without a letter")

    const rawPlatform = choiceOf(page, 'Platform')
    const platform = rawPlatform ? PLATFORMS[k(rawPlatform)] : undefined
    const rawStatus = choiceOf(page, 'Status')
    const status = POST_STATUSES[k(rawStatus)] ?? 'planned'
    if (rawStatus && !POST_STATUSES[k(rawStatus)]) bad(`status "${rawStatus}" isn't known; used Planned`)
    const date = dateOnly(dateOf(page, 'Post date'), 'Post date', bad)
    const link = urlOf(page, 'Link')
    const hook = textOf(page, 'Hook')
    const body = render(blocks, bad, fyi)

    if (platform === 'FOLD_LETTER') {
      if (!letter) {
        bad('Substack letter post without a letter: NOT imported (nothing to fold it into)')
        continue
      }
      const what: string[] = []
      if (date) {
        if (!letter.publish_date) {
          letter.publish_date = date
          what.push(`publish date ${date}`)
        } else if (letter.publish_date !== date) {
          problems.push({ page: where, url: page.url, what: `post date ${date} differs from the letter's publish date ${letter.publish_date}; kept the letter's` })
        }
      }
      if (link) {
        if (!letter.substack_url) {
          letter.substack_url = link
          what.push('Substack link')
        } else if (letter.substack_url !== link) {
          problems.push({ page: where, url: page.url, what: `link differs from the letter's Substack link; kept the letter's (${link})` })
        }
      }
      if (status === 'posted' && letter.stage !== 'published') {
        problems.push({ page: where, url: page.url, what: `marked Posted, but the letter's stage is ${letter.notion_stage ?? 'empty'}; stage left as is` })
      }
      const extra = [hook ? `Hook: ${hook}` : '', body].filter(Boolean).join('\n\n')
      if (extra) {
        letter.script_notes = [letter.script_notes, `## From the Notion post "${title}"\n\n${extra}`].filter(Boolean).join('\n\n')
        what.push('its hook/notes (into Script and notes)')
      }
      folded.push({ page: where, url: page.url, what: `→ "${letter.title}"${what.length ? `: ${what.join(', ')}` : ' (nothing new: same date, no link)'}` })
      continue
    }

    if (platform === 'FOLD_VIDEO') {
      const topic = title.replace(/^\s*youtube\s*[:\-–—]\s*/i, '').trim() || letter?.title || ''
      const vstatus = VIDEO_STATUS_FROM_POST[status]
      const notes = [date ? `Planned for ${date} (post date from Notion).` : '', hook ? `Hook: ${hook}` : '', body].filter(Boolean).join('\n\n')
      const v: ImportVideo = {
        id_seed: `notion:${page.id}`,
        topic,
        status: vstatus,
        letter_notion_id: letter?.notion_id ?? null,
        youtube_url: link,
        notes: notes || null,
        from: `YouTube post "${title}"`,
      }
      videos.push(v)
      if (letter) videoByLetter.set(idKey(letter.notion_id), [...(videoByLetter.get(idKey(letter.notion_id)) ?? []), v])
      if (date) fyi(`becomes a video; videos have no date, so the post date ${date} is kept in its notes`)
      continue
    }

    if (!platform) {
      bad(rawPlatform ? `platform "${rawPlatform}" isn't one of Queue's: NOT imported` : 'has no platform: NOT imported')
      continue
    }

    if (!title) bad('has no title; imported as "Untitled"')
    posts.push({
      notion_id: page.id,
      url: page.url,
      title,
      platform,
      status,
      post_date: date,
      hook,
      angle: pick(ANGLES, choiceOf(page, 'Angle'), 'Angle', bad),
      link,
      draft: body || null,
      letter_notion_id: letter?.notion_id ?? null,
    })
    if (!rel.length) fyi('no letter linked; imported as an unlinked post')
  }

  // Letters' own YouTube links
  for (const { page } of snap.letters) {
    const letter = letterById.get(idKey(page.id))
    const yt = letter ? urlOf(page, 'YouTube link') : null
    if (!letter || !yt) continue
    const vs = videoByLetter.get(idKey(letter.notion_id)) ?? []
    const empty = vs.find((v) => !v.youtube_url)
    if (vs.some((v) => v.youtube_url === yt)) continue
    if (empty) {
      empty.youtube_url = yt
      info.push({ page: letter.title, url: letter.url, what: `YouTube link put on the video "${empty.topic}"` })
    } else {
      videos.push({
        id_seed: `notion-letter-video:${letter.notion_id}`,
        topic: letter.title,
        status: 'posted',
        letter_notion_id: letter.notion_id,
        youtube_url: yt,
        notes: null,
        from: `YouTube link on letter "${letter.title}"`,
      })
    }
  }

  return { letters, videos, posts, folded, problems, info: dedupeInfo(info) }
}

function blocksHaveContent(blocks: Block[], placeholders: Set<string>) {
  const issues: Issue[] = []
  const stripped = stripPlaceholders(blocks, placeholders, { n: 0 })
  return blocksToMarkdown(stripped.filter((b) => !b.type.startsWith('heading_')), issues).length > 0
}

// The per-section render reports dropped prompts once per section; keep one line per page instead.
function dedupeInfo(info: Note[]) {
  const seen = new Set<string>()
  return info.filter((n) => {
    const key = `${n.url}|${n.what}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
