import { useNavigate } from 'react-router-dom'
import type { Letter } from '../../types/content'
import { FORMAT_LABELS } from '../../types/content'
import { formatShort } from '../../lib/dates'
import { Card } from '../ui/Card'
import { PillarChip } from '../ui/Chip'
import { LetterStageSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'

type Props = { letters: Letter[]; postCounts: Record<string, number> }

const th = 'px-3 py-2 text-left text-[10px] font-medium tracking-wider text-muted uppercase'

export function LettersTable({ letters, postCounts }: Props) {
  const navigate = useNavigate()
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-[13px]">
        <thead className="border-b border-line">
          <tr>
            <th className={`${th} w-12 pl-4`}>#</th>
            <th className={th}>Title</th>
            <th className={th}>Stage</th>
            <th className={th}>Pillar</th>
            <th className={th}>Format</th>
            <th className={th}>Publish</th>
            <th className={`${th} pr-4 text-right`}>Posts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {letters.map((l) => (
            <tr
              key={l.id}
              onClick={() => navigate(`/letters/${l.id}`)}
              className="cursor-pointer transition-colors hover:bg-stone-50"
            >
              <td className="px-3 py-2.5 pl-4 text-muted tabular-nums">{l.idea_no ?? ''}</td>
              <td className={`px-3 py-2.5 font-medium ${l.title.trim() ? '' : 'text-muted'}`}>{displayTitle(l.title)}</td>
              <td className="px-3 py-2.5"><LetterStageSelect id={l.id} value={l.stage} /></td>
              <td className="px-3 py-2.5">{l.pillar && <PillarChip pillar={l.pillar} />}</td>
              <td className="px-3 py-2.5 text-ink/70">{l.format ? FORMAT_LABELS[l.format] : ''}</td>
              <td className="px-3 py-2.5 whitespace-nowrap text-ink/70">{formatShort(l.publish_date)}</td>
              <td className="px-3 py-2.5 pr-4 text-right text-ink/70 tabular-nums">{postCounts[l.id] ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
