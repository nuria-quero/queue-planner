import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'

type Props = { value: number | string; label: string; icon?: LucideIcon; to?: string }

/** A gentle count, as in Otto's "4 ideas to script". Used for "On the shelf". Never says overdue. */
export function StatCard({ value, label, icon: Icon, to }: Props) {
  const body = (
    <Card className={`h-full p-4 ${to ? 'transition hover:-translate-y-0.5 hover:shadow-md' : ''}`}>
      {Icon && <Icon className="mb-3 size-4 text-ink/60" strokeWidth={1.75} />}
      <div className="text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
      <div className="mt-0.5 text-[12px] text-muted">{label}</div>
    </Card>
  )
  return to ? (
    <Link to={to} className="block">
      {body}
    </Link>
  ) : (
    body
  )
}
