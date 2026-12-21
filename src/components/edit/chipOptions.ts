// Options for every ChipSelect, built from the one colour system in tones.ts.
import {
  LETTER_STAGES,
  PILLARS,
  PLATFORMS,
  POST_STATUSES,
  TALK_KINDS,
  TALK_STATUSES,
  VIDEO_STATUSES,
} from '../../types/content'
import {
  LETTER_STAGE_META,
  PILLAR_META,
  PLATFORM_META,
  POST_STATUS_META,
  TALK_KIND_META,
  TALK_STATUS_META,
  VIDEO_STATUS_META,
} from '../ui/tones'

const from = <T extends string>(values: readonly T[], meta: Record<T, { label: string; tone: import('../ui/tones').Tone }>) =>
  values.map((value) => ({ value, ...meta[value] }))

export const LETTER_STAGE_OPTIONS = from(LETTER_STAGES, LETTER_STAGE_META)
export const VIDEO_STATUS_OPTIONS = from(VIDEO_STATUSES, VIDEO_STATUS_META)
export const POST_STATUS_OPTIONS = from(POST_STATUSES, POST_STATUS_META)
export const PILLAR_OPTIONS = from(PILLARS, PILLAR_META)
export const PLATFORM_OPTIONS = from(PLATFORMS, PLATFORM_META)
export const TALK_STATUS_OPTIONS = from(TALK_STATUSES, TALK_STATUS_META)
export const TALK_KIND_OPTIONS = from(TALK_KINDS, TALK_KIND_META)
