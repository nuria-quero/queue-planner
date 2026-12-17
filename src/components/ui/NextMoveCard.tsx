import { Sparkle } from 'lucide-react'
import { Card } from './Card'

type Props = { children: React.ReactNode; action?: React.ReactNode }

/** The single "Next best move" suggestion on Home. */
export function NextMoveCard({ children, action }: Props) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-1.5 text-[12px] font-semibold">
        <Sparkle className="size-3.5" strokeWidth={2} />
        Next best move
      </div>
      <div className="mt-1.5 text-[13px] leading-relaxed text-ink/80">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </Card>
  )
}
