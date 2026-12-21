import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ChipSelect } from '../components/edit/ChipSelect'
import { TALK_KIND_OPTIONS, TALK_STATUS_OPTIONS } from '../components/edit/chipOptions'
import { DeleteButton } from '../components/edit/ConfirmDelete'
import { AutoTextarea, DateField, InlineText, LinkField, TitleField } from '../components/edit/Fields'
import { PostRow } from '../components/posts/PostRow'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { PropertyRow } from '../components/ui/Field'
import { usePostLinks } from '../data/links'
import { deleteTalk, editTalk, setTalkFields, talkDate, usePostsForTalk, useTalk } from '../data/talks'
import { formatLong } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import type { Talk } from '../types/content'

const nullIfEmpty = (v: string) => (v === '' ? null : v)

function BackLink() {
  return (
    <Link to="/talks" className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink">
      <ArrowLeft className="size-3.5" /> Talks
    </Link>
  )
}

export default function TalkPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: talk } = useTalk(id)
  const { data: posts } = usePostsForTalk(id)
  const linkFor = usePostLinks()

  if (!talk) {
    return (
      <>
        <BackLink />
        <EmptyState>This talk doesn't exist.</EmptyState>
      </>
    )
  }

  const set = (patch: Partial<Talk>) => setTalkFields(talk.id, patch)
  const type = (patch: Partial<Talk>) => editTalk(talk.id, patch)
  const when = talkDate(talk)
  const consequence = posts.length
    ? `Its ${posts.length === 1 ? 'post' : `${posts.length} posts`} won't be deleted. They'll stay, just no longer linked to a talk.`
    : undefined

  return (
    <>
      <BackLink />

      <header className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <ChipSelect label="Kind" variant="outline" value={talk.kind} options={TALK_KIND_OPTIONS} onChange={(v) => v && set({ kind: v })} />
          <ChipSelect label="Status" value={talk.status} options={TALK_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
        </div>
        <TitleField label="Title" value={talk.title} onType={(v) => type({ title: v })} />
        {(talk.event || when) && (
          <p className="mt-1 text-[13px] text-muted">
            {[talk.event, when && `${when.label === 'Deadline' ? 'Deadline' : 'On'} ${formatLong(when.date)}`].filter(Boolean).join(' · ')}
          </p>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside className="lg:order-2">
          <Card className="p-4 lg:sticky lg:top-5">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Status">
                <ChipSelect label="Status" value={talk.status} options={TALK_STATUS_OPTIONS} onChange={(v) => v && set({ status: v })} />
              </PropertyRow>
              <PropertyRow label="Kind">
                <ChipSelect label="Kind" variant="outline" value={talk.kind} options={TALK_KIND_OPTIONS} onChange={(v) => v && set({ kind: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Event</div>
                <div className="-mx-1.5">
                  <InlineText label="Event" value={talk.event} onType={(v) => type({ event: nullIfEmpty(v) })} placeholder="Conference, school or organiser" />
                </div>
              </div>
              <PropertyRow label="Event date">
                <DateField label="Event date" value={talk.event_date} onChange={(v) => set({ event_date: v })} />
              </PropertyRow>
              <PropertyRow label="Deadline">
                <DateField label="Deadline" value={talk.deadline} onChange={(v) => set({ deadline: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Fee</div>
                <div className="-mx-1.5">
                  <InlineText label="Fee" value={talk.fee_note} onType={(v) => type({ fee_note: nullIfEmpty(v) })} placeholder="Paid, expenses only, unpaid…" />
                </div>
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Link</div>
                <div className="-mx-1.5">
                  <LinkField label="Link" value={talk.link} onType={(v) => type({ link: nullIfEmpty(v) })} />
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <DeleteButton
                noun="talk"
                title={displayTitle(talk.title)}
                consequence={consequence}
                onConfirm={async () => {
                  const ok = await deleteTalk(talk.id)
                  if (ok) navigate('/talks', { replace: true })
                  return ok
                }}
              />
            </div>
          </Card>
        </aside>

        <div className="min-w-0 lg:order-1">
          <Card className="p-5">
            <h2 className="mb-1 text-[13px] font-semibold">Notes</h2>
            <AutoTextarea
              label="Notes"
              value={talk.notes}
              onType={(v) => type({ notes: nullIfEmpty(v) })}
              placeholder="The pitch, who to contact, what to bring…"
              className="-mx-1.5 min-h-56 w-[calc(100%+0.75rem)]"
            />
          </Card>
        </div>
      </div>

      <section className="mt-8">
        <SectionLabel count={posts.length}>Posts about this talk</SectionLabel>
        {posts.length > 0 ? (
          <Card className="divide-y divide-line overflow-hidden">
            {posts.map((p) => (
              <PostRow key={p.id} post={p} linked={linkFor(p)} />
            ))}
          </Card>
        ) : (
          <EmptyState>No posts about this talk yet. Link one from its post page, under "About a talk".</EmptyState>
        )}
      </section>
    </>
  )
}
