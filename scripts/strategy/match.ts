// Match the editorial strategy (strategy-ideas.json) to Queue's letters, then write UPDATE-only SQL.
//
//   npm run strategy:dry    show which letter each idea matches, what's unmatched or doubtful. Writes nothing.
//   npm run strategy:sql    write scripts/strategy/out/strategy.sql (UPDATE statements only)
//
// Letters come from the Notion import's snapshot (scripts/notion-import/.cache/notion.json), the same
// letters that import.sql created. Queue's database isn't readable from here (row-level security), so the
// SQL targets each letter by its Notion page id: renaming a letter in Queue doesn't break it.
// Letters created in Queue after the import aren't seen.
//
// Doubtful matches are never applied on their own. To accept or reject one, edit overrides.json:
//   { "9": "<notion page id of the letter>" }   accept: idea 9 goes to that letter
//   { "9": null }                                 reject: idea 9 matches nothing
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mapSnapshot, type ImportLetter, type Snapshot } from '../notion-import/map.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const SNAPSHOT = join(HERE, '..', 'notion-import', '.cache', 'notion.json')
const OVERRIDES = join(HERE, 'overrides.json')
const rel = (p: string) => relative(process.cwd(), p)

type Idea = {
  n: number
  territory: number | null
  title: string
  premise_angle: string | null
  why_readers_care: string | null
  builds: string | null
  format: string | null
  main_job: string | null
  rank: number | null
  scores: { total: number } | null
  why_here: string | null
  status: 'cut' | 'hold' | null
  status_note: string | null
}
type January = { date: string; title: string; main_job: string; conversion_hook: string | null; format: string | null; notes_that_week: string | null }
type Strategy = { source: string; territories: Record<string, string>; ideas: Idea[]; january: January[] }

const MAIN_JOBS = new Set(['attention', 'authority', 'conversion', 'all_three'])

// ---- normalising titles -------------------------------------------------------------

/** Lowercase, apostrophes dropped, other punctuation → space. "You're not scared…" → "youre not scared" */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/['‘’`´]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
/** Same, with anything in brackets removed: "The unfinished folder (Half-made #1)" → "the unfinished folder" */
const normNoBrackets = (s: string) => norm(s.replace(/\([^)]*\)/g, ' '))
const words = (s: string) => new Set(norm(s).split(' ').filter((w) => w.length > 2))
const similarity = (a: string, b: string) => {
  const A = words(a)
  const B = words(b)
  const both = [...A].filter((w) => B.has(w)).length
  return both / Math.max(1, new Set([...A, ...B]).size)
}

// ---- matching -----------------------------------------------------------------------

type Kind = 'exact' | 'fuzzy' | 'doubtful' | 'override'
type Match = { letter: ImportLetter; kind: Kind; why: string }

function titleMatch(title: string, letters: ImportLetter[]): Match | null {
  const exact = letters.filter((l) => norm(l.title) === norm(title))
  if (exact.length === 1) return { letter: exact[0], kind: 'exact', why: 'same title' }
  const loose = letters.filter((l) => normNoBrackets(l.title) === normNoBrackets(title))
  if (loose.length === 1) return { letter: loose[0], kind: 'fuzzy', why: 'same title once the part in brackets is ignored' }
  return null
}

function bestGuess(title: string, letters: ImportLetter[]): { letter: ImportLetter; score: number } | null {
  const scored = letters.map((l) => ({ letter: l, score: similarity(l.title, title) })).sort((a, b) => b.score - a.score)
  return scored[0] && scored[0].score >= 0.5 ? scored[0] : null
}

