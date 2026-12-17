import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { PostRow } from '../components/posts/PostRow'
import { PostsCalendar } from '../components/posts/PostsCalendar'
import { QuickAdd } from '../components/QuickAdd'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import { FilterPills } from '../components/ui/FilterPills'
import { Segmented } from '../components/ui/Segmented'
import { PLATFORM_META, POST_STATUS_META } from '../components/ui/tones'
import { usePostLinks } from '../data/links'
import { addPost, usePosts } from '../data/posts'
import { useLetters } from '../data/letters'
import { todayIso } from '../lib/dates'
import { PLATFORMS, POST_STATUSES, type Platform, type Post, type PostStatus } from '../types/content'

type View = 'list' | 'calendar'

const isPlatform = (v: string | null): v is Platform => PLATFORMS.includes(v as Platform)
const isStatus = (v: string | null): v is PostStatus => POST_STATUSES.includes(v as PostStatus)

function Group({ label, posts, linkFor, justAdded }: {
  label: string
  posts: Post[]
  linkFor: ReturnType<typeof usePostLinks>
  justAdded: string | null
}) {
  if (posts.length === 0) return null
  return (
    <section className="mb-8">
      <SectionLabel count={posts.length}>{label}</SectionLabel>
      <Card className="divide-y divide-line overflow-hidden">
        {posts.map((p) => (
          <PostRow key={p.id} post={p} linked={linkFor(p)} isNew={p.id === justAdded} />
        ))}
      </Card>
    </section>
  )
}

export default function Posts() {
  // View and filters live in the URL so they survive opening a post and coming back.
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'calendar' ? 'calendar' : 'list'
  const platformParam = params.get('platform')
  const statusParam = params.get('status')
  const platform = isPlatform(platformParam) ? platformParam : 'all'
  const status = isStatus(statusParam) ? statusParam : 'all'

  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  const { data: posts } = usePosts()
  const { data: letters } = useLetters()
  const linkFor = usePostLinks()
  const [newPlatform, setNewPlatform] = useState<Platform>('note')
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const filtered = useMemo(
    () => posts.filter((p) => (platform === 'all' || p.platform === platform) && (status === 'all' || p.status === status)),
    [posts, platform, status],
  )

  const today = todayIso()
  const { unscheduled, upcoming, past } = useMemo(() => {
    const unscheduled = filtered.filter((p) => !p.post_date).reverse() // newest first
    const dated = filtered.filter((p) => p.post_date)
    return {
      unscheduled,
      upcoming: dated.filter((p) => p.post_date! >= today).sort((a, b) => a.post_date!.localeCompare(b.post_date!)),
      past: dated.filter((p) => p.post_date! < today).sort((a, b) => b.post_date!.localeCompare(a.post_date!)),
    }
  }, [filtered, today])

  async function handleAdd(title: string) {
    const created = await addPost(title, newPlatform)
    setJustAdded(created.id)
    // Make sure the new post is visible under the current filters.
    if ((platform !== 'all' && platform !== newPlatform) || (status !== 'all' && status !== 'planned')) {
      setParams(view === 'calendar' ? { view } : {}, { replace: true })
    }
  }

  const platformPicker = (
    <select
      aria-label="Platform for new post"
      value={newPlatform}
      onChange={(e) => setNewPlatform(e.target.value as Platform)}
      className="h-8 shrink-0 cursor-pointer rounded-lg bg-stone-50 px-2 text-[12px] font-medium ring-1 ring-line focus:outline-none"
    >
      {PLATFORMS.map((p) => (
        <option key={p} value={p}>
          {PLATFORM_META[p].label}
        </option>
      ))}
    </select>
  )

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Posts" accent="cut from the work" subtitle="Notes, shorts and everything made from a letter or video." />
        <Segmented
          value={view}
          onChange={(v) => setParam('view', v === 'list' ? null : v)}
          options={[
            { value: 'list', label: 'List' },
            { value: 'calendar', label: 'Calendar' },
          ]}
        />
      </div>

      <div className="mb-6">
        <QuickAdd onAdd={handleAdd} label="New post" placeholder="A post title…" extra={platformPicker} />
      </div>

      <div className="mb-8 flex flex-col gap-2">
        <FilterPills
          label="Platform"
          value={platform}
          onChange={(v) => setParam('platform', v === 'all' ? null : v)}
          options={PLATFORMS.map((p) => ({ value: p, label: PLATFORM_META[p].label }))}
        />
        <FilterPills
          label="Status"
          value={status}
          onChange={(v) => setParam('status', v === 'all' ? null : v)}
          options={POST_STATUSES.map((s) => ({ value: s, label: POST_STATUS_META[s].label }))}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No posts match these filters.</EmptyState>
      ) : view === 'list' ? (
        <>
          <Group label="Unscheduled" posts={unscheduled} linkFor={linkFor} justAdded={justAdded} />
          <Group label="Coming up" posts={upcoming} linkFor={linkFor} justAdded={justAdded} />
          <Group label="Past" posts={past} linkFor={linkFor} justAdded={justAdded} />
        </>
      ) : (
        <>
          {unscheduled.length > 0 && (
            <p className="mb-4 text-[12px] text-muted">
              {unscheduled.length} unscheduled post{unscheduled.length === 1 ? '' : 's'} not on the calendar.{' '}
              <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => setParam('view', null)}>
                See them in the list
              </button>
            </p>
          )}
          <PostsCalendar posts={filtered} letters={letters} />
        </>
      )}
    </>
  )
}
