import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { QuickAdd } from '../components/QuickAdd'
import { EmptyState } from '../components/ui/Card'
import { Segmented } from '../components/ui/Segmented'
import { TONE_CLASSES, VIDEO_STATUS_META } from '../components/ui/tones'
import { VideoCard } from '../components/videos/VideoCard'
import { VideosBoard } from '../components/videos/VideosBoard'
import { useLetters } from '../data/letters'
import { usePostCountsByVideo } from '../data/posts'
import { addVideo, nextVideoStatus, setVideoStatus, useVideos } from '../data/videos'
import { VIDEO_STATUSES } from '../types/content'
import { displayTitle } from '../lib/titles'

type View = 'shelf' | 'board'

export default function Videos() {
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'board' ? 'board' : 'shelf'

  // Links like /videos#ready (from Home) scroll to that shelf.
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])
  const { data: videos } = useVideos()
  const { data: letters } = useLetters()
  const { data: shortCounts } = usePostCountsByVideo()
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const letterTitles = useMemo(() => Object.fromEntries(letters.map((l) => [l.id, displayTitle(l.title)])), [letters])

  async function handleAdd(topic: string) {
    const created = await addVideo(topic)
    setJustAdded(created.id)
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Videos" accent="the bank" subtitle="Made when they're ready. No deadlines." />
        <Segmented
          value={view}
          onChange={(v) => setParams(v === 'shelf' ? {} : { view: v }, { replace: true })}
          options={[
            { value: 'shelf', label: 'Shelf' },
            { value: 'board', label: 'Board' },
          ]}
        />
      </div>

      <div className="mb-10">
        <QuickAdd onAdd={handleAdd} label="New video" placeholder="A video you could make someday…" />
      </div>

      {videos.length === 0 && <EmptyState>The bank is empty. Add a video idea above.</EmptyState>}

      {view === 'board' ? (
        <VideosBoard
          videos={[...videos].reverse()}
          letterTitles={letterTitles}
          shortCounts={shortCounts}
          justAdded={justAdded}
        />
      ) : VIDEO_STATUSES.map((status) => {
        // Newest first within each shelf.
        const items = videos.filter((v) => v.status === status).reverse()
        const meta = VIDEO_STATUS_META[status]
        return (
          <section key={status} id={status} className="mb-8 scroll-mt-6">
            <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold">
              <span className={`size-1.5 rounded-full ${TONE_CLASSES[meta.tone].dot}`} />
              {meta.label}
              <span className="font-normal text-muted">{items.length}</span>
            </div>
            {items.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((v) => {
                  const next = nextVideoStatus(v.status)
                  return (
                    <VideoCard
                      key={v.id}
                      video={v}
                      letterTitle={v.letter_id ? (letterTitles[v.letter_id] ?? null) : null}
                      shorts={shortCounts[v.id] ?? 0}
                      isNew={v.id === justAdded}
                      onAdvance={() => next && setVideoStatus(v.id, next)}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-line px-4 py-3 text-[12px] text-muted/70">
                Nothing here
              </div>
            )}
          </section>
        )
      })}
    </>
  )
}
