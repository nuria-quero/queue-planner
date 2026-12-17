import { ChevronDown } from 'lucide-react'
import { TONE_CLASSES, type Tone } from '../ui/tones'

type Option<T extends string> = { value: T; label: string; tone: Tone }

type Props<T extends string> = {
  label: string
  value: T | null
  options: readonly Option<T>[]
  onChange: (value: T | null) => void
  /** Filled + dot for progress (stage/status), outlined for categories (pillar/platform). */
  variant?: 'filled' | 'outline'
  /** Allow "none" (shown as a grey dash). */
  nullable?: boolean
}

/**
 * A chip you can change in place. A native select underneath, so it works with the keyboard
 * and the phone's own picker. Clicks don't reach the card or row it sits in.
 */
export function ChipSelect<T extends string>({ label, value, options, onChange, variant = 'filled', nullable = false }: Props<T>) {
  const current = options.find((o) => o.value === value)
  const tone = current ? TONE_CLASSES[current.tone] : null
  const look = !tone
    ? 'text-muted ring-line'
    : variant === 'filled'
      ? tone.filled
      : tone.outline
  const showDot = variant === 'filled' && tone

  return (
    <span
      className={`relative inline-flex items-center rounded-md ring-1 ring-inset ${look}`}
      onClick={(e) => e.stopPropagation()}
    >
      {showDot && <span className={`pointer-events-none absolute left-1.5 size-1.5 rounded-full ${tone.dot}`} />}
      <select
        aria-label={label}
        value={value ?? ''}
        onChange={(e) => onChange((e.target.value || null) as T | null)}
        className={`cursor-pointer appearance-none bg-transparent py-0.5 pr-5 text-[11px] leading-4 font-medium focus:outline-none ${
          showDot ? 'pl-4.5' : 'pl-1.5'
        }`}
      >
        {(nullable || value === null) && <option value="">–</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1 size-3 opacity-60" />
    </span>
  )
}
