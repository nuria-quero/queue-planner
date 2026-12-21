import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { QuickAdd } from '../components/QuickAdd'
import { TalkStatusSelect } from '../components/edit/StatusSelects'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { Chip } from '../components/ui/Chip'
import { TALK_KIND_META, TALK_STATUS_META } from '../components/ui/tones'
import { addTalk, talkDate, useTalks } from '../data/talks'
import { usePosts } from '../data/posts'
import { formatShort, todayIso } from '../lib/dates'
import { displayTitle } from '../lib/titles'
import { TALK_KINDS, TALK_STATUSES, type Talk, type TalkKind } from '../types/content'

/** Soonest first by the date that matters (deadline while pitching, event after); undated last, newest first. */
const byDate = (a: Talk, b: Talk) => {
  const da = talkDate(a)?.date ?? '9999'
  const db = talkDate(b)?.date ?? '9999'
  return da.localeCompare(db) || b.created_at.localeCompare(a.created_at)
}

function TalkRow({ talk, posts, isNew, today }: { talk: Talk; posts: number; isNew: boolean; today: string }) {
  const navigate = useNavigate()
  const when = talkDate(talk)
  const kind = TALK_KIND_META[talk.kind]
  return (
    <div
      onClick={() => navigate(`/talks/${talk.id}`)}
      className={`flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-stone-50 sm:flex-nowrap ${
        isNew ? 'bg-stone-50 ring-2 ring-ink/20 ring-inset' : ''
      }`}
    >
      <Chip tone={kind.tone} outline>
        {kind.label}
      </Chip>
      <div className="min-w-0 flex-1 basis-40">
        <Link to={`/talks/${talk.id}`} onClick={(e) => e.stopPropagation()} className="block truncate hover:underline">
          {displayTitle(talk.title)}
        </Link>
        {talk.event && <div className="truncate text-[12px] text-muted">{talk.event}</div>}
      </div>
      {posts > 0 && <span className="shrink-0 text-[12px] text-muted">{posts === 1 ? '1 post' : `${posts} posts`}</span>}
      <span className="shrink-0 text-[12px] text-muted sm:w-36 sm:text-right">
        {when ? (
          <>
            {when.label} {formatShort(when.date)}
            {when.label === 'Deadline' && when.date < today && <span className="text-muted/70"> (passed)</span>}
          </>
        ) : (
          'No date'
        )}
      </span>
      <TalkStatusSelect id={talk.id} value={talk.status} />
    </div>
  )
}

export default function Talks() {
  const { data: talks } = useTalks()
  const { data: posts } = usePosts()
  const [newKind, setNewKind] = useState<TalkKind>('talk')
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const today = todayIso()

  const postCounts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const p of posts) if (p.talk_id) c[p.talk_id] = (c[p.talk_id] ?? 0) + 1
    return c
  }, [posts])

  // Grouped by status, in the order a talk moves: idea, pitched, confirmed, done, then declined.
  const groups = useMemo(
    () => TALK_STATUSES.map((status) => ({ status, items: talks.filter((t) => t.status === status).sort(byDate) })),
    [talks],
  )

  async function handleAdd(title: string) {
    const created = await addTalk(title, newKind)
    setJustAdded(created.id)
  }

  const kindPicker = (
    <select
      aria-label="Kind for new talk"
      value={newKind}
      onChange={(e) => setNewKind(e.target.value as TalkKind)}
      className="h-8 shrink-0 cursor-pointer rounded-lg bg-stone-50 px-2 text-[12px] font-medium ring-1 ring-line focus:outline-none"
    >
      {TALK_KINDS.map((k) => (
        <option key={k} value={k}>
          {TALK_KIND_META[k].label}
        </option>
      ))}
    </select>
  )

  return (
    <>
      <PageHeader title="Talks" accent="and pitches" subtitle="Talks, pitches, workshops and juries, from first idea to done." />

      <div className="mb-8">
        <QuickAdd onAdd={handleAdd} label="New talk" placeholder="A talk, pitch, workshop or jury…" extra={kindPicker} />
      </div>

      {talks.length === 0 ? (
        <EmptyState>No talks or pitches yet. Add one above.</EmptyState>
      ) : (
        groups.map(
          ({ status, items }) =>
            items.length > 0 && (
              <section key={status} className="mb-8">
                <SectionLabel count={items.length}>{TALK_STATUS_META[status].label}</SectionLabel>
                <Card className="divide-y divide-line overflow-hidden">
                  {items.map((t) => (
                    <TalkRow key={t.id} talk={t} posts={postCounts[t.id] ?? 0} isNew={t.id === justAdded} today={today} />
                  ))}
                </Card>
              </section>
            ),
        )
      )}
    </>
  )
}
