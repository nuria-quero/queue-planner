import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { buttonClass, type Size, type Variant } from './buttonClass'

type Props = {
  /** The text, or a function that builds it when clicked. */
  text: string | (() => string)
  label: string
  variant?: Variant
  size?: Size
  className?: string
}

/** Copies text to the clipboard and says so for a moment. Clicks don't reach the row it sits in. */
export function CopyButton({ text, label, variant = 'secondary', size = 'sm', className = '' }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy(e: React.MouseEvent) {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(typeof text === 'function' ? text() : text)
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 1600)
  }

  return (
    <button type="button" onClick={copy} className={`${buttonClass(variant, size)} shrink-0 ${className}`}>
      {state === 'copied' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? "Couldn't copy" : label}
    </button>
  )
}
