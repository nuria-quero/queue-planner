import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { LettersBoard } from '../components/letters/LettersBoard'
import { LettersTable } from '../components/letters/LettersTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Card'
import { FilterPills } from '../components/ui/FilterPills'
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

  // Starts on letters that are moving or out. Raw ideas (most of the list) are one click away, and on Ideas.
  const show = params.get('show') === 'all' ? 'all' : 'active'
  const ideaCount = useMemo(() => letters.filter((l) => l.stage === 'idea').length, [letters])
  // Newest idea first.
  const sorted = useMemo(
    () => letters.filter((l) => show === 'all' || l.stage !== 'idea').sort((a, b) => (b.idea_no ?? 0) - (a.idea_no ?? 0)),
    [letters, show],
  )
  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Letters" accent="every week" subtitle="Every weekly letter, from idea to published." />
        <div className="flex items-center gap-2">
          <Segmented
            value={view}
            onChange={(v) => setParam('view', v === 'table' ? null : v)}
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

      <div className="mb-4">
        <FilterPills
          label="Show"
          allLabel="Active"
          value={show === 'all' ? 'everything' : 'all'}
          onChange={(v) => setParam('show', v === 'everything' ? 'all' : null)}
          options={[{ value: 'everything', label: `With raw ideas ${ideaCount}` }]}
        />
      </div>

      {sorted.length === 0 ? (
        <EmptyState>{show === 'all' ? 'No letters yet.' : 'No letters in progress yet. Move an idea to next up.'}</EmptyState>
      ) : view === 'table' ? (
        <LettersTable letters={sorted} postCounts={postCounts} />
      ) : (
        <LettersBoard letters={sorted} postCounts={postCounts} />
      )}
    </>
  )
}
