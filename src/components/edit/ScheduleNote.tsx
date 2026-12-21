import { scheduleNote } from '../../lib/schedule'

/** Under the date of a scheduled post, letter or video: when it turns to Posted / Published. */
export function ScheduleNote({ date, time, out }: { date: string | null; time: string | null; out: 'Posted' | 'Published' }) {
  return <p className="mt-1 text-[11px] text-teal-700">{scheduleNote(date, time, out)}</p>
}
