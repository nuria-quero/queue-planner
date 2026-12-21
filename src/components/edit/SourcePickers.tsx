// Pickers for what something is linked to. Options are titled from the live tables,
// so a renamed letter shows its new name here at once.
import { ChevronDown } from 'lucide-react'
import { useLetters } from '../../data/letters'
import { useTalks } from '../../data/talks'
import { useVideos } from '../../data/videos'
import { displayTitle } from '../../lib/titles'
import { TALK_KIND_META } from '../ui/tones'

const selectCls =
  'w-full cursor-pointer appearance-none truncate rounded-md bg-transparent py-1 pr-6 pl-1.5 text-[13px] ring-1 ring-transparent transition hover:ring-line focus:bg-white focus:ring-ink/20 focus:outline-none'

/** Newest first by idea number, so this week's letters are near the top. */
function useLetterOptions() {
  const { data: letters } = useLetters()
  return [...letters].sort((a, b) => (b.idea_no ?? 0) - (a.idea_no ?? 0))
}

/** A video's letter (or none). */
export function LetterPicker({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const letters = useLetterOptions()
  return (
    <span className="relative block">
      <select aria-label="Letter" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className={`${selectCls} ${value ? '' : 'text-muted/60'}`}>
        <option value="">Not linked</option>
        {letters.map((l) => (
          <option key={l.id} value={l.id}>
            {l.idea_no ? `#${l.idea_no} ` : ''}
            {displayTitle(l.title)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 opacity-50" />
    </span>
  )
}

export type Source = { letter_id: string } | { video_id: string } | null

/** A post's source: one letter OR one video, or none. */
export function SourcePicker({
  letterId,
  videoId,
  onChange,
}: {
  letterId: string | null
  videoId: string | null
  onChange: (source: Source) => void
}) {
  const letters = useLetterOptions()
  const { data: videos } = useVideos()
  const value = letterId ? `letter:${letterId}` : videoId ? `video:${videoId}` : ''
  return (
    <span className="relative block">
      <select
        aria-label="Made from"
        value={value}
        onChange={(e) => {
          const [kind, id] = e.target.value.split(':')
          onChange(kind === 'letter' ? { letter_id: id } : kind === 'video' ? { video_id: id } : null)
        }}
        className={`${selectCls} ${value ? '' : 'text-muted/60'}`}
      >
        <option value="">Not linked</option>
        <optgroup label="Letters">
          {letters.map((l) => (
            <option key={l.id} value={`letter:${l.id}`}>
              {l.idea_no ? `#${l.idea_no} ` : ''}
              {displayTitle(l.title)}
            </option>
          ))}
        </optgroup>
        <optgroup label="Videos">
          {videos.map((v) => (
            <option key={v.id} value={`video:${v.id}`}>
              {displayTitle(v.topic)}
            </option>
          ))}
        </optgroup>
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 opacity-50" />
    </span>
  )
}

/** The talk a post is about (or none). Soonest first, done and declined ones last. */
export function TalkPicker({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const { data: talks } = useTalks()
  const closed = (s: string) => s === 'done' || s === 'declined'
  const sorted = [...talks].sort(
    (a, b) => Number(closed(a.status)) - Number(closed(b.status)) || (a.event_date ?? a.deadline ?? '9999').localeCompare(b.event_date ?? b.deadline ?? '9999'),
  )
  return (
    <span className="relative block">
      <select aria-label="Talk" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className={`${selectCls} ${value ? '' : 'text-muted/60'}`}>
        <option value="">Not linked</option>
        {sorted.map((t) => (
          <option key={t.id} value={t.id}>
            {TALK_KIND_META[t.kind].label}: {displayTitle(t.title)}
            {t.event ? ` (${t.event})` : ''}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 opacity-50" />
    </span>
  )
}
