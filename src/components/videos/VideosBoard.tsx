import type { Video } from '../../types/content'
import { VIDEO_STATUSES } from '../../types/content'
import { nextVideoStatus, setVideoStatus } from '../../data/videos'
import { TONE_CLASSES, VIDEO_STATUS_META } from '../ui/tones'
import { VideoCard } from './VideoCard'

type Props = {
  videos: Video[]
  letterTitles: Record<string, string>
  shortCounts: Record<string, number>
  justAdded: string | null
}

/** One column per status, like the Letters board. */
export function VideosBoard({ videos, letterTitles, shortCounts, justAdded }: Props) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
      <div className="grid min-w-[880px] grid-cols-5 gap-3">
        {VIDEO_STATUSES.map((status) => {
          const items = videos.filter((v) => v.status === status)
          const meta = VIDEO_STATUS_META[status]
          return (
            <div key={status} className="rounded-xl bg-white/50 p-2 ring-1 ring-line/70">
              <div className="mb-2 flex items-center gap-1.5 px-1.5 pt-1 text-[12px] font-semibold">
                <span className={`size-1.5 rounded-full ${TONE_CLASSES[meta.tone].dot}`} />
                {meta.label}
                <span className="font-normal text-muted">{items.length}</span>
              </div>
              <div className="flex flex-col gap-2">
                {items.map((v) => {
                  const next = nextVideoStatus(v.status)
                  return (
                    <VideoCard
                      key={v.id}
                      video={v}
                      letterTitle={v.letter_id ? (letterTitles[v.letter_id] ?? null) : null}
                      shorts={shortCounts[v.id] ?? 0}
                      isNew={v.id === justAdded}
                      compact
                      onAdvance={() => next && setVideoStatus(v.id, next)}
                    />
                  )
                })}
                {items.length === 0 && <div className="px-1.5 py-4 text-[12px] text-muted/70">Nothing here</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