export function matchAll(strategy: Strategy, letters: ImportLetter[], overrides: Record<string, string | null>) {
  const ideaMatch = new Map<number, Match | null>()
  const doubts: string[] = []
  const notes: string[] = []

  for (const idea of strategy.ideas) {
    const key = String(idea.n)
    if (key in overrides) {
      const id = overrides[key]
      const l = id ? letters.find((x) => x.notion_id.replace(/-/g, '') === id.replace(/-/g, '')) : null
      if (id && !l) notes.push(`overrides.json: idea ${idea.n} points to ${id}, which isn't one of the letters; ignored`)
      ideaMatch.set(idea.n, l ? { letter: l, kind: 'override', why: 'confirmed in overrides.json' } : null)
      continue
    }
    let m = titleMatch(idea.title, letters)
    const byNo = letters.find((l) => l.idea_no === idea.n)
    if (m) {
      if (m.letter.idea_no !== null && m.letter.idea_no !== idea.n)
        doubts.push(`Idea ${idea.n} "${idea.title}" → "${m.letter.title}" by title, but that letter's Idea # is ${m.letter.idea_no}. Applied (title wins).`)
      else if (m.letter.idea_no === idea.n) m = { ...m, why: `${m.why}; Idea # agrees` }
    } else {
      // No title match: suggest, never apply.
      const guess = bestGuess(idea.title, letters)
      const cands = [byNo && `"${byNo.title}" (its Idea # is ${idea.n})`, guess && guess.letter !== byNo && `"${guess.letter.title}" (similar words)`].filter(Boolean)
      if (cands.length)
        doubts.push(`Idea ${idea.n} "${idea.title}": no title match. Possible: ${cands.join(' or ')}. NOT applied unless you confirm.`)
    }
    ideaMatch.set(idea.n, m)
  }

  // January: title and publish date.
  const janMatch = new Map<string, Match | null>()
  for (const j of strategy.january) {
    const byTitle = titleMatch(j.title, letters)
    const byDate = letters.filter((l) => l.publish_date === j.date)
    let m: Match | null = null
    if (byTitle && byTitle.letter.publish_date === j.date) m = { ...byTitle, why: `${byTitle.why}; publish date agrees` }
    else if (byTitle) {
      m = byTitle
      doubts.push(`January ${j.date} "${j.title}" → "${byTitle.letter.title}" by title, but its publish date is ${byTitle.letter.publish_date ?? 'empty'}. Applied (title wins).`)
    } else if (byDate.length === 1)
      doubts.push(`January ${j.date} "${j.title}": no title match; "${byDate[0].title}" is published that day. NOT applied unless you confirm.`)
    else doubts.push(`January ${j.date} "${j.title}": no match by title or date.`)
    janMatch.set(j.date, m)
  }

  // Each letter should get at most one idea.
  const owners = new Map<string, number[]>()
  for (const [n, m] of ideaMatch) if (m) owners.set(m.letter.notion_id, [...(owners.get(m.letter.notion_id) ?? []), n])
  for (const [id, ns] of owners)
    if (ns.length > 1) doubts.push(`"${letters.find((l) => l.notion_id === id)!.title}" is matched by ideas ${ns.join(' and ')}. Only idea ${ns[0]} is applied.`)

  return { ideaMatch, janMatch, doubts, notes }
}

// ---- what each letter gets ----------------------------------------------------------------

type Fill = {
  letter: ImportLetter
  idea: Idea | null
  jan: January | null
  set: Record<string, string | number | null>
  mainJob: string | null
}

export function plan(strategy: Strategy, letters: ImportLetter[], overrides: Record<string, string | null>) {
  const r = matchAll(strategy, letters, overrides)
  const fills = new Map<string, Fill>()
  const fillFor = (l: ImportLetter) => fills.get(l.notion_id) ?? fills.set(l.notion_id, { letter: l, idea: null, jan: null, set: {}, mainJob: null }).get(l.notion_id)!

  const taken = new Set<string>()
  for (const idea of strategy.ideas) {
    const m = r.ideaMatch.get(idea.n)
    if (!m || taken.has(m.letter.notion_id)) continue
    taken.add(m.letter.notion_id)
    const f = fillFor(m.letter)
    f.idea = idea
    Object.assign(f.set, {
      premise_angle: idea.premise_angle,
      why_readers_care: idea.why_readers_care,
      builds: idea.builds,
      suggested_format: idea.format,
      strategy_territory: idea.territory ? strategy.territories[String(idea.territory)] ?? null : null,
      strategy_ref: idea.n,
      strategy_rank: idea.rank,
      strategy_score: idea.scores?.total ?? null,
      strategy_why_here: idea.why_here,
      strategy_status: idea.status,
      strategy_note: idea.status_note,
    })
    if (idea.main_job && MAIN_JOBS.has(idea.main_job)) f.mainJob = idea.main_job
  }
  for (const j of strategy.january) {
    const m = r.janMatch.get(j.date)
    if (!m) continue
    const f = fillFor(m.letter)
    f.jan = j
    Object.assign(f.set, {
      conversion_hook: j.conversion_hook,
      notes_plan: j.notes_that_week,
      // The January plan's format is the more specific one ("Video essay (first in Recording Studio)").
      ...(j.format ? { suggested_format: j.format } : {}),
    })
    if (MAIN_JOBS.has(j.main_job)) f.mainJob = j.main_job
    else if (!f.mainJob) r.notes.push(`January ${j.date}: main job "${j.main_job}" isn't one of Queue's options; main job left alone`)
  }
  for (const f of fills.values()) for (const k of Object.keys(f.set)) if (f.set[k] === null || f.set[k] === '') delete f.set[k]
  return { ...r, fills: [...fills.values()] }
}

// ---- SQL -----------------------------------------------------------------------------------

