import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays } from 'lucide-react'
import type { Letter } from '../../types/content'
import { formatShort } from '../../lib/dates'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { PillarChip } from '../ui/Chip'
import { LetterStageSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'

type Props = { letter: Letter; isNew?: boolean; onPromote?: () => void }

export function IdeaCard({ letter, isNew = false, onPromote }: Props) {
  return (
    <Card
      className={`flex flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
        isNew ? 'ring-2! ring-ink/25!' : ''
      }`}
    >
      <div className="mb-2 flex min-h-5 items-center justify-between gap-2">
        {letter.pillar ? <PillarChip pillar={letter.pillar} /> : <span className="text-[11px] text-muted/70">No pillar yet</span>}
        <span className="flex items-center gap-2">
          {letter.idea_no && <span className="text-[11px] text-muted tabular-nums">#{letter.idea_no}</span>}
          <LetterStageSelect id={letter.id} value={letter.stage} />
        </span>
      </div>
      <Link to={`/letters/${letter.id}`} className="block flex-1">
        <div className="text-[13px] leading-snug font-semibold">{displayTitle(letter.title)}</div>
        <div className={`mt-1.5 text-[12px] leading-snug ${letter.first_win ? 'text-muted' : 'text-muted/60'}`}>
          {letter.first_win ? `First win: ${letter.first_win}` : 'No first win yet'}
        </div>
        {letter.publish_date && (
          <div className="mt-3 flex items-center gap-1 text-[11px] text-muted">
            <CalendarDays className="size-3" /> {formatShort(letter.publish_date)}
          </div>
        )}
      </Link>
      {onPromote && (
        <div className="mt-3 border-t border-line pt-3">
          <Button size="sm" variant="secondary" onClick={onPromote}>
            Move to next up <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </Card>
  )
}
