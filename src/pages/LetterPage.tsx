import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ChipSelect } from '../components/edit/ChipSelect'
import { LETTER_STAGE_OPTIONS, PILLAR_OPTIONS } from '../components/edit/chipOptions'
import { DeleteButton } from '../components/edit/ConfirmDelete'
import { AutoTextarea, DateField, LinkField, NumberField, TextSelect, TimeField, TitleField } from '../components/edit/Fields'
import { ScheduleNote } from '../components/edit/ScheduleNote'
import { VideoStatusSelect } from '../components/edit/StatusSelects'
import { PostRow } from '../components/posts/PostRow'
import { StrategyCard } from '../components/letters/StrategyCard'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { PropertyRow } from '../components/ui/Field'
import { LETTER_SLOT } from '../data/channels'
import { deleteLetter, editLetter, setLetterFields, useLetter } from '../data/letters'
import { usePostsForLetter } from '../data/posts'
import { useVideosForLetter } from '../data/videos'
import { formatLong } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import { FORMAT_LABELS, FORMATS, MAIN_JOB_LABELS, MAIN_JOBS, type Letter } from '../types/content'

const nullIfBlank = (v: string) => (v === '' ? null : v)

function BackLink() {
  return (
    <Link to="/letters" className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink">
      <ArrowLeft className="size-3.5" /> Letters
    </Link>
  )
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}

