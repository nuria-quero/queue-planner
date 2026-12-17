import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base =
  'w-full rounded-lg bg-white px-3 text-[13px] text-ink shadow-sm ring-1 ring-line placeholder:text-muted/70 focus:ring-2 focus:ring-ink/20 focus:outline-none'

export function Input({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${base} h-9 ${className}`} {...rest} />
}

export function Textarea({ className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${base} min-h-24 py-2 leading-relaxed ${className}`} {...rest} />
}

/** Label + value row for the properties panel on a letter or video page. */
export function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-[13px]">
      <span className="text-muted">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  )
}
