import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { LettersBoard } from '../components/letters/LettersBoard'
import { LettersTable } from '../components/letters/LettersTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Card'
import { Segmented } from '../components/ui/Segmented'
import { createLetter, useLetters } from '../data/letters'
import { usePostCountsByLetter } from '../data/posts'

type View = 'table' | 'board'

export default function Letters() {
  // View lives in the URL (?view=board) so it survives going into a letter and back.
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'board' ? 'board' : 'table'

  const navigate = useNavigate()
  const { data: letters } = useLetters()

  async function newLetter() {
    const letter = await createLetter()
    if (letter) navigate(`/letters/${letter.id}`, { state: { focusTitle: true } })
  }
  const { data: postCounts } = usePostCountsByLetter()

  // Newest idea first.
  const sorted = useMemo(() => [...letters].sort((a, b) => (b.idea_no ?? 0) - (a.idea_no ?? 0)), [letters])

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Letters" accent="every week" subtitle="Every weekly letter, from idea to published." />
        <div className="flex items-center gap-2">
          <Segmented
            value={view}
            onChange={(v) => setParams(v === 'table' ? {} : { view: v }, { replace: true })}
            options={[
              { value: 'table', label: 'Table' },
              { value: 'board', label: 'Board' },
            ]}
          />
          <Button onClick={newLetter}>
            <Plus className="size-4" /> New letter
          </Button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState>No letters yet.</EmptyState>
      ) : view === 'table' ? (
        <LettersTable letters={sorted} postCounts={postCounts} />
      ) : (
        <LettersBoard letters={sorted} postCounts={postCounts} />
      )}
    </>
  )
}
