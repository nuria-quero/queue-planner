// Plain helpers for talks, no React and no Supabase, so src/lib/plan.ts can use them too.
import type { Talk } from '../types/content'

/** The date that matters now: the deadline while it's still being pitched, the event date after. */
export function talkDate(t: Talk): { label: 'Deadline' | 'Event'; date: string } | null {
  if ((t.status === 'idea' || t.status === 'pitched') && t.deadline) return { label: 'Deadline', date: t.deadline }
  if (t.event_date) return { label: 'Event', date: t.event_date }
  if (t.deadline) return { label: 'Deadline', date: t.deadline }
  return null
}
