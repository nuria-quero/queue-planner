import { Link } from 'react-router-dom'
import { ArrowRight, Mail, Scissors } from 'lucide-react'
import type { Video } from '../../types/content'
import { nextVideoStatus } from '../../data/videos'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { VideoStatusSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'
import { VIDEO_STATUS_META } from '../ui/tones'

type Props = {
  video: Video
  letterTitle: string | null
  shorts: number
  isNew?: boolean
  /** Tighter padding on the board. */
  compact?: boolean
  onAdvance: () => void
}

export function VideoCard({ video, letterTitle, shorts, isNew = false, compact = false, onAdvance }: Props) {
  const next = nextVideoStatus(video.status)
  return (
    <Card
      className={`flex flex-col ${compact ? 'p-3' : 'p-4'} transition hover:-translate-y-0.5 hover:shadow-md ${
        isNew ? 'ring-2! ring-ink/25!' : ''
      }`}
    >
      <div className="mb-2">
        <VideoStatusSelect id={video.id} value={video.status} />
      </div>
      <Link to={`/videos/${video.id}`} className="block flex-1">
        <div className="text-[13px] leading-snug font-semibold">{displayTitle(video.topic)}</div>
        <div className="mt-2.5 flex flex-col gap-1 text-[12px] text-muted">
          <span className="flex min-w-0 items-center gap-1.5">
            <Mail className="size-3 shrink-0" />
            {letterTitle ? <span className="truncate">{letterTitle}</span> : <span className="text-muted/60">No letter</span>}
          </span>
          <span className="flex items-center gap-1.5">
            <Scissors className="size-3 shrink-0" />
            {shorts === 0 ? <span className="text-muted/60">No shorts planned</span> : `${shorts} short${shorts === 1 ? '' : 's'}`}
          </span>
        </div>
      </Link>
      {next && (
        <div className="mt-3 border-t border-line pt-3">
          <Button size="sm" variant="secondary" onClick={onAdvance}>
            Move to {VIDEO_STATUS_META[next].label.toLowerCase()} <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </Card>
  )
}
