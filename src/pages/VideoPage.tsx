import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import { ChipSelect } from '../components/edit/ChipSelect'
import { VIDEO_STATUS_OPTIONS } from '../components/edit/chipOptions'
import { DeleteButton } from '../components/edit/ConfirmDelete'
import { AutoTextarea, DateField, LinkField, TimeField, TitleField } from '../components/edit/Fields'
import { ScheduleNote } from '../components/edit/ScheduleNote'
import { LetterPicker } from '../components/edit/SourcePickers'
import { PostRow } from '../components/posts/PostRow'
import { Button } from '../components/ui/Button'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { PropertyRow } from '../components/ui/Field'
import { VIDEO_STATUS_META } from '../components/ui/tones'
import { PlanShortForm } from '../components/videos/PlanShortForm'
import { usePostsForVideo } from '../data/posts'
import { deleteVideo, editVideo, nextVideoStatus, setVideoFields, useVideo } from '../data/videos'
import { formatShort } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import type { Video } from '../types/content'

const nullIfEmpty = (v: string) => (v === '' ? null : v)

function BackLink() {
  return (
    <Link to="/videos" className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink">
      <ArrowLeft className="size-3.5" /> Videos
    </Link>
  )
}

export default function VideoPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: video } = useVideo(id)
  const { data: shorts } = usePostsForVideo(id)
  const [planning, setPlanning] = useState(false)

  if (!video) {
    return (
      <>
        <BackLink />
        <EmptyState>This video doesn't exist.</EmptyState>
      </>
    )
  }

  const next = nextVideoStatus(video.status)
  const set = (patch: Partial<Video>) => setVideoFields(video.id, patch)
  const type = (patch: Partial<Video>) => editVideo(video.id, patch)

  return (
    <>
      <BackLink />

      <header className="mb-6">
        <div className="mb-2">
          <ChipSelect label="Status" value={video.status} options={VIDEO_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
        </div>
        <TitleField label="Topic" value={video.topic} onType={(v) => type({ topic: v })} />
        {video.publish_date && (
          <p className="mt-1 text-[13px] text-muted">
            {video.status === 'scheduled' ? 'Scheduled for ' : video.status === 'posted' ? 'Posted ' : 'Going out '}
            {formatShort(video.publish_date)}
            {video.publish_time && ` at ${video.publish_time}`}
          </p>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside className="lg:order-2">
          <Card className="p-4 lg:sticky lg:top-5">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Status">
                <ChipSelect label="Status" value={video.status} options={VIDEO_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
              </PropertyRow>
              <PropertyRow label="Date">
                <DateField label="Publish date" value={video.publish_date} onChange={(v) => set({ publish_date: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted">Time</span>
                  <TimeField label="Publish time" value={video.publish_time} onChange={(v) => set({ publish_time: v })} />
                </div>
                {video.status === 'scheduled' && <ScheduleNote date={video.publish_date} time={video.publish_time} out="Posted" />}
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">YouTube</div>
                <div className="-mx-1.5">
                  <LinkField label="YouTube link" value={video.youtube_url} onType={(v) => type({ youtube_url: nullIfEmpty(v) })} />
                </div>
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 flex items-center justify-between text-muted">
                  Letter
                  {video.letter_id && (
                    <Link to={`/letters/${video.letter_id}`} className="text-[11px] underline underline-offset-2 hover:text-ink">
                      Open
                    </Link>
                  )}
                </div>
                <div className="-mx-1.5">
                  <LetterPicker value={video.letter_id} onChange={(letter_id) => set({ letter_id })} />
                </div>
              </div>
            </div>
            {next && (
              <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => set({ status: next })}>
                Move to {VIDEO_STATUS_META[next].label.toLowerCase()} <ArrowRight className="size-3.5" />
              </Button>
            )}
            <div className="mt-3 border-t border-line pt-3">
              <DeleteButton
                noun="video"
                title={displayTitle(video.topic)}
                consequence={
                  shorts.length
                    ? `Its ${shorts.length === 1 ? 'short' : `${shorts.length} shorts`} won't be deleted. ${shorts.length === 1 ? 'It stays' : 'They stay'} in Posts, just no longer linked to a video.`
                    : undefined
                }
                onConfirm={async () => {
                  const ok = await deleteVideo(video.id)
                  if (ok) navigate('/videos', { replace: true })
                  return ok
                }}
              />
            </div>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-3 lg:order-1">
          {([
            { key: 'talking_points', label: 'Talking points' },
            { key: 'notes', label: 'Notes' },
          ] as const).map(({ key, label }) => (
            <Card key={key} className="p-5">
              <h2 className="mb-1 text-[13px] font-semibold">{label}</h2>
              <AutoTextarea
                label={label}
                value={video[key]}
                onType={(v) => type({ [key]: nullIfEmpty(v) })}
                placeholder="Nothing yet. Start typing…"
                className="-mx-1.5 min-h-16 w-[calc(100%+0.75rem)]"
              />
            </Card>
          ))}
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <SectionLabel count={shorts.length}>Shorts from this video</SectionLabel>
          {!planning && (
            <Button size="sm" onClick={() => setPlanning(true)} className="mb-2">
              <Plus className="size-3.5" /> Plan a short
            </Button>
          )}
        </div>
        {shorts.length > 0 || planning ? (
          <Card className="divide-y divide-line overflow-hidden">
            {shorts.map((p) => (
              <PostRow key={p.id} post={p} />
            ))}
            {planning && <PlanShortForm videoId={video.id} onDone={() => setPlanning(false)} />}
          </Card>
        ) : (
          <EmptyState>No shorts planned from this video yet.</EmptyState>
        )}
      </section>
    </>
  )
}
