import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, SectionLabel } from '../components/ui/Card'
import { Chip, PlatformChip } from '../components/ui/Chip'
import { CopyButton } from '../components/ui/CopyButton'
import { useLetters } from '../data/letters'
import { importPlan, usePosts } from '../data/posts'
import { useTalks } from '../data/talks'
import { useVideos } from '../data/videos'
import { addDays, formatShort, todayIso, weekOf } from '../lib/dates'
import { parsePlan, usable, weekAsText } from '../lib/plan'
import { displayTitle } from '../lib/titles'

/**
 * The weekly planning chat, both directions:
 * copy a week out as text for Claude, paste the plan Claude writes back in.
 */
export default function Plan() {
  const { data: letters } = useLetters()
  const { data: posts } = usePosts()
  const { data: videos } = useVideos()
  const { data: talks } = useTalks()
  const navigate = useNavigate()
  const today = todayIso()
  const thisWeek = weekOf(today).start
  const mondayAfter = addDays(thisWeek, 7)

  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const plan = useMemo(() => parsePlan(text, letters, posts, talks), [text, letters, posts, talks])
  const good = usable(plan.rows)
  const added = good.filter((r) => !r.existing).length
  const changed = good.length - added

  async function save() {
    setSaving(true)
    const ok = await importPlan(
      good.filter((r) => !r.existing).map((r) => r.fields),
      good.filter((r) => r.existing).map((r) => ({ id: r.existing!.id, patch: r.fields })),
    )
    setSaving(false)
    if (ok) navigate('/posts')
  }

  return (
    <>
      <Link to="/posts" className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink">
        <ArrowLeft className="size-3.5" /> Posts
      </Link>
      <PageHeader title="Plan" accent="with Claude" subtitle="Copy a week out for the planning chat, then paste the plan back in." />

      <section className="mb-10">
        <SectionLabel>1. Copy out</SectionLabel>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-[13px] text-ink/80">The week's letter and posts, what's late, what's drafted with no date, and talks in play.</p>
          <div className="flex gap-2">
            <CopyButton label={`This week (${formatShort(thisWeek)})`} text={() => weekAsText(letters, posts, videos, talks, thisWeek, today)} />
            <CopyButton label={`Next week (${formatShort(mondayAfter)})`} text={() => weekAsText(letters, posts, videos, talks, mondayAfter, today)} />
          </div>
        </Card>
      </section>

      <section>
        <SectionLabel>2. Paste the plan</SectionLabel>
        <Card className="p-4">
          <textarea
            aria-label="Plan from Claude"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the plan block from Claude here…"
            spellCheck={false}
            className="min-h-40 w-full resize-y rounded-lg bg-stone-50 p-3 font-mono text-[12px] leading-relaxed ring-1 ring-line placeholder:font-sans placeholder:text-muted/70 focus:bg-white focus:ring-2 focus:ring-ink/20 focus:outline-none"
          />
          {plan.error && <p className="mt-2 text-[13px] text-rose-700">{plan.error}</p>}

          {plan.rows.length > 0 && (
            <>
              <div className="mt-4 divide-y divide-line rounded-lg ring-1 ring-line">
                {plan.rows.map((r, i) => {
                  const skipped = !good.includes(r)
                  return (
                    <div key={i} className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-[13px] ${skipped ? 'opacity-50' : ''}`}>
                      <Chip tone={skipped ? 'grey' : r.existing ? 'blue' : 'green'}>{skipped ? 'Skipped' : r.existing ? 'Update' : 'New'}</Chip>
                      <PlatformChip platform={r.fields.platform} />
                      <span className="min-w-0 flex-1 basis-40 truncate">{displayTitle(r.fields.title)}</span>
                      <span className="shrink-0 text-[12px] text-muted tabular-nums">
                        {r.fields.post_date ? formatShort(r.fields.post_date) : 'No date'}
                        {r.fields.post_time && ` · ${r.fields.post_time}`}
                      </span>
                      {r.notes.length > 0 && <p className="w-full text-[12px] text-amber-700">{r.notes.join(' · ')}</p>}
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-[12px] text-muted">
                  {added} new, {changed} updated{plan.rows.length > good.length ? `, ${plan.rows.length - good.length} skipped` : ''}. Nothing is posted anywhere: this only
                  fills Queue.
                </p>
                <Button onClick={save} disabled={saving || good.length === 0}>
                  {saving ? 'Adding…' : 'Add to Queue'}
                </Button>
              </div>
            </>
          )}
        </Card>
      </section>
    </>
  )
}
