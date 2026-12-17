// Notion blocks → Markdown, and splitting a page body into Queue's sections.
import type { Block, RichText } from './notion.ts'

export function richText(rt: RichText[] | undefined): string {
  return (rt ?? [])
    .map((t) => {
      let s = t.plain_text
      if (!s) return ''
      const a = t.annotations ?? {}
      // Keep surrounding spaces outside the markers, or markdown breaks.
      const lead = s.match(/^\s*/)![0]
      const trail = s.match(/\s*$/)![0]
      let core = s.trim()
      if (!core) return s
      if (a.code) core = `\`${core}\``
      if (a.bold) core = `**${core}**`
      if (a.italic) core = `_${core}_`
      if (a.strikethrough) core = `~~${core}~~`
      if (t.href) core = `[${core}](${t.href})`
      return lead + core + trail
    })
    .join('')
}

export type Issue = { kind: string; detail: string }

const indent = (s: string, n: number) =>
  s
    .split('\n')
    .map((l) => (l ? ' '.repeat(n) + l : l))
    .join('\n')

function fileUrl(f: any): { url: string | null; hosted: boolean } {
  if (!f) return { url: null, hosted: false }
  if (f.type === 'external') return { url: f.external?.url ?? null, hosted: false }
  return { url: f.file?.url ?? null, hosted: true }
}

