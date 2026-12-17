export type Variant = 'primary' | 'secondary' | 'ghost'
export type Size = 'sm' | 'md'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:opacity-90',
  secondary: 'bg-white text-ink ring-1 ring-line shadow-sm hover:bg-stone-50',
  ghost: 'text-ink/70 hover:bg-white/70 hover:text-ink',
}
const SIZES: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-[12px] gap-1.5',
  md: 'h-9 px-3.5 text-[13px] gap-2',
}

/** Button styling, also for links that should look like buttons. */
export function buttonClass(variant: Variant = 'primary', size: Size = 'md') {
  return `inline-flex items-center justify-center rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]}`
}
