// Notion → Queue import. Read-only on Notion; writes nothing to Supabase.
//
//   npm run import:dry          fetch from Notion, save a snapshot, print what would be imported
//   npm run import:dry -- --cached   same report from the saved snapshot, without fetching
//   npm run import:sql          write out/import.sql from the snapshot you reviewed
//
// See README.md for the Notion token.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient, type Block } from './notion.ts'
import { mapSnapshot, TEMPLATE_PAGE_ID, type Result, type Snapshot } from './map.ts'
import { toSql } from './sql.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const SNAPSHOT = join(HERE, '.cache', 'notion.json')
const OUT = join(HERE, 'out')
const rel = (p: string) => relative(process.cwd(), p)

// The two databases under "QUE Newsletter HQ". The ideas backlog doc is not imported.
const LETTERS_DB = '43995921bdf4813a9a84cc6a6fc438cd'
const POSTS_DB = '43995921bdf48124a166e55516c765df'

async function fetchSnapshot(): Promise<Snapshot> {
  const envFile = join(ROOT, '.env.import')
  if (!existsSync(envFile)) fail(`No .env.import found. Copy .env.import.example to .env.import and add your Notion token (see scripts/notion-import/README.md).`)
  process.loadEnvFile(envFile)
  const token = process.env.NOTION_TOKEN?.trim()
  if (!token) fail('NOTION_TOKEN is empty in .env.import (see scripts/notion-import/README.md).')

  const notion = createClient(token!)
  const pagesOf = async (dbId: string, label: string) => {
    const sources = await notion.dataSourcesOf(dbId)
    if (sources.length !== 1) fail(`Expected one data source in ${label}, found ${sources.length}.`)
    const pages = await notion.queryAll(sources[0].id)
    const out: { page: any; blocks: Block[] }[] = []
    for (const [i, page] of pages.entries()) {
      process.stdout.write(`\r  ${label}: reading page ${i + 1} of ${pages.length}   `)
      out.push({ page, blocks: await notion.blocks(page.id) })
    }
    process.stdout.write('\n')
    return out
  }

  console.log('Reading Notion (read-only)…')
  const letters = await pagesOf(LETTERS_DB, 'Letters')
  const posts = await pagesOf(POSTS_DB, 'Posts')
  let template: Block[] | null = null
  try {
    template = await notion.blocks(TEMPLATE_PAGE_ID)
  } catch {
    console.log('  (Couldn\'t read the "New letter" template; using the built-in list of its prompts.)')
  }
  console.log(`  ${notion.requestCount()} requests.`)
  return { fetchedAt: new Date().toISOString(), letters, posts, template }
}

function loadSnapshot(): Snapshot {
  if (!existsSync(SNAPSHOT)) fail('No snapshot yet. Run the dry run first: npm run import:dry')
  return JSON.parse(readFileSync(SNAPSHOT, 'utf8'))
}

// ---- report -----------------------------------------------------------------------

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const pad = (s: string, n: number) => cut(s, n).padEnd(n)
const STAGE = { idea: 'Idea', next_up: 'Next up', drafted: 'Drafted', published: 'Published' }

