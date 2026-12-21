// When something scheduled goes out. Plain functions, no React.
// Dates are 'YYYY-MM-DD' and times 'HH:MM', both in local time, as everywhere else in the app.
import { formatShort } from './dates'

/** The moment it goes out. No time: the end of that day. No date: never (null). */
export function goesOutAt(date: string | null, time: string | null): Date | null {
  if (!date) return null
  const [y, m, d] = date.split('-').map(Number)
  if (!time) return new Date(y, m - 1, d + 1)
  const [h, min] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, min)
}

export function isDue(date: string | null, time: string | null, now: Date): boolean {
  const at = goesOutAt(date, time)
  return at !== null && at.getTime() <= now.getTime()
}

/** The line under a scheduled item's date: what happens and when. `out` is "Posted" or "Published". */
export function scheduleNote(date: string | null, time: string | null, out: string): string {
  if (!date) return `Add the date and time it's scheduled for. It turns to ${out} once that time has passed.`
  return time
    ? `Turns to ${out} on ${formatShort(date)} at ${time}.`
    : `No time set: turns to ${out} at the end of ${formatShort(date)}.`
}
