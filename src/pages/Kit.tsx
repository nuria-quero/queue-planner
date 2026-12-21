// TEMPORARY review page for the shared UI pieces. Delete once they're in use.
import { useState } from 'react'
import { Clapperboard, Plus, Send, Sparkles } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, EmptyState, SectionLabel } from '../components/ui/Card'
import {
  Chip,
  LetterStageChip,
  PillarChip,
  PlatformChip,
  PostStatusChip,
  VideoStatusChip,
} from '../components/ui/Chip'
import { Input, PropertyRow, Textarea } from '../components/ui/Field'
import { NextMoveCard } from '../components/ui/NextMoveCard'
import { Segmented } from '../components/ui/Segmented'
import { StatCard } from '../components/ui/StatCard'
import { TONE_CLASSES, type Tone } from '../components/ui/tones'
import { LETTER_STAGES, PILLARS, PLATFORMS, POST_STATUSES, VIDEO_STATUSES } from '../types/content'

const LADDER: { tone: Tone; meaning: string }[] = [
  { tone: 'grey', meaning: 'not started' },
  { tone: 'amber', meaning: 'moving' },
  { tone: 'blue', meaning: 'drafted / edited' },
  { tone: 'violet', meaning: 'ready' },
  { tone: 'teal', meaning: 'scheduled' },
  { tone: 'green', meaning: 'out' },
]

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {note && <p className="mt-0.5 mb-3 text-[12px] text-muted">{note}</p>}
      <div className={note ? '' : 'mt-3'}>{children}</div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line py-2.5 last:border-0">
      <span className="w-28 shrink-0 text-[12px] text-muted">{label}</span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

export default function Kit() {
  const [view, setView] = useState<'table' | 'board'>('table')
  const [range, setRange] = useState<'list' | 'calendar'>('list')

  return (
    <>
      <PageHeader title="Kit" accent="shared pieces" subtitle="Temporary page to review the building blocks. Not in the sidebar." />

      <Section
        title="Colour system"
        note="Stages and statuses share one ladder, so a colour means the same thing on every tab. They are filled and carry a dot. Pillars and platforms are outlined with no fill, so filled colour only ever means progress."
      >
        <Card className="flex flex-wrap items-center gap-x-5 gap-y-2 p-4">
          {LADDER.map(({ tone, meaning }) => (
            <span key={tone} className="flex items-center gap-1.5 text-[12px] text-ink/80">
              <span className={`size-2 rounded-full ${TONE_CLASSES[tone].dot}`} />
              {meaning}
            </span>
          ))}
        </Card>
      </Section>

      <Section title="Chips">
        <Card className="px-4 py-1">
          <Row label="Letter stage">{LETTER_STAGES.map((s) => <LetterStageChip key={s} stage={s} />)}</Row>
          <Row label="Video status">{VIDEO_STATUSES.map((s) => <VideoStatusChip key={s} status={s} />)}</Row>
          <Row label="Post status">{POST_STATUSES.map((s) => <PostStatusChip key={s} status={s} />)}</Row>
          <Row label="Pillar">{PILLARS.map((p) => <PillarChip key={p} pillar={p} />)}</Row>
          <Row label="Platform">{PLATFORMS.map((p) => <PlatformChip key={p} platform={p} />)}</Row>
          <Row label="All tones">
            {(Object.keys(TONE_CLASSES) as Tone[]).map((t) => <Chip key={t} tone={t}>{t}</Chip>)}
          </Row>
          <Row label="Outlined">
            {(Object.keys(TONE_CLASSES) as Tone[]).map((t) => <Chip key={t} tone={t} outline>{t}</Chip>)}
          </Row>
        </Card>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-2">
          <Button><Plus className="size-4" /> New letter</Button>
          <Button variant="secondary">Promote to next up</Button>
          <Button variant="ghost">Cancel</Button>
          <Button size="sm"><Plus className="size-3.5" /> Plan a short</Button>
          <Button size="sm" variant="secondary">Mark posted</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Toggles" note="For Table / Board on Letters and List / Calendar on Posts.">
        <div className="flex flex-wrap gap-3">
          <Segmented value={view} onChange={setView} options={[{ value: 'table', label: 'Table' }, { value: 'board', label: 'Board' }]} />
          <Segmented value={range} onChange={setRange} options={[{ value: 'list', label: 'List' }, { value: 'calendar', label: 'Calendar' }]} />
        </div>
      </Section>

      <Section title="Cards" note="Sample content only.">
        <SectionLabel count={3}>Ideas</SectionLabel>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[
            { t: 'Why I stopped batching content', p: 'thinking', s: 'idea', w: 'One reply saying "same"' },
            { t: 'How I plan a week of shorts from one letter', p: 'making', s: 'next_up', w: '3 saves on the Note' },
            { t: 'What I learned sharing drafts early', p: 'sharing', s: 'drafted', w: 'A new subscriber from LinkedIn' },
          ].map((c) => (
            <Card key={c.t} className="p-4 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 flex gap-1.5">
                <PillarChip pillar={c.p as 'thinking'} />
                <LetterStageChip stage={c.s as 'idea'} />
              </div>
              <div className="text-[13px] leading-snug font-semibold">{c.t}</div>
              <div className="mt-1.5 text-[12px] text-muted">First win: {c.w}</div>
            </Card>
          ))}
        </div>

        <SectionLabel>On the shelf</SectionLabel>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard icon={Clapperboard} value={2} label="videos ready" />
          <StatCard icon={Send} value={4} label="posts ready" />
          <StatCard icon={Sparkles} value={3} label="posted in the last 2 weeks" />
        </div>

        <div className="mb-6 grid items-start gap-3 sm:grid-cols-2">
          <NextMoveCard action={<Button size="sm">Open the letter</Button>}>
            Write this week's letter: <span className="font-medium text-ink">How I plan a week of shorts from one letter</span>.
          </NextMoveCard>

          <Card className="p-4">
            <SectionLabel>Properties</SectionLabel>
            <div className="divide-y divide-line">
              <PropertyRow label="Stage"><LetterStageChip stage="drafted" /></PropertyRow>
              <PropertyRow label="Pillar"><PillarChip pillar="making" /></PropertyRow>
              <PropertyRow label="Publish date">Fri 15 Jan</PropertyRow>
              <PropertyRow label="Idea #">42</PropertyRow>
            </div>
          </Card>
        </div>

        <SectionLabel>Post row</SectionLabel>
        <Card className="mb-6 divide-y divide-line">
          {[
            { t: 'Note: the one line that made it click', p: 'note', s: 'ready', d: 'Fri 15 Jan' },
            { t: 'Short: planning a week in 30 seconds', p: 'tiktok', s: 'planned', d: 'Mon 18 Jan' },
            { t: 'Reel: the shelf, not the schedule', p: 'ig_reel', s: 'posted', d: 'Tue 12 Jan' },
          ].map((r) => (
            <div key={r.t} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
              <PlatformChip platform={r.p as 'note'} />
              <span className="min-w-0 flex-1 truncate">{r.t}</span>
              <span className="text-[12px] text-muted">{r.d}</span>
              <PostStatusChip status={r.s as 'ready'} />
            </div>
          ))}
        </Card>

        <SectionLabel>Empty state</SectionLabel>
        <EmptyState>No videos ready. That's fine.</EmptyState>
      </Section>

      <Section title="Fields">
        <div className="grid max-w-md gap-2">
          <Input placeholder="Say it messy. A raw idea for a letter…" />
          <Textarea placeholder="Talking points (markdown)" />
        </div>
      </Section>
    </>
  )
}