function report(r: Result, snap: Snapshot) {
  const lines: string[] = []
  const say = (s = '') => lines.push(s)
  const postCount = (id: string) => r.posts.filter((p) => p.letter_notion_id === id).length
  const videoCount = (id: string) => r.videos.filter((v) => v.letter_notion_id === id).length
  const order = { published: 0, drafted: 1, next_up: 2, idea: 3 }
  const letters = [...r.letters].sort(
    (a, b) => order[a.stage] - order[b.stage] || (a.publish_date ?? '9').localeCompare(b.publish_date ?? '9') || (a.idea_no ?? 999) - (b.idea_no ?? 999),
  )

  say(`DRY RUN: nothing has been written anywhere. Snapshot taken ${snap.fetchedAt}.`)
  say()
  say(`Read from Notion: ${snap.letters.length} letter pages, ${snap.posts.length} post pages.`)
  say(`Would import:     ${r.letters.length} letters, ${r.posts.length} posts, ${r.videos.length} videos.`)
  say(`Folded in:        ${r.folded.length} Substack-letter posts (into their letter, not imported as posts).`)
  say(`Needs a look:     ${r.problems.length} problem${r.problems.length === 1 ? '' : 's'} (listed at the end).`)
  say()
  say('LETTERS')
  say(`${pad('Title', 46)} ${pad('Stage', 20)} ${pad('Pillar', 9)} ${pad('Publish', 11)} Posts  Sections`)
  say('-'.repeat(46 + 1 + 20 + 1 + 9 + 1 + 11 + 1 + 5 + 2 + 12))
  for (const l of letters) {
    const stage = STAGE[l.stage] + (l.notion_stage && STAGE[l.stage] !== l.notion_stage ? ` (${l.notion_stage})` : '')
    const secs = [l.talking_points && 'TP', l.script_notes && 'SN', l.small_sections && 'SS', l.what_happened && 'WH'].filter(Boolean).join(' ')
    const pc = postCount(l.notion_id)
    const vc = videoCount(l.notion_id)
    say(`${pad(l.title || 'Untitled', 46)} ${pad(stage, 20)} ${pad(l.pillar ?? '–', 9)} ${pad(l.publish_date ?? '–', 11)} ${String(pc || (vc ? 0 : '–')).padStart(5)}${vc ? `+${vc}v` : '   '} ${secs || '–'}`)
  }
  say('Sections: TP talking points, SN script and notes, SS small sections, WH what happened. "+1v" = a linked video.')
  say()
  say('POSTS')
  say(`${pad('Title', 46)} ${pad('Platform', 9)} ${pad('Status', 8)} ${pad('Date', 11)} Letter`)
  say('-'.repeat(110))
  const titleOf = (id: string | null) => (id ? r.letters.find((l) => l.notion_id === id)?.title ?? '?' : '(none)')
  for (const p of [...r.posts].sort((a, b) => (a.post_date ?? '9').localeCompare(b.post_date ?? '9'))) {
    say(`${pad(p.title || 'Untitled', 46)} ${pad(p.platform, 9)} ${pad(p.status, 8)} ${pad(p.post_date ?? '–', 11)} ${cut(titleOf(p.letter_notion_id), 34)}`)
  }
  say()
  say('VIDEOS (new: from YouTube posts or a letter\'s YouTube link)')
  if (!r.videos.length) say('  none')
  for (const v of r.videos) say(`  ${pad(v.topic, 44)} ${pad(v.status, 7)} letter: ${cut(titleOf(v.letter_notion_id), 34)}  link: ${v.youtube_url ? 'yes' : 'none'}   (from ${v.from})`)
  say()
  say('FOLDED INTO LETTERS (Substack-letter posts)')
  if (!r.folded.length) say('  none')
  for (const f of r.folded) say(`  ${cut(f.page, 44)} ${f.what}`)
  say()
  say("COULDN'T MAP OR SPLIT CLEANLY")
  if (!r.problems.length) say('  nothing')
  for (const p of r.problems) say(`  • ${p.page}: ${p.what}\n    ${p.url}`)
  say()
  say('FYI (nothing lost)')
  if (!r.info.length) say('  nothing')
  for (const n of r.info) say(`  • ${n.page}: ${n.what}`)
  return lines.join('\n')
}

function fail(msg: string): never {
  console.error(`\n${msg}\n`)
  process.exit(1)
}

// ---- main -------------------------------------------------------------------------

const args = new Set(process.argv.slice(2))
mkdirSync(OUT, { recursive: true })

if (args.has('--sql')) {
  const snap = loadSnapshot()
  const r = mapSnapshot(snap)
  const file = join(OUT, 'import.sql')
  writeFileSync(file, toSql(r, snap.fetchedAt))
  console.log(`Wrote ${rel(file)}: ${r.letters.length} letters, ${r.videos.length} videos, ${r.posts.length} posts.`)
  console.log('Built from the snapshot you reviewed in the dry run, not a fresh read of Notion.')
} else {
  const snap = args.has('--cached') ? loadSnapshot() : await fetchSnapshot()
  if (!args.has('--cached')) {
    mkdirSync(dirname(SNAPSHOT), { recursive: true })
    writeFileSync(SNAPSHOT, JSON.stringify(snap, null, 1))
  }
  const r = mapSnapshot(snap)
  const text = report(r, snap)
  const file = join(OUT, 'dry-run.txt')
  writeFileSync(file, text + '\n')
  // Full section text per letter, to check the splits by eye.
  const detail = r.letters
    .map((l) =>
      [`# ${l.title || 'Untitled'}`, l.url, ...(['talking_points', 'script_notes', 'small_sections', 'what_happened'] as const).map((s) => `\n## [${s}]\n${l[s] ?? '(empty)'}`)].join('\n'),
    )
    .join('\n\n' + '='.repeat(80) + '\n\n')
  writeFileSync(join(OUT, 'dry-run-sections.md'), detail + '\n')
  console.log('\n' + text)
  console.log(`\nSaved: ${rel(file)} and ${rel(join(OUT, 'dry-run-sections.md'))} (every letter's sections in full).`)
  console.log('Nothing was written. When you are happy, run: npm run import:sql')
}
