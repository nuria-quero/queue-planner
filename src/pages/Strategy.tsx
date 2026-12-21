// Reminder of the editorial strategy (content in src/data/strategy.ts), plus the editable channel rules.
import { ArrowUpRight, Circle } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { Card, SectionLabel } from '../components/ui/Card'
import { Chip } from '../components/ui/Chip'
import { ChannelRules } from '../components/strategy/ChannelRules'
import {
  BEFORE_JANUARY,
  CALLS,
  COMING_BACK,
  FULL_DOC_URL,
  JANUARY,
  JOB_LABEL,
  JOB_TONE,
  JOBS,
  JOBS_MIX,
  NOTES_ROUTINE,
  ONE_IDEA,
  SERIES,
  TERRITORIES,
  type Job,
} from '../data/strategy'

const JobChip = ({ job }: { job: Job }) => (
  <Chip tone={JOB_TONE[job]} outline>
    {JOB_LABEL[job]}
  </Chip>
)

const Num = ({ n }: { n: number }) => (
  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[11px] font-semibold text-ink/70 tabular-nums">
    {n}
  </span>
)

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <SectionLabel>{label}</SectionLabel>
      {children}
    </section>
  )
}

const List = ({ items }: { items: string[] }) => (
  <ul className="flex flex-col gap-1.5 text-[13px] text-ink/80">
    {items.map((i) => (
      <li key={i} className="flex gap-2">
        <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted/60" />
        {i}
      </li>
    ))}
  </ul>
)

const Small = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-1.5 text-[11px] font-medium text-muted">{children}</div>
)

export default function Strategy() {
  return (
    <div>
      <PageHeader title="Strategy" accent="keep in mind" subtitle="The editorial plan for QUE, on one page." />

      {/* 1. The one idea */}
      <Section label="The one idea">
        <Card className="px-6 py-8 sm:px-10 sm:py-12">
          <Chip tone="amber">First win</Chip>
          <p className="mt-4 text-[26px] leading-tight font-semibold tracking-tight sm:text-[34px]">{ONE_IDEA.lead}</p>
          <p className="mt-2 text-[20px] leading-snug font-semibold tracking-tight text-muted/80 sm:text-[26px]">{ONE_IDEA.body}</p>
        </Card>
      </Section>

      {/* 2. Four calls */}
      <Section label="Four calls">
        <div className="grid gap-3 sm:grid-cols-2">
          {CALLS.map((c, i) => (
            <Card key={c.title} className="flex gap-3 p-5">
              <Num n={i + 1} />
              <div>
                <h3 className="text-[15px] leading-snug font-semibold">{c.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{c.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* 3. Three jobs */}
      <Section label="The three jobs of a letter">
        <p className="-mt-1 mb-3 text-[13px] text-muted">Pick one before writing.</p>
        <div className="grid gap-3 md:grid-cols-3">
          {JOBS.map((j) => (
            <Card key={j.job} className="flex flex-col p-5">
              <div>
                <JobChip job={j.job} />
              </div>
              <p className="mt-3 text-[15px] leading-snug font-semibold">{j.does}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{j.how}</p>
              <div className="mt-auto pt-4">
                <p className="border-t border-line pt-3 text-[12px] text-ink/70">
                  <span className="font-medium text-muted">Signal </span>
                  {j.signal}
                </p>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-1.5 rounded-xl bg-white/60 px-5 py-4 text-[13px] text-ink/80 ring-1 ring-line">
          {JOBS_MIX.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </div>
      </Section>

      {/* 4. Territories */}
      <Section label="Five territories">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {TERRITORIES.map((t, i) => (
            <Card key={t.name} className={`flex gap-2.5 p-3.5 ${i === 0 ? 'ring-amber-300! sm:col-span-2 lg:col-span-1' : ''}`}>
              <Num n={i + 1} />
              <div className="min-w-0">
                <div className="text-[13px] leading-snug font-medium">{t.name}</div>
                {t.note && <div className="mt-1 text-[12px] leading-snug text-muted">{t.note}</div>}
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-muted/80">For reference only: there's no territory field in the app.</p>
      </Section>

      {/* 5. Series */}
      <Section label="Series to build">
        <div className="grid gap-3 sm:grid-cols-2">
          {SERIES.map((s) => (
            <Card key={s.name} className="p-5">
              <Chip tone="violet" outline>
                {s.cadence}
              </Chip>
              <h3 className="mt-2.5 text-[15px] font-semibold">{s.name}</h3>
              <p className="mt-1 text-[13px] text-ink/70">{s.what}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* 6 + 7. Notes routine, coming back */}
      <div className="mb-10 grid gap-x-3 gap-y-10 lg:grid-cols-2">
        <section className="flex flex-col">
          <SectionLabel>Notes routine</SectionLabel>
          <Card className="flex flex-1 flex-col gap-4 p-5">
            <p className="text-[15px] font-semibold">{NOTES_ROUTINE.lead}</p>
            <div>
              <Small>Four notes per letter</Small>
              <ol className="flex flex-col gap-1.5 text-[13px] text-ink/80">
                {NOTES_ROUTINE.perLetter.map((n, i) => (
                  <li key={n} className="flex items-center gap-2">
                    <span className="w-3 text-[11px] text-muted tabular-nums">{i + 1}</span>
                    {n}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <Small>Other days</Small>
              <p className="text-[13px] text-ink/80">{NOTES_ROUTINE.otherDays}</p>
            </div>
            <p className="mt-auto rounded-lg bg-stone-50 px-3 py-2 text-[12px] text-ink/70">{NOTES_ROUTINE.recommendations}</p>
          </Card>
        </section>
        <section className="flex flex-col">
          <SectionLabel>Coming back</SectionLabel>
          <Card className="flex flex-1 flex-col gap-4 p-5">
            <List items={COMING_BACK.habits} />
            <div className="mt-auto flex flex-col gap-2 border-t border-line pt-4 text-[13px]">
              <p>
                <Chip tone="green" outline>
                  Measure
                </Chip>{' '}
                <span className="text-ink/80">{COMING_BACK.measure}</span>
              </p>
              <p>
                <Chip tone="grey" outline>
                  Ignore
                </Chip>{' '}
                <span className="text-ink/80">{COMING_BACK.ignore}</span>
              </p>
            </div>
          </Card>
        </section>
      </div>

      {/* Channels: the one part of this page you can edit */}
      <Section label="Channels">
        <ChannelRules />
      </Section>

      {/* 8. January */}
      <Section label="January">
        <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {JANUARY.map((w) => (
            <li key={w.date}>
              <Card className="flex h-full flex-col p-4">
                <div className="text-[12px] font-medium text-muted">{w.date}</div>
                <p className="mt-1.5 text-[14px] leading-snug font-semibold">{w.title}</p>
                <div className="mt-auto flex flex-wrap gap-1 pt-3">
                  {w.jobs.map((j) => (
                    <JobChip key={j} job={j} />
                  ))}
                </div>
              </Card>
            </li>
          ))}
        </ol>
        <Card className="mt-3 p-5">
          <Small>Before 8 January</Small>
          <ul className="flex flex-col gap-2 text-[13px] text-ink/80">
            {BEFORE_JANUARY.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <Circle className="mt-0.5 size-3.5 shrink-0 text-muted/60" strokeWidth={1.75} />
                {b}
              </li>
            ))}
          </ul>
        </Card>
      </Section>

      <a
        href={FULL_DOC_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[12px] text-muted underline-offset-2 hover:text-ink hover:underline"
      >
        Full strategy doc <ArrowUpRight className="size-3" />
      </a>
    </div>
  )
}