export default function LetterPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const focusTitle = Boolean((useLocation().state as { focusTitle?: boolean } | null)?.focusTitle)
  const { data: letter } = useLetter(id)
  const { data: posts } = usePostsForLetter(id)
  const { data: videos } = useVideosForLetter(id)

  if (!letter) {
    return (
      <>
        <BackLink />
        <EmptyState>This letter doesn't exist.</EmptyState>
      </>
    )
  }

  const set = (patch: Partial<Letter>) => setLetterFields(letter.id, patch)
  const type = (patch: Partial<Letter>) => editLetter(letter.id, patch)
  // Scheduling a dated letter with no time fills in the usual letter slot.
  const scheduled = letter.stage === 'scheduled'
  const setStage = (stage: Letter['stage']) =>
    set(stage === 'scheduled' && letter.publish_date && !letter.publish_time ? { stage, publish_time: LETTER_SLOT.time } : { stage })

  const linked = [posts.length && plural(posts.length, 'post', 'posts'), videos.length && plural(videos.length, 'video', 'videos')].filter(Boolean)
  const consequence = linked.length
    ? `Its ${linked.join(' and ')} won't be deleted. They'll stay, just no longer linked to a letter.`
    : undefined

  return (
    <>
      <BackLink />

      <header className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <ChipSelect label="Stage" value={letter.stage} options={LETTER_STAGE_OPTIONS} onChange={(v) => v && setStage(v)} />
          {letter.idea_no && <span className="text-[12px] text-muted tabular-nums">Idea #{letter.idea_no}</span>}
        </div>
        <TitleField label="Title" value={letter.title} onType={(v) => type({ title: v })} autoFocus={focusTitle} />
        {letter.publish_date && (
          <p className="mt-1 text-[13px] text-muted">
            {letter.stage === 'published' ? 'Published' : scheduled ? 'Scheduled for' : 'Publishing'} {formatLong(letter.publish_date)}
            {letter.publish_time && ` at ${letter.publish_time}`}
          </p>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Properties: right on desktop, above the notes on a phone */}
        <aside className="lg:order-2">
          <Card className="p-4 lg:sticky lg:top-5">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Stage">
                <ChipSelect label="Stage" value={letter.stage} options={LETTER_STAGE_OPTIONS} onChange={(v) => v && setStage(v)} />
              </PropertyRow>
              <PropertyRow label="Pillar">
                <ChipSelect label="Pillar" variant="outline" nullable value={letter.pillar} options={PILLAR_OPTIONS} onChange={(v) => set({ pillar: v })} />
              </PropertyRow>
              <PropertyRow label="Format">
                <TextSelect label="Format" value={letter.format} options={FORMATS.map((f) => ({ value: f, label: FORMAT_LABELS[f] }))} onChange={(v) => set({ format: v })} />
              </PropertyRow>
              <PropertyRow label="Main job">
                <TextSelect label="Main job" value={letter.main_job} options={MAIN_JOBS.map((m) => ({ value: m, label: MAIN_JOB_LABELS[m] }))} onChange={(v) => set({ main_job: v })} />
              </PropertyRow>
              <PropertyRow label="Publish date">
                <DateField
                  label="Publish date"
                  value={letter.publish_date}
                  onChange={(v) => set(v && scheduled && !letter.publish_time ? { publish_date: v, publish_time: LETTER_SLOT.time } : { publish_date: v })}
                />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted">Time</span>
                  <TimeField label="Publish time" value={letter.publish_time} onChange={(v) => set({ publish_time: v })} />
                </div>
                {scheduled && <ScheduleNote date={letter.publish_date} time={letter.publish_time} out="Published" />}
              </div>
              <PropertyRow label="Idea #">
                <NumberField label="Idea number" value={letter.idea_no} onType={(v) => type({ idea_no: v })} />
              </PropertyRow>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">First win</div>
                <AutoTextarea label="First win" value={letter.first_win} onType={(v) => type({ first_win: nullIfBlank(v) })} placeholder="What would count as a win?" className="-mx-1.5 w-[calc(100%+0.75rem)]" />
              </div>
              <div className="py-2 text-[13px]">
                <div className="mb-0.5 text-muted">Substack</div>
                <div className="-mx-1.5">
                  <LinkField label="Substack link" value={letter.substack_url} onType={(v) => type({ substack_url: nullIfBlank(v) })} />
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <DeleteButton
                noun="letter"
                title={displayTitle(letter.title)}
                consequence={consequence}
                onConfirm={async () => {
                  const ok = await deleteLetter(letter.id)
                  if (ok) navigate('/letters', { replace: true })
                  return ok
                }}
              />
            </div>
          </Card>
        </aside>

        {/* One text section. Stored in script_notes (the old sections were merged into it). */}
        <div className="flex min-w-0 flex-col gap-3 lg:order-1">
          <StrategyCard key={letter.id} letter={letter} />
          <Card className="p-5">
            <h2 className="mb-1 text-[13px] font-semibold">Notes</h2>
            <AutoTextarea
              label="Notes"
              value={letter.script_notes}
              onType={(v) => type({ script_notes: nullIfBlank(v) })}
              placeholder="Nothing yet. Start typing…"
              className="-mx-1.5 min-h-64 w-[calc(100%+0.75rem)]"
            />
          </Card>
        </div>
      </div>

      {/* Same two-column rhythm as above: posts under the notes, videos under the properties */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0">
          <SectionLabel count={posts.length}>Posts from this letter</SectionLabel>
          {posts.length > 0 ? (
            <Card className="divide-y divide-line overflow-hidden">
              {posts.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </Card>
          ) : (
            <EmptyState>No posts planned from this letter yet.</EmptyState>
          )}
        </section>

        <section>
          <SectionLabel count={videos.length}>Videos on this topic</SectionLabel>
          {videos.length > 0 ? (
            <Card className="divide-y divide-line overflow-hidden">
              {videos.map((v) => (
                <div key={v.id} className="flex items-start justify-between gap-3 px-4 py-2.5 text-[13px] transition-colors hover:bg-stone-50">
                  <Link to={`/videos/${v.id}`} className="leading-snug hover:underline">
                    {displayTitle(v.topic)}
                  </Link>
                  <VideoStatusSelect id={v.id} value={v.status} />
                </div>
              ))}
            </Card>
          ) : (
            <EmptyState>No videos linked.</EmptyState>
          )}
        </section>
      </div>
    </>
  )
}
