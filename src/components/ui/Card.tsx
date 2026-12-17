import type { HTMLAttributes } from 'react'

/** White rounded card, the base surface for everything. */
export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-xl bg-white shadow-sm ring-1 ring-line ${className}`} {...rest} />
}

/** Small grey uppercase label, as in Otto's "YOUR TEAM" / "MADE RECENTLY". */
export function SectionLabel({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <div className="mb-2 flex items-center gap-1.5 text-[10px] font-medium tracking-wider text-muted uppercase">
      {children}
      {count !== undefined && <span className="text-muted/60">{count}</span>}
    </div>
  )
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <Card className="p-6 text-[13px] text-muted">{children}</Card>
}
