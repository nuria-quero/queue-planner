// Ready-made stage/status pickers, wired to the data layer. Use them on any card, board or row.
import { setLetterStage } from '../../data/letters'
import { setPostStatus } from '../../data/posts'
import { setTalkStatus } from '../../data/talks'
import { setVideoStatus } from '../../data/videos'
import type { LetterStage, PostStatus, TalkStatus, VideoStatus } from '../../types/content'
import { ChipSelect } from './ChipSelect'
import { LETTER_STAGE_OPTIONS, POST_STATUS_OPTIONS, TALK_STATUS_OPTIONS, VIDEO_STATUS_OPTIONS } from './chipOptions'

export const LetterStageSelect = ({ id, value }: { id: string; value: LetterStage }) => (
  <ChipSelect label="Stage" value={value} options={LETTER_STAGE_OPTIONS} onChange={(v) => v && setLetterStage(id, v)} />
)

export const VideoStatusSelect = ({ id, value }: { id: string; value: VideoStatus }) => (
  <ChipSelect label="Status" value={value} options={VIDEO_STATUS_OPTIONS} onChange={(v) => v && setVideoStatus(id, v)} />
)

export const PostStatusSelect = ({ id, value }: { id: string; value: PostStatus }) => (
  <ChipSelect label="Status" value={value} options={POST_STATUS_OPTIONS} onChange={(v) => v && setPostStatus(id, v)} />
)

export const TalkStatusSelect = ({ id, value }: { id: string; value: TalkStatus }) => (
  <ChipSelect label="Status" value={value} options={TALK_STATUS_OPTIONS} onChange={(v) => v && setTalkStatus(id, v)} />
)
