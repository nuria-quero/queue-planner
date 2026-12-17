import { Check } from 'lucide-react'
import { saveStatus } from '../../data/tables'

/** "Saving…" while edits are waiting or in flight, "Saved" after. Quiet; nothing before the first edit. */
export function SaveIndicator() {
  const { queued, pending, failed, savedOnce } = saveStatus.use()
  if (queued > 0 || pending > 0) return <span className="text-[11px] text-muted">Saving…</span>
  if (failed) return <span className="text-[11px] text-ink/80">Not saved</span>
  if (savedOnce)
    return (
      <span className="flex items-center gap-1 text-[11px] text-muted">
        <Check className="size-3" /> Saved
      </span>
    )
  return null
}