const lit = (v: string | number) => (typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`)

export function toSql(fills: Fill[], source: string) {
  const blocks = fills.map((f) => {
    const sets = Object.entries(f.set).map(([k, v]) => `    ${k} = coalesce(${k}, ${lit(v!)})`)
    if (f.mainJob) sets.push(`    main_job = coalesce(main_job, ${lit(f.mainJob)})`)
    return `  -- ${f.letter.title.replace(/\n/g, ' ')}${f.idea ? ` ← idea ${f.idea.n}` : ''}${f.jan ? ` + January ${f.jan.date}` : ''}
  update public.letters set
${sets.join(',\n')}
  where notion_id = ${lit(f.letter.notion_id)};
  get diagnostics n = row_count;
  if n = 0 then missing := missing || ${lit(f.letter.title)}; else updated := updated + 1; end if;`
  })
  return `-- GENERATED by scripts/strategy/match.ts from strategy-ideas.json. Don't edit by hand.
-- Source: ${source}
--
-- Run in the Supabase SQL editor AFTER migration 20261218100000_letter_strategy.sql.
-- UPDATE statements only: no letter is created or deleted.
-- Every field is filled only where it's still empty (coalesce), so nothing you've written is overwritten,
-- main_job included. Safe to run twice. One block: if anything fails, nothing changes.
do $strategy$
declare
  n int;
  updated int := 0;
  missing text[] := '{}';
begin
${blocks.join('\n\n')}

  raise notice '% letters updated.', updated;
  if array_length(missing, 1) > 0 then
    raise notice 'Not found (deleted since the import?): %', array_to_string(missing, ', ');
  end if;
end $strategy$;
`
}

// ---- CLI -----------------------------------------------------------------------------------

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const pad = (s: string, n: number) => cut(s, n).padEnd(n)

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!existsSync(SNAPSHOT)) {
    console.error('\nNo Notion snapshot found. It comes from the Notion import: npm run import:dry\n')
    process.exit(1)
  }
  const strategy: Strategy = JSON.parse(readFileSync(join(HERE, 'strategy-ideas.json'), 'utf8'))
  const snap: Snapshot = JSON.parse(readFileSync(SNAPSHOT, 'utf8'))
  const letters = mapSnapshot(snap).letters
  const overrides: Record<string, string | null> = existsSync(OVERRIDES) ? JSON.parse(readFileSync(OVERRIDES, 'utf8')) : {}
  const p = plan(strategy, letters, overrides)

  if (process.argv.includes('--sql')) {
    const out = join(HERE, 'out', 'strategy.sql')
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, toSql(p.fills, strategy.source))
    console.log(`Wrote ${rel(out)}: updates for ${p.fills.length} letters.`)
  } else {
    const say = console.log
    say(`DRY RUN: nothing written. ${strategy.ideas.length} ideas + ${strategy.january.length} January letters vs ${letters.length} letters (from the Notion import).\n`)
    say('IDEAS → LETTERS')
    say(`${'#'.padStart(3)}  ${pad('Idea', 46)} ${pad('Match', 9)} ${pad('Letter', 46)} How`)
    say('-'.repeat(140))
    for (const idea of strategy.ideas) {
      const m = p.ideaMatch.get(idea.n)
      const tag = idea.status ? ` [${idea.status}]` : idea.rank ? ` [top 10 #${idea.rank}]` : ''
      say(`${String(idea.n).padStart(3)}  ${pad(idea.title + tag, 46)} ${pad(m ? m.kind : '–', 9)} ${pad(m ? m.letter.title : '(no match)', 46)} ${m?.why ?? ''}`)
    }
    say('\nJANUARY → LETTERS')
    for (const j of strategy.january) {
      const m = p.janMatch.get(j.date)
      say(`  ${j.date}  ${pad(j.title, 50)} → ${m ? `${m.letter.title}  (${m.kind}: ${m.why})` : '(no match)'}`)
    }
    const unmatched = strategy.ideas.filter((i) => !p.ideaMatch.get(i.n))
    say(`\nIDEAS WITH NO MATCH (${unmatched.length}): nothing is created for these.`)
    for (const i of unmatched) say(`  ${String(i.n).padStart(2)}. ${i.title}${i.status ? `  [${i.status}]` : ''}`)
    const matchedIds = new Set(p.fills.map((f) => f.letter.notion_id))
    const untouched = letters.filter((l) => !matchedIds.has(l.notion_id))
    say(`\nLETTERS NOT IN THE STRATEGY (${untouched.length}): left as they are.`)
    for (const l of untouched) say(`  ${l.title}`)
    say(`\nFUZZY OR DOUBTFUL (${p.doubts.length})`)
    for (const d of p.doubts) say(`  • ${d}`)
    if (!p.doubts.length) say('  none')
    for (const n of p.notes) say(`  • ${n}`)
    say('\nMAIN JOB (filled only where empty)')
    for (const f of p.fills.filter((f) => f.mainJob)) {
      const now = f.letter.main_job
      say(`  ${pad(f.letter.title, 50)} ${now ? (now === f.mainJob ? `already ${now}` : `keeps ${now} (strategy says ${f.mainJob})`) : `empty → ${f.mainJob}`}`)
    }
    say(`\nWould update ${p.fills.length} letters. (Main job as imported from Notion; if you've set one in Queue since, yours is kept.)`)
    say('Nothing was written. When you are happy: npm run strategy:sql')
  }
}
