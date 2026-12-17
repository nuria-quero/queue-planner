import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { IdeaCard } from '../components/ideas/IdeaCard'
import { QuickAdd } from '../components/QuickAdd'
import { EmptyState, SectionLabel } from '../components/ui/Card'
import { addIdea, setLetterStage, useLetters } from '../data/letters'
import type { Letter } from '../types/content'

const byNewest = (a: Letter, b: Letter) => (b.idea_no ?? 0) - (a.idea_no ?? 0)
// Next up: dated ones first (soonest first), then undated by number.
const byDateThenNo = (a: Letter, b: Letter) =>
  (a.publish_date ?? '9999').localeCompare(b.publish_date ?? '9999') || (a.idea_no ?? 0) - (b.idea_no ?? 0)

export default function Ideas() {
  const { data: letters } = useLetters()
  const inputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const [justAdded, setJustAdded] = useState<string | null>(null)

  // "+ New idea" in the sidebar navigates here with a fresh state key: focus the box each time.
  const focusKey = (location.state as { quickAdd?: number } | null)?.quickAdd
  useEffect(() => {
    if (focusKey) inputRef.current?.focus()
  }, [focusKey])

  const nextUp = useMemo(() => letters.filter((l) => l.stage === 'next_up').sort(byDateThenNo), [letters])
  const ideas = useMemo(() => letters.filter((l) => l.stage === 'idea').sort(byNewest), [letters])

  async function handleAdd(title: string) {
    const created = await addIdea(title)
    setJustAdded(created.id)
  }

  return (
    <>
      <PageHeader title="Ideas" accent="for later" subtitle="Raw ideas and what's next up." />

      <div className="mb-10">
        <QuickAdd ref={inputRef} onAdd={handleAdd} label="New idea" placeholder="Say it messy. A raw idea for a letter…" />
      </div>

      <section className="mb-10">
        <SectionLabel count={nextUp.length}>Next up</SectionLabel>
        {nextUp.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nextUp.map((l) => (
              <IdeaCard key={l.id} letter={l} />
            ))}
          </div>
        ) : (
          <EmptyState>Nothing next up. Move an idea up when it's ready.</EmptyState>
        )}
      </section>

      <section>
        <SectionLabel count={ideas.length}>Ideas</SectionLabel>
        {ideas.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ideas.map((l) => (
              <IdeaCard
                key={l.id}
                letter={l}
                isNew={l.id === justAdded}
                onPromote={() => setLetterStage(l.id, 'next_up')}
              />
            ))}
          </div>
        ) : (
          <EmptyState>No raw ideas. Type one above.</EmptyState>
        )}
      </section>
    </>
  )
}
