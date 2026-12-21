// The channels and their rules.
//
// Which channels there are, and which platforms belong to each, is fixed here.
// The rules (posts a week, default time, best days) live in the channel_rules table, one row per channel,
// and are edited on the Strategy tab. DEFAULT_RULES are the values the table was seeded with (the socials
// brief, 21 Dec 2026, and general 2026 studies: Buffer, Sprout Social, Iconosquare). They're also what
// Queue falls back on for a channel with no row yet, and what a missing row is created from.
import { useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { CHANNEL_IDS, type ChannelId, type ChannelRule, type Platform } from '../types/content'
import { nowIso } from './store'
import { channelRulesTable, mutate, onLoaded, queueSave } from './tables'

export type { ChannelId }

type ChannelBase = { id: ChannelId; label: string; platforms: readonly Platform[] }

const BASES: readonly ChannelBase[] = [
  { id: 'substack', label: 'Substack', platforms: ['note'] },
  { id: 'tiktok', label: 'TikTok', platforms: ['tiktok'] },
  { id: 'instagram', label: 'Instagram', platforms: ['ig_reel', 'ig_carousel', 'ig_post'] },
  { id: 'linkedin', label: 'LinkedIn', platforms: ['linkedin'] },
]

type Rules = Pick<ChannelRule, 'per_week_min' | 'per_week_max' | 'default_time' | 'best_days'>

export const DEFAULT_RULES: Record<ChannelId, Rules> = {
  substack: { per_week_min: 3, per_week_max: 4, default_time: '09:00', best_days: [] },
  tiktok: { per_week_min: 2, per_week_max: 3, default_time: '19:00', best_days: [2, 3, 6] },
  instagram: { per_week_min: null, per_week_max: null, default_time: '18:00', best_days: [3] },
  linkedin: { per_week_min: null, per_week_max: null, default_time: '16:00', best_days: [3, 5] },
}

/** A channel with its rules, as the screens use it. */
export type Channel = ChannelBase & {
  /** The channel_rules row, if there is one yet. */
  ruleId: string | null
  /** Posts a week, not counting the letter. null = not decided. */
  perWeek: { min: number; max: number } | null
  /** Default time for a new dated post, 'HH:MM'. */
  time: string
  /** Weekdays that tend to do best (1 = Monday … 7 = Sunday). Empty = no strong pattern. */
  bestDays: readonly number[]
}

/** Only one end of the range set counts as that exact number ("3" = 3 a week). */
function perWeekOf(r: Rules): Channel['perWeek'] {
  const min = r.per_week_min ?? r.per_week_max
  const max = r.per_week_max ?? r.per_week_min
  return min === null || max === null ? null : { min, max }
}

/** The four channels with their rules: from the table where there's a row, built-in defaults otherwise. */
export function channelsFrom(rules: readonly ChannelRule[]): Channel[] {
  return BASES.map((base) => {
    const row = rules.find((r) => r.channel === base.id)
    const r = row ?? DEFAULT_RULES[base.id]
    return { ...base, ruleId: row?.id ?? null, perWeek: perWeekOf(r), time: r.default_time, bestDays: [...r.best_days].sort((a, b) => a - b) }
  })
}

/** Every screen that needs the rules reads them through this, so an edit on the Strategy tab shows everywhere. */
export function useChannels(): Channel[] {
  const rules = channelRulesTable.use()
  return useMemo(() => channelsFrom(rules), [rules])
}

export const useChannelRule = (id: ChannelId): ChannelRule | null => channelRulesTable.use().find((r) => r.channel === id) ?? null

/** The letter itself: Fridays at 08:30. */
export const LETTER_SLOT = { weekday: 5, time: '08:30' }

export const channelOf = (channels: readonly Channel[], platform: Platform): Channel =>
  channels.find((c) => c.platforms.includes(platform))!

/** The default time slot for a platform. */
export const suggestTime = (channels: readonly Channel[], platform: Platform): string => channelOf(channels, platform).time

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** "Default slot 16:00, best on Wed and Fri." */
export function slotHint(channels: readonly Channel[], platform: Platform): string {
  const c = channelOf(channels, platform)
  const days = c.bestDays.map((d) => DAY_NAMES[d - 1])
  const best = days.length ? `, best on ${days.length > 1 ? `${days.slice(0, -1).join(', ')} and ${days.at(-1)}` : days[0]}` : ''
  return `Default slot ${c.time}${best}.`
}

/** A quiet line on how a week's count sits against the channel's rhythm. */
export function rhythmNote(channel: Channel, count: number): { text: string; off: boolean } {
  if (!channel.perWeek) return { text: count ? `${count} this week` : 'Rhythm not set', off: false }
  const { min, max } = channel.perWeek
  const usual = min === max ? `${min}` : `${min}–${max}`
  // Under is normal while a week is still being planned, so it's never flagged; only too much is.
  if (count < min) return { text: `${count} of ${usual}`, off: false }
  if (count > max) return { text: `${count}, more than the usual ${usual}`, off: true }
  return { text: `${count} of ${usual}`, off: false }
}

// ---- writes ------------------------------------------------------------------------

function blankRow(channel: ChannelId): ChannelRule {
  const now = nowIso()
  return { id: crypto.randomUUID(), channel, ...DEFAULT_RULES[channel], best_days: [...DEFAULT_RULES[channel].best_days], created_at: now, updated_at: now }
}

const toInsert = ({ created_at: _c, updated_at: _u, ...row }: ChannelRule) => row

/** Add a row, from the defaults, for any channel that hasn't got one (the migration seeds them; this is the safety net). */
export async function ensureChannelRules(): Promise<void> {
  const have = new Set(channelRulesTable.get().map((r) => r.channel))
  const missing = CHANNEL_IDS.filter((id) => !have.has(id)).map(blankRow)
  if (!missing.length) return
  await mutate(
    () => channelRulesTable.set([...channelRulesTable.get(), ...missing]),
    () => supabase.from('channel_rules').insert(missing.map(toInsert)),
    'the channel rules',
  )
}
onLoaded(() => void ensureChannelRules())

export type RuleEditable = Partial<Rules>

/** Keep the range the right way round: raising the minimum above the maximum moves the maximum too, and back. */
export function withRangeKept(rule: Rules, patch: RuleEditable): RuleEditable {
  const min = 'per_week_min' in patch ? patch.per_week_min! : rule.per_week_min
  const max = 'per_week_max' in patch ? patch.per_week_max! : rule.per_week_max
  if (min === null || max === null || min <= max) return patch
  return 'per_week_min' in patch ? { ...patch, per_week_max: min } : { ...patch, per_week_min: max }
}

/** For typing (the numbers): shows at once, saves after a pause. */
export function editChannelRule(rule: ChannelRule, patch: RuleEditable) {
  queueSave('channel_rules', rule.id, withRangeKept(rule, patch))
}

/** For picks (time, best days): saves at once, undone if it fails. */
export async function setChannelRule(rule: ChannelRule, patch: RuleEditable): Promise<void> {
  const full = withRangeKept(rule, patch)
  await mutate(
    () => channelRulesTable.set(channelRulesTable.get().map((r) => (r.id === rule.id ? { ...r, ...full } : r))),
    () => supabase.from('channel_rules').update(full).eq('id', rule.id),
    'the channel rule',
  )
}
