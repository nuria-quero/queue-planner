// "Channels" on the Strategy tab: each channel's rhythm, default time and best days, editable.
// Home's week view and a post's default time read these (see src/data/channels.ts).
import { DAY_NAMES, editChannelRule, setChannelRule, useChannelRule, useChannels, type Channel } from '../../data/channels'
import { NumberField, TimeField } from '../edit/Fields'
import { Card } from '../ui/Card'
import { PLATFORM_META } from '../ui/tones'

const nonNegative = (v: number | null) => (v === null ? null : Math.max(0, v))

function ChannelRow({ channel }: { channel: Channel }) {
  const rule = useChannelRule(channel.id)
  const platforms = channel.platforms.map((p) => PLATFORM_META[p].label).join(', ')

  return (
    <div className="grid gap-3 px-5 py-4 md:grid-cols-[160px_1fr_auto_auto] md:items-center md:gap-6">
      <div>
        <div className="text-[14px] font-semibold">{channel.label}</div>
        <div className="text-[12px] text-muted">{platforms}</div>
      </div>

      {rule ? (
        <>
          <div className="flex flex-nowrap items-center gap-1 text-[13px]">
            <span className="mr-1 w-20 shrink-0 text-muted md:w-auto">Per week</span>
            <span className="w-14"><NumberField label={`${channel.label}: fewest posts a week`} value={rule.per_week_min} onType={(v) => editChannelRule(rule, { per_week_min: nonNegative(v) })} /></span>
            <span className="text-muted">to</span>
            <span className="w-14"><NumberField label={`${channel.label}: most posts a week`} value={rule.per_week_max} onType={(v) => editChannelRule(rule, { per_week_max: nonNegative(v) })} /></span>
            {!channel.perWeek && <span className="ml-1 text-[11px] text-muted/80">not set</span>}
          </div>
          <div className="flex items-center gap-1 text-[13px]">
            <span className="mr-1 w-20 text-muted md:w-auto">Time</span>
            <TimeField label={`${channel.label}: default time`} value={rule.default_time} clearable={false} onChange={(v) => v && setChannelRule(rule, { default_time: v })} />
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[13px]">
            <span className="mr-1 w-20 text-muted md:hidden">Best days</span>
            {DAY_NAMES.map((name, i) => {
              const day = i + 1
              const on = rule.best_days.includes(day)
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${channel.label}: ${name} is a best day`}
                  onClick={() =>
                    setChannelRule(rule, {
                      best_days: on ? rule.best_days.filter((d) => d !== day) : [...rule.best_days, day].sort((a, b) => a - b),
                    })
                  }
                  className={`h-7 w-9 rounded-md text-[11px] font-medium ring-1 transition ${
                    on ? 'bg-ink text-white ring-ink' : 'bg-white text-muted ring-line hover:text-ink hover:ring-stone-300'
                  }`}
                >
                  {name}
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <p className="text-[12px] text-muted md:col-span-3">
          Using the built-in rules ({channel.time}). They become editable once the migration 20261221120000 has run in Supabase.
        </p>
      )}
    </div>
  )
}

export function ChannelRules() {
  const channels = useChannels()
  return (
    <>
      <Card className="divide-y divide-line overflow-hidden">
        <div className="hidden grid-cols-[160px_1fr_auto_auto] gap-6 px-5 pt-3 pb-2 text-[11px] font-medium text-muted md:grid">
          <span>Channel</span>
          <span>Rhythm, not counting the letter</span>
          <span>Default time</span>
          <span>Best days</span>
        </div>
        {channels.map((c) => (
          <ChannelRow key={c.id} channel={c} />
        ))}
      </Card>
      <p className="mt-2 text-[12px] text-muted/80">
        Home's week per channel counts against the rhythm and hatches free best days. Picking a date on a post fills in the default time. Leave the rhythm
        empty while it isn't decided: posts are counted, never flagged.
      </p>
    </>
  )
}