/** Render blocks as markdown. Empty list items (template placeholders) are dropped. */
export function blocksToMarkdown(blocks: Block[], issues: Issue[]): string {
  const parts: string[] = []
  const isList: boolean[] = []
  const LIST = new Set(['bulleted_list_item', 'numbered_list_item', 'to_do', 'toggle'])
  let n = 0 // numbered-list counter
  for (const b of blocks) {
    const before = parts.length
    if (b.type !== 'numbered_list_item') n = 0
    const v = b[b.type] ?? {}
    const text = richText(v.rich_text)
    const kids = b.children?.length ? blocksToMarkdown(b.children, issues) : ''
    switch (b.type) {
      case 'paragraph':
        parts.push(text + (kids ? '\n' + indent(kids, 2) : ''))
        break
      case 'heading_1':
      case 'heading_2':
      case 'heading_3': {
        const level = Number(b.type.slice(-1))
        parts.push(`${'#'.repeat(level)} ${text}` + (kids ? '\n\n' + kids : ''))
        break
      }
      case 'bulleted_list_item':
        if (!text.trim() && !kids) break
        parts.push(`- ${text}` + (kids ? '\n' + indent(kids, 2) : ''))
        break
      case 'numbered_list_item':
        if (!text.trim() && !kids) break
        n++
        parts.push(`${n}. ${text}` + (kids ? '\n' + indent(kids, 3) : ''))
        break
      case 'to_do':
        if (!text.trim() && !kids) break
        parts.push(`- [${v.checked ? 'x' : ' '}] ${text}` + (kids ? '\n' + indent(kids, 2) : ''))
        break
      case 'toggle':
        parts.push(`- ${text}` + (kids ? '\n' + indent(kids, 2) : ''))
        break
      case 'quote':
        parts.push(`> ${text}` + (kids ? '\n' + indent(kids, 2).replace(/^/gm, '> ') : ''))
        break
      case 'callout': {
        const icon = v.icon?.type === 'emoji' ? `${v.icon.emoji} ` : ''
        parts.push(`> ${icon}${text}` + (kids ? '\n' + kids.replace(/^/gm, '> ') : ''))
        break
      }
      case 'code':
        parts.push('```' + (v.language && v.language !== 'plain text' ? v.language : '') + '\n' + richText(v.rich_text) + '\n```')
        break
      case 'equation':
        parts.push(`$$${v.expression ?? ''}$$`)
        break
      case 'divider':
        parts.push('---')
        break
      case 'bookmark':
      case 'link_preview':
      case 'embed':
        parts.push(v.url ? `[${richText(v.caption) || v.url}](${v.url})` : '')
        break
      case 'image':
      case 'video':
      case 'file':
      case 'pdf':
      case 'audio': {
        const { url, hosted } = fileUrl(v)
        const caption = richText(v.caption) || b.type
        if (url && !hosted) parts.push(b.type === 'image' ? `![${caption}](${url})` : `[${caption}](${url})`)
        else {
          parts.push(`[${b.type} in Notion: ${caption}]`)
          issues.push({ kind: 'file', detail: `${b.type} uploaded to Notion ("${caption}"): Notion's links expire, so a placeholder is kept instead` })
        }
        break
      }
      case 'table': {
        const rows = (b.children ?? []).map((r) => (r.table_row?.cells ?? []).map((c: RichText[]) => richText(c).replace(/\|/g, '\\|')))
        if (rows.length) {
          const header = v.has_column_header ? rows.shift()! : rows[0].map(() => '')
          parts.push([`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n'))
        }
        break
      }
      case 'column_list':
      case 'column':
      case 'synced_block':
        if (kids) parts.push(kids)
        break
      case 'child_page':
        parts.push(`[Sub-page in Notion: ${v.title ?? ''}]`)
        issues.push({ kind: 'subpage', detail: `sub-page "${v.title ?? ''}" isn't imported (only a mention is kept)` })
        break
      case 'child_database':
        parts.push(`[Database in Notion: ${v.title ?? ''}]`)
        issues.push({ kind: 'subpage', detail: `inline database "${v.title ?? ''}" isn't imported (only a mention is kept)` })
        break
      case 'table_of_contents':
      case 'breadcrumb':
        break
      default:
        parts.push(`[Notion block not imported: ${b.type}]`)
        issues.push({ kind: 'block', detail: `unsupported block type "${b.type}" (a placeholder is kept)` })
    }
    if (parts.length > before) isList.push(LIST.has(b.type))
  }
  // Consecutive list items stay together (a tight list); everything else is separated by a blank line.
  return parts
    .map((p, i) => (i === 0 ? p : (isList[i] && isList[i - 1] ? '\n' : '\n\n') + p))
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// ---- template placeholders ---------------------------------------------------

/** Plain text of a block, normalised for comparing with template text. */
export const plainOf = (b: Block) =>
  normText((b[b.type]?.rich_text ?? []).map((t: RichText) => t.plain_text).join(''))

export const normText = (s: string) =>
  s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase()

const TEXT_BLOCKS = new Set(['paragraph', 'bulleted_list_item', 'numbered_list_item', 'to_do', 'quote', 'callout', 'toggle'])

/**
 * Drop blocks that are untouched template prompts ("On my desk:", "Views, subscribers from Notes…"):
 * a text block whose whole text matches a template line and that has nothing nested under it.
 * Anything she typed (even after the prompt, on the same line) is kept.
 */
export function stripPlaceholders(blocks: Block[], placeholders: Set<string>, dropped: { n: number }): Block[] {
  const out: Block[] = []
  for (const b of blocks) {
    const children = b.children?.length ? stripPlaceholders(b.children, placeholders, dropped) : undefined
    if (TEXT_BLOCKS.has(b.type) && !children?.length) {
      const t = plainOf(b)
      if (t && placeholders.has(t)) {
        dropped.n++
        continue
      }
    }
    out.push(children === undefined ? b : { ...b, children })
  }
  return out
}

/** Every text line in the "New letter" template, for stripPlaceholders. */
export function placeholderSet(templateBlocks: Block[] | null): Set<string> {
  const set = new Set(FALLBACK_PLACEHOLDERS.map(normText))
  const walk = (bs: Block[]) => {
    for (const b of bs) {
      if (TEXT_BLOCKS.has(b.type)) {
        const t = plainOf(b)
        if (t) set.add(t)
      }
      if (b.children) walk(b.children)
    }
  }
  if (templateBlocks) walk(templateBlocks)
  return set
}

// The template's prompts as of 2026-12-17, used even if the template page can't be read.
const FALLBACK_PLACEHOLDERS = [
  'Hook (first 10 seconds):',
  'First win: what the reader can try',
  "Ending + what's coming next",
  "Ideas for TikToks and Notes from this letter. Add each one to Posts with a date once it's planned.",
  'TikTok:',
  'Note (one-line claim):',
  'Note (question):',
  'AI for dummies (aka me):',
  'On my desk:',
  'Loved lately:',
  'Views, subscribers from Notes, replies, which hook worked.',
]

// ---- splitting a letter body into Queue's sections ---------------------------

export type SectionKey = 'talking_points' | 'script_notes' | 'small_sections' | 'what_happened'

export const SECTION_LABEL: Record<SectionKey, string> = {
  talking_points: 'Talking points',
  script_notes: 'Script and notes',
  small_sections: 'Small sections',
  what_happened: 'What happened',
}

const KNOWN: Record<string, SectionKey> = {
  'talking points': 'talking_points',
  'script and notes': 'script_notes',
  'script & notes': 'script_notes',
  'script notes': 'script_notes',
  script: 'script_notes',
  'small sections': 'small_sections',
  'what happened': 'what_happened',
}

const headingKey = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}&\s]/gu, '').replace(/\s+/g, ' ').trim()

export type Group = { key: SectionKey | 'preamble' | 'extra'; heading: string; blocks: Block[] }

/**
 * Split a page's top-level blocks at its headings.
 * A known heading (any level) starts that Queue section. Any other level-1 or level-2 heading starts
 * an "extra" group, which ends up in Script and notes under its own heading so nothing is lost.
 * Level-3 headings that aren't known stay inside the section they're in.
 * Text before the first heading is the "preamble".
 */
export function splitSections(blocks: Block[]): Group[] {
  const groups: Group[] = [{ key: 'preamble', heading: '', blocks: [] }]
  for (const b of blocks) {
    if (b.type.startsWith('heading_')) {
      const title = richText(b[b.type].rich_text)
      const known = KNOWN[headingKey(title)]
      if (known || b.type !== 'heading_3') {
        groups.push({ key: known ?? 'extra', heading: title.trim(), blocks: [...(b.children ?? [])] })
        continue
      }
    }
    groups.at(-1)!.blocks.push(b)
  }
  return groups
}
