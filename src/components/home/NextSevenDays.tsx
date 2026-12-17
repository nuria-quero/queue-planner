import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { Letter } from '../../types/content'
import { addDays, formatShort } from '../../lib/dates'
import type { DayItem } from '../../lib/home'
import { displayTitle } from '../../lib/titles'
import { usePostLinks } from '../../data/links'
import { PostRow } from '../posts/PostRow'
import { LetterMark } from '../letters/LetterMark'
import { LetterStageSelect } from '../edit/StatusSelects'
import { Card, SectionLabel } from '../ui/Card'

type Props = { earlier: DayItem[]; days: { date: string; items: DayItem[] }[]; today: string }

function dayLabel(date: string, today: string) {
  if (date === today) return `Today · ${formatShort(date)}`
  if (date === addDays(today, 1)) return `Tomorrow · ${formatShort(date)}`
  return formatShort(date)
}

/** A letter going out, in the same row shape as PostRow. Stage changes inline. */
function LetterRow({ letter, showDate }: { letter: Letter; showDate: boolean }) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/letters/${letter.id}`)}
      className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-stone-50 sm:flex-nowrap"
    >
      <LetterMark />
      <div className="min-w-0 flex-1 basis-40">
        <Link to={`/letters/${letter.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium hover:underline">
          {displayTitle(letter.title)}
        </Link>
      </div>
      {showDate && letter.publish_date && (
        <span className="shrink-0 text-[12px] text-muted sm:w-20 sm:text-right">{formatShort(letter.publish_date)}</span>
      )}
      <LetterStageSelect id={letter.id} value={letter.stage} />
    </div>
  )
}

function Rows({ items, showDate }: { items: DayItem[]; showDate: boolean }) {
  const linkFor = usePostLinks()
  return (
    <div className="divide-y divide-line">
      {items.map((i) =>
        i.kind === 'letter' ? (
          <LetterRow key={i.letter.id} letter={i.letter} showDate={showDate} />
        ) : (
          <PostRow key={i.post.id} post={i.post} linked={linkFor(i.post)} showDate={showDate} />
        ),
      )}
    </div>
  )
}

const DayHeading = ({ children }: { children: React.ReactNode }) => (
  <div className="px-4 pt-3 pb-1 text-[11px] font-medium text-ink/70">{children}</div>
)

export function NextSevenDays({ earlier, days, today }: Props) {
  return (
    <section className="mb-10">
      <div className="flex items-baseline justify-between gap-3">
        <SectionLabel>Next 7 days</SectionLabel>
        <Link to="/posts?view=calendar" className="mb-2 flex items-center gap-1 text-[12px] text-muted hover:text-ink">
          See the full calendar <ArrowRight className="size-3" />
        </Link>
      </div>
      <Card className="divide-y divide-line overflow-hidden">
        {earlier.length > 0 && (
          // Neutral, not alarming: these just haven't been marked as out yet.
          <div className="bg-stone-50/70">
            <DayHeading>
              <span className="text-muted">Earlier, not posted</span> <span className="text-muted/60">{earlier.length}</span>
            </DayHeading>
            <Rows items={earlier} showDate />
          </div>
        )}
        {days.map((d) => (
          <div key={d.date}>
            <DayHeading>{dayLabel(d.date, today)}</DayHeading>
            <Rows items={d.items} showDate={false} />
          </div>
        ))}
        {days.length === 0 && <p className="px-4 py-4 text-[13px] text-muted/80">Nothing going live this week. A quiet one.</p>}
      </Card>
    </section>
  )
}
