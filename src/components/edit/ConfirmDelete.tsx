import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '../ui/Button'

type Props = {
  /** e.g. "letter" */
  noun: string
  title: string
  /** What happens to linked things, in plain words. */
  consequence?: string
  onConfirm: () => Promise<boolean>
}

/** A quiet "Delete" button that opens a confirmation dialog. */
export function DeleteButton({ noun, title, consequence, onConfirm }: Props) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  async function confirm() {
    setBusy(true)
    const ok = await onConfirm()
    setBusy(false)
    if (!ok) setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] text-muted hover:bg-canvas hover:text-ink"
      >
        <Trash2 className="size-3.5" /> Delete {noun}
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 text-ink shadow-xl ring-1 ring-line backdrop:bg-ink/20"
      >
        <div className="p-5">
          <h2 className="text-[15px] font-semibold">Delete this {noun}?</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink/80">
            <span className="font-medium text-ink">{title}</span> will be deleted. This can't be undone.
          </p>
          {consequence && <p className="mt-2 text-[13px] leading-relaxed text-ink/80">{consequence}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)} autoFocus>
              Cancel
            </Button>
            <Button size="sm" onClick={confirm} disabled={busy}>
              {busy ? 'Deleting…' : `Delete ${noun}`}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  )
}
