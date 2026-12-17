import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Mail } from 'lucide-react'
import type { Letter, Post } from '../../types/content'
import { LETTER_STAGE_META } from '../ui/tones'
import { monthGrid, parseDate, todayIso, toIso } from '../../lib/dates'
import { Button } from '../ui/Button'
import { PlatformChip } from '../ui/Chip'
import { PostStatusSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Month grid with letters on their publish date (dark cards, first in the day) and posts on their
 * post date. Anything without a date is not shown here.
 */
export function PostsCalendar({ posts, letters }: { posts: Post[]; letters: Letter[] }) {
  const today = todayIso()
  const [cursor, setCursor] = useState(() => {
    const t = parseDate(today)
    return { year: t.getFullYear(), month: t.getMonth() }
  })

  const weeks = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])
  const byDay = useMemo(() => {
    const map = new Map<string, Post[]>()
    for (const p of posts) if (p.post_date) map.set(p.post_date, [...(map.get(p.post_date) ?? []), p])
    return map
  }, [posts])
  const lettersByDay = useMemo(() => {
    const map = new Map<string, Letter[]>()
    for (const l of letters) if (l.publish_date) map.set(l.publish_date, [...(map.get(l.publish_date) ?? []), l])
    return map
  }, [letters])

  const monthName = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-GB', { month: 'long' })
  const shift = (n: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + n, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="mr-2 text-[18px] font-semibold tracking-tight">
          {monthName} <span className="text-muted/70">{cursor.year}</span>
        </h2>
        <Button size="sm" variant="secondary" aria-label="Previous month" onClick={() => shift(-1)}>
          <ChevronLeft className="size-3.5" />
        </Button>
        <Button size="sm" variant="secondary" aria-label="Next month" onClick={() => shift(1)}>
          <ChevronRight className="size-3.5" />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            const t = parseDate(today)
            setCursor({ year: t.getFullYear(), month: t.getMonth() })
          }}
        >
          Today
        </Button>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
        <div className="min-w-[760px]">
          <div className="mb-1 grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d} className="px-1 text-[10px] font-medium tracking-wider text-muted uppercase">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {weeks.flat().map((day) => {
              const iso = toIso(day)
              const inMonth = day.getMonth() === cursor.month
              const isToday = iso === today
              const items = byDay.get(iso) ?? []
              const dayLetters = lettersByDay.get(iso) ?? []
              return (
                <div
                  key={iso}
                  className={`flex min-h-28 flex-col gap-1 rounded-lg p-1.5 ring-1 ${
                    inMonth ? 'bg-white ring-line' : 'bg-white/40 ring-line/60'
                  } ${isToday ? 'ring-2! ring-ink!' : ''}`}
                >
                  <span className={`px-0.5 text-[11px] tabular-nums ${inMonth ? 'text-ink/70' : 'text-muted/50'} ${isToday ? 'font-semibold text-ink' : ''}`}>
                    {day.getDate()}
                  </span>
                  {dayLetters.map((l) => (
                    <Link
                      key={l.id}
                      to={`/letters/${l.id}`}
                      className="block rounded-md bg-ink p-1.5 text-white shadow-sm transition hover:bg-ink/85"
                    >
                      <span className="line-clamp-2 text-[11px] leading-snug font-semibold">{displayTitle(l.title)}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-[10px] text-white/70">
                        <Mail className="size-3" /> Letter · {LETTER_STAGE_META[l.stage].label}
                      </span>
                    </Link>
                  ))}
                  {items.map((p) => (
                    <div key={p.id} className="rounded-md bg-stone-50 p-1.5 ring-1 ring-line transition hover:bg-white hover:shadow-sm">
                      <Link to={`/posts/${p.id}`} className="line-clamp-2 block text-[11px] leading-snug font-medium hover:underline">
                        {displayTitle(p.title)}
                      </Link>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <PlatformChip platform={p.platform} />
                        <PostStatusSelect id={p.id} value={p.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
