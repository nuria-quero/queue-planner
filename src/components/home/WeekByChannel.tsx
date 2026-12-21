import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Mail } from 'lucide-react'
import { rhythmNote } from '../../data/channels'
import { addDays, formatShort, parseDate } from '../../lib/dates'
import type { ChannelWeek, DayItem } from '../../lib/home'
import { displayTitle } from '../../lib/titles'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { CopyButton } from '../ui/CopyButton'
import { PLATFORM_META, POST_STATUS_META, TONE_CLASSES } from '../ui/tones'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function Item({ item }: { item: DayItem }) {
  if (item.kind === 'letter') {
    return (
      <Link to={`/letters/${item.letter.id}`} className="block rounded-md bg-ink p-1.5 text-white transition hover:bg-ink/85">
        <span className="flex items-center gap-1 text-[10px] text-white/70">
          <Mail className="size-3" /> Letter
        </span>
        <span className="line-clamp-2 text-[11px] leading-snug font-semibold">{displayTitle(item.letter.title)}</span>
      </Link>
    )
  }
  const p = item.post
  const status = POST_STATUS_META[p.status]
  return (
    <Link
      to={`/posts/${p.id}`}
      title={`${PLATFORM_META[p.platform].label} · ${status.label}`}
      className="block rounded-md bg-stone-50 p-1.5 ring-1 ring-line transition hover:bg-white hover:shadow-sm"
    >
      <span className="flex items-center gap-1 text-[10px] text-muted tabular-nums">
        <span className={`size-1.5 shrink-0 rounded-full ${TONE_CLASSES[status.tone].dot}`} />
        {p.post_time ?? 'No time'}
        <span className="truncate">· {PLATFORM_META[p.platform].label}</span>
      </span>
      <span className="line-clamp-2 text-[11px] leading-snug font-medium">{displayTitle(p.title)}</span>
    </Link>
  )
}

type Props = {
  rows: ChannelWeek[]
  start: string
  today: string
  onShift: (weeks: number) => void
  onThisWeek: () => void
  /** Builds the week as text for the planning chat. */
  weekText: () => string
}

/** One row per channel, Monday to Sunday: what goes where this week, and how it sits against each channel's rhythm. */
export function WeekByChannel({ rows, start, today, onShift, onThisWeek, weekText }: Props) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const isThisWeek = dates.includes(today)
  return (
    <section className="mb-10">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <SectionLabel>
          The week per channel <span className="tracking-normal text-muted/70 normal-case">· {formatShort(start)} to {formatShort(dates[6])}</span>
        </SectionLabel>
        <div className="flex items-center gap-1.5">
          <CopyButton label="Copy week" text={weekText} />
          <Link to="/plan" className="text-[12px] text-muted underline underline-offset-2 hover:text-ink">
            Paste a plan
          </Link>
          <span className="mx-1 h-4 w-px bg-line" />
          <Button size="sm" variant="secondary" aria-label="Previous week" onClick={() => onShift(-1)}>
            <ChevronLeft className="size-3.5" />
          </Button>
          <Button size="sm" variant="secondary" aria-label="Next week" onClick={() => onShift(1)}>
            <ChevronRight className="size-3.5" />
          </Button>
          {!isThisWeek && (
            <Button size="sm" variant="secondary" onClick={onThisWeek}>
              This week
            </Button>
          )}
        </div>
      </div>
      <Card className="overflow-x-auto p-3">
        <div className="grid min-w-[820px] grid-cols-[108px_repeat(7,minmax(0,1fr))] gap-1.5">
          <div />
          {dates.map((d, i) => (
            <div key={d} className={`px-1 text-[10px] font-medium tracking-wider uppercase ${d === today ? 'text-ink' : 'text-muted'}`}>
              {WEEKDAYS[i]} <span className="tabular-nums">{parseDate(d).getDate()}</span>
            </div>
          ))}
          {rows.map(({ channel, days, count }) => {
            const note = rhythmNote(channel, count)
            return (
              <div key={channel.id} className="contents">
                <div className="border-t border-line pt-2 pr-2">
                  <div className="text-[13px] font-medium">{channel.label}</div>
                  <div className={`text-[11px] ${note.off ? 'text-amber-700' : 'text-muted'}`}>{note.text}</div>
                </div>
                {days.map((items, i) => (
                  <div
                    key={dates[i]}
                    className={`flex min-h-16 flex-col gap-1 border-t border-line pt-2 ${dates[i] === today ? 'rounded-b-md bg-stone-50/80' : ''} ${
                      channel.bestDays.includes(i + 1) && items.length === 0 ? 'bg-[repeating-linear-gradient(135deg,transparent,transparent_5px,rgba(0,0,0,0.025)_5px,rgba(0,0,0,0.025)_6px)]' : ''
                    }`}
                  >
                    {items.map((item) => (
                      <Item key={item.kind === 'letter' ? item.letter.id : item.post.id} item={item} />
                    ))}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          Hatched cells are the days that tend to do best on that channel, still free. Counts are posts against each channel's usual week; the letter isn't counted.
        </p>
      </Card>
    </section>
  )
}
