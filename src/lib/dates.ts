// Date columns are plain 'YYYY-MM-DD' strings. Parse them as local dates, never UTC,
// so a Friday letter never shows as Thursday.
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatShort(iso: string | null): string {
  if (!iso) return ''
  return parseDate(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatLong(iso: string | null): string {
  if (!iso) return ''
  return parseDate(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

/** Today as 'YYYY-MM-DD' in local time. */
export function todayIso(): string {
  return toIso(new Date())
}

export function toIso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/** The weeks of a month as rows of 7 dates, Monday first, padded with days from the months around it. */
export function monthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const start = new Date(year, month, 1 - offset)
  const last = new Date(year, month + 1, 0)
  const weeks = Math.ceil((offset + last.getDate()) / 7)
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)),
  )
}

export function addDays(iso: string, n: number): string {
  const d = parseDate(iso)
  return toIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n))
}

/** Monday and Sunday of the week containing this date. */
export function weekOf(iso: string): { start: string; end: string } {
  const offset = (parseDate(iso).getDay() + 6) % 7 // Monday = 0
  const start = addDays(iso, -offset)
  return { start, end: addDays(start, 6) }
}
