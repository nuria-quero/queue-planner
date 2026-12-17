import { Mail } from 'lucide-react'

/**
 * Marks a letter among posts (Home's Next 7 days, the Posts calendar).
 * Dark ink, so it never reads as a platform or status chip.
 */
export function LetterMark() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-ink px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-white">
      <Mail className="size-3" /> Letter
    </span>
  )
}
