import { forwardRef, useState } from 'react'
import { CornerDownLeft } from 'lucide-react'

type Props = {
  onAdd: (text: string) => Promise<unknown> | void
  placeholder: string
  label: string
  /** Optional control shown before the submit button (e.g. a platform picker). */
  extra?: React.ReactNode
}

/** One line, Enter to add. Otto-style big white input box. */
export const QuickAdd = forwardRef<HTMLInputElement, Props>(function QuickAdd({ onAdd, placeholder, label, extra }, ref) {
  const [value, setValue] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const text = value.trim()
    if (!text) return
    setValue('')
    await onAdd(text)
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-line focus-within:ring-2 focus-within:ring-ink/15">
      <div className="flex items-center gap-2">
        <input
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[14px] placeholder:text-muted/70 focus:outline-none"
        />
        {extra}
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={`Add: ${label}`}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white transition disabled:opacity-25"
        >
          <CornerDownLeft className="size-4" />
        </button>
      </div>
    </form>
  )
})
