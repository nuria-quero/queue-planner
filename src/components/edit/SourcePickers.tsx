// Pickers for what something is linked to. Options are titled from the live tables,
// so a renamed letter shows its new name here at once.
import { ChevronDown } from 'lucide-react'
import { useLetters } from '../../data/letters'
import { useVideos } from '../../data/videos'
import { displayTitle } from '../../lib/titles'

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
