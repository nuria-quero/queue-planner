import type { LetterStage, Pillar, Platform, PostStatus, TalkKind, TalkStatus, VideoStatus } from '../../types/content'

/**
 * One colour system for every chip in the app.
 *
 * Two rules keep it readable:
 * 1. Progress (stage / status) always uses the same ladder, so the same colour
 *    means the same thing everywhere:
 *      grey = not started · amber = moving · blue = drafted/edited · violet = ready · teal = scheduled · green = out
 *    Progress chips are filled and carry a small dot.
 * 2. Categories (pillar, platform) reuse the same tones, outlined with no fill
 *    and no dot. Filled colour only ever means progress.
 */
export type Tone = 'grey' | 'amber' | 'blue' | 'violet' | 'green' | 'rose' | 'teal'

// filled: progress chips. outline: category chips (no fill).
export const TONE_CLASSES: Record<Tone, { filled: string; outline: string; dot: string }> = {
  grey: { filled: 'bg-stone-100 text-stone-600 ring-stone-200', outline: 'text-stone-600 ring-stone-300', dot: 'bg-stone-400' },
  amber: { filled: 'bg-amber-50 text-amber-700 ring-amber-200/70', outline: 'text-amber-700 ring-amber-300', dot: 'bg-amber-400' },
  blue: { filled: 'bg-sky-50 text-sky-700 ring-sky-200/70', outline: 'text-sky-700 ring-sky-300', dot: 'bg-sky-400' },
  violet: { filled: 'bg-violet-50 text-violet-700 ring-violet-200/70', outline: 'text-violet-700 ring-violet-300', dot: 'bg-violet-400' },
  green: { filled: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', outline: 'text-emerald-700 ring-emerald-300', dot: 'bg-emerald-500' },
  rose: { filled: 'bg-rose-50 text-rose-700 ring-rose-200/70', outline: 'text-rose-700 ring-rose-300', dot: 'bg-rose-400' },
  teal: { filled: 'bg-teal-50 text-teal-700 ring-teal-200/70', outline: 'text-teal-700 ring-teal-300', dot: 'bg-teal-500' },
}

type Meta = { label: string; tone: Tone }

export const PILLAR_META: Record<Pillar, Meta> = {
  thinking: { label: 'Thinking', tone: 'violet' },
  making: { label: 'Making', tone: 'amber' },
  sharing: { label: 'Sharing', tone: 'teal' },
}

export const LETTER_STAGE_META: Record<LetterStage, Meta> = {
  idea: { label: 'Idea', tone: 'grey' },
  next_up: { label: 'Next up', tone: 'amber' },
  drafted: { label: 'Drafted', tone: 'blue' },
  scheduled: { label: 'Scheduled', tone: 'teal' },
  published: { label: 'Published', tone: 'green' },
}

export const VIDEO_STATUS_META: Record<VideoStatus, Meta> = {
  idea: { label: 'Idea', tone: 'grey' },
  shot: { label: 'Shot', tone: 'amber' },
  edited: { label: 'Edited', tone: 'blue' },
  ready: { label: 'Ready', tone: 'violet' },
  scheduled: { label: 'Scheduled', tone: 'teal' },
  posted: { label: 'Posted', tone: 'green' },
}

export const POST_STATUS_META: Record<PostStatus, Meta> = {
  planned: { label: 'Planned', tone: 'grey' },
  drafted: { label: 'Drafted', tone: 'blue' },
  ready: { label: 'Ready', tone: 'violet' },
  scheduled: { label: 'Scheduled', tone: 'teal' },
  posted: { label: 'Posted', tone: 'green' },
}

export const PLATFORM_META: Record<Platform, Meta> = {
  note: { label: 'Note', tone: 'amber' },
  linkedin: { label: 'LinkedIn', tone: 'blue' },
  tiktok: { label: 'TikTok', tone: 'grey' },
  ig_reel: { label: 'IG reel', tone: 'rose' },
  ig_carousel: { label: 'IG carousel', tone: 'violet' },
  ig_post: { label: 'IG post', tone: 'teal' },
}

// Talks: status on the same progress ladder; declined is a soft rose, set apart from "not started".
export const TALK_STATUS_META: Record<TalkStatus, Meta> = {
  idea: { label: 'Idea', tone: 'grey' },
  pitched: { label: 'Pitched', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'violet' },
  done: { label: 'Done', tone: 'green' },
  declined: { label: 'Declined', tone: 'rose' },
}

// Talk kind is a category: outlined, like platforms.
export const TALK_KIND_META: Record<TalkKind, Meta> = {
  talk: { label: 'Talk', tone: 'blue' },
  pitch: { label: 'Pitch', tone: 'amber' },
  workshop: { label: 'Workshop', tone: 'teal' },
  jury: { label: 'Jury', tone: 'violet' },
}
