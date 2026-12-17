import { Link } from 'react-router-dom'
import { CalendarDays, Send } from 'lucide-react'
import type { Letter } from '../../types/content'
import { LETTER_STAGES } from '../../types/content'
import { formatShort } from '../../lib/dates'
import { Card } from '../ui/Card'
import { PillarChip } from '../ui/Chip'
import { LetterStageSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'
import { LETTER_STAGE_META, TONE_CLASSES } from '../ui/tones'

type Props = { letters: Letter[]; postCounts: Record<string, number> }

function LetterCard({ letter, posts }: { letter: Letter; posts: number }) {
  return (
    <Card className="p-3.5 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/letters/${letter.id}`} className="block">
        <div className="mb-2 flex items-center justify-between gap-2">
          {letter.pillar ? <PillarChip pillar={letter.pillar} /> : <span />}
          {letter.idea_no && <span className="text-[11px] text-muted tabular-nums">#{letter.idea_no}</span>}
        </div>
        <div className="text-[13px] leading-snug font-semibold">{displayTitle(letter.title)}</div>
        {letter.first_win && <div className="mt-1.5 text-[12px] leading-snug text-muted">First win: {letter.first_win}</div>}
      </Link>
      {/* The stage picker sits outside the link, so changing it doesn't open the letter */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted">
        <LetterStageSelect id={letter.id} value={letter.stage} />
        {letter.publish_date && (
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3" /> {formatShort(letter.publish_date)}
          </span>
        )}
        {posts > 0 && (
          <span className="flex items-center gap-1">
            <Send className="size-3" /> {posts}
          </span>
        )}
      </div>
    </Card>
  )
}

export function LettersBoard({ letters, postCounts }: Props) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
      <div className="grid min-w-[880px] grid-cols-4 gap-3">
        {LETTER_STAGES.map((stage) => {
          const items = letters.filter((l) => l.stage === stage)
          const meta = LETTER_STAGE_META[stage]
          return (
            <div key={stage} className="rounded-xl bg-white/50 p-2 ring-1 ring-line/70">
              <div className="mb-2 flex items-center gap-1.5 px-1.5 pt-1 text-[12px] font-semibold">
                <span className={`size-1.5 rounded-full ${TONE_CLASSES[meta.tone].dot}`} />
                {meta.label}
                <span className="font-normal text-muted">{items.length}</span>
              </div>
              <div className="flex flex-col gap-2">
                {items.map((l) => (
                  <LetterCard key={l.id} letter={l} posts={postCounts[l.id] ?? 0} />
                ))}
                {items.length === 0 && <div className="px-1.5 py-4 text-[12px] text-muted/70">Nothing here</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
