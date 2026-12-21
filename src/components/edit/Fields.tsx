// Inline editors for property panels. Each looks like plain text until hovered or focused.
import { useEffect, useLayoutEffect, useRef } from 'react'
import { ChevronDown, ExternalLink, X } from 'lucide-react'
import { flushSaves } from '../../data/tables'

const quiet =
  'w-full rounded-md bg-transparent px-1.5 py-1 text-[13px] text-ink ring-1 ring-transparent transition placeholder:text-muted/60 hover:ring-line focus:bg-white focus:ring-ink/20 focus:outline-none'

/** Plain select (format, main job, angle…). Empty option = none. */
export function TextSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  nullable = true,
  align = 'right',
}: {
  label: string
  value: T | null
  options: readonly { value: T; label: string }[]
  onChange: (v: T | null) => void
  nullable?: boolean
  align?: 'left' | 'right'
}) {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={label}
        value={value ?? ''}
        onChange={(e) => onChange((e.target.value || null) as T | null)}
        className={`${quiet} cursor-pointer appearance-none pr-5 ${align === 'right' ? 'text-right' : ''} ${value ? '' : 'text-muted/60'}`}
      >
        {nullable && <option value="">–</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 opacity-50" />
    </span>
  )
}

/** One-line text that saves as you type (through the onType callback). */
export function InlineText({
  label,
  value,
  onType,
  placeholder = '–',
  align = 'left',
  type = 'text',
}: {
  label: string
  value: string | null
  onType: (v: string) => void
  placeholder?: string
  align?: 'left' | 'right'
  type?: 'text' | 'url'
}) {
  return (
    <input
      aria-label={label}
      type={type}
      value={value ?? ''}
      placeholder={placeholder}
      onChange={(e) => onType(e.target.value)}
      onBlur={flushSaves}
      className={`${quiet} ${align === 'right' ? 'text-right' : ''}`}
    />
  )
}

/** A URL you can edit, with a small "open" link when there is one. */
export function LinkField({ label, value, onType }: { label: string; value: string | null; onType: (v: string) => void }) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <InlineText label={label} value={value} onType={onType} placeholder="Paste a link" type="url" />
      {value && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${label}`}
          className="grid size-6 shrink-0 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
        >
          <ExternalLink className="size-3.5" />
        </a>
      )}
    </div>
  )
}

/** Whole number (idea #). Saves as you type. */
export function NumberField({ label, value, onType }: { label: string; value: number | null; onType: (v: number | null) => void }) {
  return (
    <input
      aria-label={label}
      type="number"
      inputMode="numeric"
      value={value ?? ''}
      placeholder="–"
      onChange={(e) => onType(e.target.value === '' ? null : Math.trunc(Number(e.target.value)))}
      onBlur={flushSaves}
      className={`${quiet} w-20 text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`}
    />
  )
}

/** The browser's own date picker, plus a clear button. Saves on pick. */
export function DateField({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <input
        aria-label={label}
        type="date"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className={`${quiet} w-auto cursor-pointer text-right ${value ? '' : 'text-muted/60'}`}
      />
      {value && (
        <button
          type="button"
          aria-label={`Clear ${label}`}
          onClick={() => onChange(null)}
          className="grid size-5 place-items-center rounded text-muted hover:bg-canvas hover:text-ink"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}

/** The browser's own time picker ('HH:MM'), plus a clear button. Saves on pick. */
export function TimeField({
  label,
  value,
  onChange,
  clearable = true,
}: {
  label: string
  value: string | null
  onChange: (v: string | null) => void
  /** false where a time is required (a channel's default slot): no clear button. */
  clearable?: boolean
}) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <input
        aria-label={label}
        type="time"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value ? e.target.value.slice(0, 5) : null)}
        className={`${quiet} w-auto cursor-pointer text-right tabular-nums ${value ? '' : 'text-muted/60'}`}
      />
      {value && clearable && (
        <button
          type="button"
          aria-label={`Clear ${label}`}
          onClick={() => onChange(null)}
          className="grid size-5 place-items-center rounded text-muted hover:bg-canvas hover:text-ink"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}

/** Grows with its content. */
function useAutosize(ref: React.RefObject<HTMLTextAreaElement | null>, value: string) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [ref, value])
}

/** Multi-line text box that grows and saves as you type (markdown sections, drafts, first win, hook). */
export function AutoTextarea({
  label,
  value,
  onType,
  placeholder,
  className = '',
}: {
  label: string
  value: string | null
  onType: (v: string) => void
  placeholder?: string
  className?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useAutosize(ref, value ?? '')
  return (
    <textarea
      ref={ref}
      aria-label={label}
      rows={1}
      value={value ?? ''}
      placeholder={placeholder}
      onChange={(e) => onType(e.target.value)}
      onBlur={flushSaves}
      className={`${quiet} resize-none overflow-hidden leading-relaxed ${className}`}
    />
  )
}

/** The big page title, editable. Enter leaves the field instead of adding a line. */
export function TitleField({
  label,
  value,
  onType,
  autoFocus = false,
}: {
  label: string
  value: string
  onType: (v: string) => void
  autoFocus?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useAutosize(ref, value)
  useEffect(() => {
    if (autoFocus) ref.current?.focus()
  }, [autoFocus])
  return (
    <textarea
      ref={ref}
      aria-label={label}
      rows={1}
      value={value}
      placeholder="Untitled"
      onChange={(e) => onType(e.target.value.replace(/\n/g, ' '))}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      onBlur={flushSaves}
      className="-mx-1.5 w-[calc(100%+0.75rem)] resize-none overflow-hidden rounded-lg bg-transparent px-1.5 py-0.5 text-[28px] leading-tight font-semibold tracking-tight ring-1 ring-transparent transition placeholder:text-muted/50 hover:ring-line focus:bg-white focus:ring-ink/20 focus:outline-none"
    />
  )
}
