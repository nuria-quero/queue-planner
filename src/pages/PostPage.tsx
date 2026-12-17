import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ChipSelect } from '../components/edit/ChipSelect'
import { PLATFORM_OPTIONS, POST_STATUS_OPTIONS } from '../components/edit/chipOptions'
import { DeleteButton } from '../components/edit/ConfirmDelete'
import { AutoTextarea, DateField, LinkField, TextSelect, TitleField } from '../components/edit/Fields'
import { SourcePicker } from '../components/edit/SourcePickers'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { PropertyRow } from '../components/ui/Field'
import { usePostLinks } from '../data/links'
import { deletePost, editPost, setPostFields, setPostSource, usePost } from '../data/posts'
import { formatShort } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import { ANGLE_LABELS, ANGLES, type Post } from '../types/content'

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

  return (
    <>
      <BackLink />

      <header className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <ChipSelect label="Platform" variant="outline" value={post.platform} options={PLATFORM_OPTIONS} onChange={(v) => v && set({ platform: v })} />
          <ChipSelect label="Status" value={post.status} options={POST_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
        </div>
        <TitleField label="Title" value={post.title} onType={(v) => type({ title: v })} />
        {post.post_date && <p className="mt-1 text-[13px] text-muted">{formatShort(post.post_date)}</p>}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside className="lg:order-2">
          <Card className="p-4 lg:sticky lg:top-5">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Status">
                <ChipSelect label="Status" value={post.status} options={POST_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
              </PropertyRow>
              <PropertyRow label="Platform">
                <ChipSelect label="Platform" variant="outline" value={post.platform} options={PLATFORM_OPTIONS} onChange={(v) => v && set({ platform: v })} />
              </PropertyRow>
              <PropertyRow label="Date">
                <DateField label="Post date" value={post.post_date} onChange={(v) => set({ post_date: v })} />
              </PropertyRow>
              <PropertyRow label="Angle">
                <TextSelect label="Angle" value={post.angle} options={ANGLES.map((a) => ({ value: a, label: ANGLE_LABELS[a] }))} onChange={(v) => set({ angle: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Hook</div>
                <AutoTextarea label="Hook" value={post.hook} onType={(v) => type({ hook: nullIfEmpty(v) })} placeholder="The first line" className="-mx-1.5 w-[calc(100%+0.75rem)]" />
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Link</div>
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

        <Card className="p-5 lg:order-1">
          <h2 className="mb-1 text-[13px] font-semibold">Draft</h2>
          <AutoTextarea
            label="Draft"
            value={post.draft}
            onType={(v) => type({ draft: nullIfEmpty(v) })}
            placeholder="Write the post here…"
            className="-mx-1.5 min-h-72 w-[calc(100%+0.75rem)]"
          />
        </Card>
      </div>
    </>
  )
}
