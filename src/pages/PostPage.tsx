import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ChipSelect } from '../components/edit/ChipSelect'
import { PLATFORM_OPTIONS, POST_STATUS_OPTIONS } from '../components/edit/chipOptions'
import { DeleteButton } from '../components/edit/ConfirmDelete'
import { ScheduleNote } from '../components/edit/ScheduleNote'
import { AutoTextarea, DateField, LinkField, TextSelect, TimeField, TitleField } from '../components/edit/Fields'
import { SourcePicker, TalkPicker } from '../components/edit/SourcePickers'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { CopyButton } from '../components/ui/CopyButton'
import { PropertyRow } from '../components/ui/Field'
import { slotHint, suggestTime, useChannels } from '../data/channels'
import { usePostLinks } from '../data/links'
import { deletePost, editPost, setPostFields, setPostSource, usePost } from '../data/posts'
import { formatShort } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import { ANGLE_LABELS, ANGLES, AUDIENCE_LABELS, AUDIENCES, POST_KIND_LABELS, POST_KINDS, type Post } from '../types/content'

const nullIfEmpty = (v: string) => (v === '' ? null : v)

function BackLink() {
  return (
    <Link to="/posts" className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink">
      <ArrowLeft className="size-3.5" /> Posts
    </Link>
  )
}

export default function PostPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: post } = usePost(id)
  const linkFor = usePostLinks()
  const channels = useChannels()

  if (!post) {
    return (
      <>
        <BackLink />
        <EmptyState>This post doesn't exist.</EmptyState>
      </>
    )
  }

  const linked = linkFor(post)
  const set = (patch: Partial<Post>) => setPostFields(post.id, patch)
  const type = (patch: Partial<Post>) => editPost(post.id, patch)
  // Scheduling a dated post with no time fills in the channel's usual slot.
  const setStatus = (status: Post['status']) =>
    set(status === 'scheduled' && post.post_date && !post.post_time ? { status, post_time: suggestTime(channels, post.platform) } : { status })
  const scheduled = post.status === 'scheduled'

  return (
    <>
      <BackLink />

      <header className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <ChipSelect label="Platform" variant="outline" value={post.platform} options={PLATFORM_OPTIONS} onChange={(v) => v && set({ platform: v })} />
          <ChipSelect label="Status" value={post.status} options={POST_STATUS_OPTIONS} onChange={(v) => v && setStatus(v)} />
        </div>
        <TitleField label="Title" value={post.title} onType={(v) => type({ title: v })} />
        {post.post_date && (
          <p className="mt-1 text-[13px] text-muted">
            {scheduled && 'Scheduled for '}
            {formatShort(post.post_date)}
            {post.post_time && ` at ${post.post_time}`}
          </p>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside className="lg:order-2">
          <Card className="p-4 lg:sticky lg:top-5">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Status">
                <ChipSelect label="Status" value={post.status} options={POST_STATUS_OPTIONS} onChange={(v) => v && setStatus(v)} />
              </PropertyRow>
              <PropertyRow label="Platform">
                <ChipSelect label="Platform" variant="outline" value={post.platform} options={PLATFORM_OPTIONS} onChange={(v) => v && set({ platform: v })} />
              </PropertyRow>
              <PropertyRow label="Date">
                {/* Picking a date fills in the channel's default time slot, if there's no time yet. */}
                <DateField
                  label="Post date"
                  value={post.post_date}
                  onChange={(v) => set(v && !post.post_time ? { post_date: v, post_time: suggestTime(channels, post.platform) } : { post_date: v })}
                />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted">Time</span>
                  <TimeField label="Post time" value={post.post_time} onChange={(v) => set({ post_time: v })} />
                </div>
                <p className="mt-0.5 text-right text-[11px] text-muted/80">{slotHint(channels, post.platform)}</p>
                {scheduled && <ScheduleNote date={post.post_date} time={post.post_time} out="Posted" />}
              </div>
              <PropertyRow label="Type">
                <TextSelect label="Type" value={post.kind} options={POST_KINDS.map((k) => ({ value: k, label: POST_KIND_LABELS[k] }))} onChange={(v) => set({ kind: v })} />
              </PropertyRow>
              <PropertyRow label="Angle">
                <TextSelect label="Angle" value={post.angle} options={ANGLES.map((a) => ({ value: a, label: ANGLE_LABELS[a] }))} onChange={(v) => set({ angle: v })} />
              </PropertyRow>
              <PropertyRow label="For">
                <TextSelect label="Audience" value={post.audience} options={AUDIENCES.map((a) => ({ value: a, label: AUDIENCE_LABELS[a] }))} onChange={(v) => set({ audience: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Why</div>
                <AutoTextarea label="Why" value={post.goal} onType={(v) => type({ goal: nullIfEmpty(v) })} placeholder="What this post should do" className="-mx-1.5 w-[calc(100%+0.75rem)]" />
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Hook</div>
                <AutoTextarea label="Hook" value={post.hook} onType={(v) => type({ hook: nullIfEmpty(v) })} placeholder="The first line" className="-mx-1.5 w-[calc(100%+0.75rem)]" />
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Figma or asset</div>
                <div className="-mx-1.5">
                  <LinkField label="Asset link" value={post.asset_link} onType={(v) => type({ asset_link: nullIfEmpty(v) })} />
                </div>
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Live post</div>
                <div className="-mx-1.5">
                  <LinkField label="Post link" value={post.link} onType={(v) => type({ link: nullIfEmpty(v) })} />
                </div>
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 flex items-center justify-between text-muted">
                  Made from
                  {linked && (
                    <Link to={linked.to} className="text-[11px] underline underline-offset-2 hover:text-ink">
                      Open
                    </Link>
                  )}
                </div>
                <div className="-mx-1.5">
                  <SourcePicker letterId={post.letter_id} videoId={post.video_id} onChange={(s) => setPostSource(post.id, s)} />
                </div>
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 flex items-center justify-between text-muted">
                  About a talk
                  {post.talk_id && (
                    <Link to={`/talks/${post.talk_id}`} className="text-[11px] underline underline-offset-2 hover:text-ink">
                      Open
                    </Link>
                  )}
                </div>
                <div className="-mx-1.5">
                  <TalkPicker value={post.talk_id} onChange={(v) => set({ talk_id: v })} />
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <DeleteButton
                noun="post"
                title={displayTitle(post.title)}
                onConfirm={async () => {
                  const ok = await deletePost(post.id)
                  if (ok) navigate('/posts', { replace: true })
                  return ok
                }}
              />
            </div>
          </Card>
        </aside>

        <div className="flex flex-col gap-4 lg:order-1">
          <Card className="p-5">
            <div className="mb-1 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold">Copy</h2>
              {post.draft && <CopyButton text={post.draft} label="Copy text" />}
            </div>
            <AutoTextarea
              label="Copy"
              value={post.draft}
              onType={(v) => type({ draft: nullIfEmpty(v) })}
              placeholder="The caption or text, ready to paste…"
              className="-mx-1.5 min-h-56 w-[calc(100%+0.75rem)]"
            />
          </Card>
          <Card className="p-5">
            <h2 className="mb-1 text-[13px] font-semibold">How</h2>
            <AutoTextarea
              label="How"
              value={post.how}
              onType={(v) => type({ how: nullIfEmpty(v) })}
              placeholder="Format and steps: what to shoot, cut or build, and where the files are…"
              className="-mx-1.5 min-h-24 w-[calc(100%+0.75rem)]"
            />
          </Card>
        </div>
      </div>
    </>
  )
}
