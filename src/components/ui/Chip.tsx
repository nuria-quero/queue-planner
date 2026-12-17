import type { LetterStage, Pillar, Platform, PostStatus, VideoStatus } from '../../types/content'
import {
  LETTER_STAGE_META,
  PILLAR_META,
  PLATFORM_META,
  POST_STATUS_META,
  TONE_CLASSES,
  VIDEO_STATUS_META,
  type Tone,
} from './tones'

type ChipProps = { tone: Tone; outline?: boolean; dot?: boolean; children: React.ReactNode }

export function Chip({ tone, outline = false, dot = false, children }: ChipProps) {
  const t = TONE_CLASSES[tone]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap ring-1 ring-inset ${outline ? t.outline : t.filled}`}
    >
      {dot && <span className={`size-1.5 rounded-full ${t.dot}`} />}
      {children}
    </span>
  )
}

// Progress chips (with dot)
export const LetterStageChip = ({ stage }: { stage: LetterStage }) => (
  <Chip tone={LETTER_STAGE_META[stage].tone} dot>{LETTER_STAGE_META[stage].label}</Chip>
)
export const VideoStatusChip = ({ status }: { status: VideoStatus }) => (
  <Chip tone={VIDEO_STATUS_META[status].tone} dot>{VIDEO_STATUS_META[status].label}</Chip>
)
export const PostStatusChip = ({ status }: { status: PostStatus }) => (
  <Chip tone={POST_STATUS_META[status].tone} dot>{POST_STATUS_META[status].label}</Chip>
)

// Category chips (outlined, no fill, no dot)
export const PillarChip = ({ pillar }: { pillar: Pillar }) => (
  <Chip tone={PILLAR_META[pillar].tone} outline>{PILLAR_META[pillar].label}</Chip>
)
export const PlatformChip = ({ platform }: { platform: Platform }) => (
  <Chip tone={PLATFORM_META[platform].tone} outline>{PLATFORM_META[platform].label}</Chip>
)
