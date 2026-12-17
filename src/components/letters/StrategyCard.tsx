// "From the strategy": the editorial strategy's notes on this letter, editable like everything else.
// Filled by scripts/strategy. Empty fields are hidden; the card is hidden when there's nothing at all.
import { useState } from 'react'
import { AutoTextarea, TextSelect } from '../edit/Fields'
import { editLetter, setLetterFields } from '../../data/letters'
import { MAIN_JOB_LABELS, MAIN_JOBS, type Letter } from '../../types/content'
import { Card } from '../ui/Card'

type TextKey =
  | 'premise_angle'
  | 'why_readers_care'
  | 'builds'
  | 'suggested_format'
  | 'strategy_territory'
  | 'conversion_hook'
  | 'notes_plan'
  | 'strategy_why_here'
  | 'strategy_note'

const TEXT_KEYS: TextKey[] = [
  'premise_angle',
  'why_readers_care',
  'builds',
  'suggested_format',
  'strategy_territory',
  'conversion_hook',
  'notes_plan',
  'strategy_why_here',
  'strategy_note',
]

const filled = (v: string | null) => Boolean(v && v.trim())

/** True when the strategy says anything about this letter. (Main job alone doesn't count: every letter has one.) */
function hasStrategy(l: Letter) {
  return TEXT_KEYS.some((k) => filled(l[k])) || l.strategy_ref !== null || l.strategy_rank !== null || l.strategy_score !== null || l.strategy_status !== null
}

const nullIfBlank = (v: string) => (v === '' ? null : v)
const wide = '-mx-1.5 w-[calc(100%+0.75rem)]'

const Label = ({ children }: { children: React.ReactNode }) => <div className="mb-0.5 text-[12px] text-muted">{children}</div>

/** Render with key={letter.id}, so "which fields were filled" is taken fresh for each letter. */
export function StrategyCard({ letter }: { letter: Letter }) {
  // Which fields had text when the page opened. They stay visible even if emptied while typing,
  // so a field never disappears under the cursor; they're hidden next time if left empty.
  const [opened] = useState(() => ({
    any: hasStrategy(letter),
    text: new Set(TEXT_KEYS.filter((k) => filled(letter[k]))),
    mainJob: letter.main_job !== null,
  }))
  if (!opened.any && !hasStrategy(letter)) return null

  const show = (k: TextKey) => opened.text.has(k) || filled(letter[k])
  const type = (k: TextKey) => (v: string) => editLetter(letter.id, { [k]: nullIfBlank(v) })

  const field = (k: TextKey, label: string) =>
    show(k) && (
      <div key={k}>
        <Label>{label}</Label>
        <AutoTextarea label={label} value={letter[k]} onType={type(k)} className={wide} />
      </div>
    )

  const rankLine = [letter.strategy_rank !== null && `Top 10 · #${letter.strategy_rank}`, letter.strategy_score !== null && `${letter.strategy_score}/35`]
    .filter(Boolean)
    .join(' · ')
  const status = letter.strategy_status

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold">From the strategy</h2>
        {letter.strategy_ref !== null && <span className="text-[12px] text-muted tabular-nums">Idea {letter.strategy_ref}</span>}
      </div>

      {status && (
        <div
          className={`mb-4 rounded-lg px-3 py-2.5 ring-1 ${
            status === 'hold' ? 'bg-amber-50/70 ring-amber-200' : 'bg-stone-100/80 ring-stone-300'
          }`}
        >
          <span
            className={`inline-block rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-semibold tracking-wide uppercase ${
              status === 'hold' ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-700'
            }`}
          >
            {status === 'hold' ? 'Hold' : 'Cut'}
          </span>
          {show('strategy_note') && (
            <AutoTextarea label="Strategy note" value={letter.strategy_note} onType={type('strategy_note')} className={`${wide} mt-1`} />
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {show('premise_angle') && (
          <div>
            <Label>Premise and angle</Label>
            <AutoTextarea
              label="Premise and angle"
              value={letter.premise_angle}
              onType={type('premise_angle')}
              className={`${wide} text-[15px]! leading-snug! font-medium`}
            />
          </div>
        )}
        {show('why_readers_care') && (
          <div>
            <Label>Why readers care</Label>
            <AutoTextarea
              label="Why readers care"
              value={letter.why_readers_care}
              onType={type('why_readers_care')}
              className={`${wide} text-[15px]! leading-snug!`}
            />
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
        {field('builds', 'Builds')}
        {field('suggested_format', 'Suggested format')}
        {field('strategy_territory', 'Territory')}
        {(opened.mainJob || letter.main_job) && (
          <div>
            <Label>Main job</Label>
            <div className="-mx-1.5">
              <TextSelect
                label="Main job (strategy)"
                align="left"
                value={letter.main_job}
                options={MAIN_JOBS.map((m) => ({ value: m, label: MAIN_JOB_LABELS[m] }))}
                onChange={(v) => setLetterFields(letter.id, { main_job: v })}
              />
            </div>
          </div>
        )}
        {field('conversion_hook', 'Conversion hook')}
        {field('notes_plan', 'Notes plan')}
      </div>

      {(rankLine || show('strategy_why_here')) && (
        <div className="mt-4 border-t border-line pt-3">
          {rankLine && <div className="text-[12px] font-medium text-ink/70 tabular-nums">{rankLine}</div>}
          {show('strategy_why_here') && (
            <AutoTextarea label="Why here" value={letter.strategy_why_here} onType={type('strategy_why_here')} className={`${wide} text-ink/70`} />
          )}
        </div>
      )}
    </Card>
  )
}
