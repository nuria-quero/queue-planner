import { X } from 'lucide-react'
import { saveError } from '../../data/tables'

/** A small, calm notice when a save fails. Sits above the phone bottom bar. */
export function SaveErrorNotice() {
  const message = saveError.use()
  if (!message) return null
  return (
    <div role="status" className="fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 md:bottom-6">
      <div className="flex max-w-md items-start gap-3 rounded-xl bg-ink px-4 py-3 text-[13px] text-white shadow-lg">
        <span className="flex-1">{message}</span>
        <button type="button" aria-label="Dismiss" onClick={() => saveError.set(null)} className="opacity-70 hover:opacity-100">
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
