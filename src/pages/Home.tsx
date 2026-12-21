import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clapperboard, Lightbulb, Send, Sparkle, Sprout } from 'lucide-react'
import { PostRow } from '../components/posts/PostRow'
import { buttonClass } from '../components/ui/buttonClass'
import { Card, SectionLabel } from '../components/ui/Card'
import { LetterStageSelect } from '../components/edit/StatusSelects'
import { displayTitle } from '../lib/titles'
import { StatCard } from '../components/ui/StatCard'
import { useLetters } from '../data/letters'
import { usePosts } from '../data/posts'
import { useTalks } from '../data/talks'
import { useVideos } from '../data/videos'
import { addDays, formatLong, todayIso, weekOf } from '../lib/dates'
import { nextMoves, postToday, shelfCounts, thisWeeksLetter, weekByChannel } from '../lib/home'
import { weekAsText } from '../lib/plan'
import { PostToday } from '../components/home/PostToday'
import { WeekByChannel } from '../components/home/WeekByChannel'
import { useChannels } from '../data/channels'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening'
}

export default function Home() {
  const { data: letters } = useLetters()
  const { data: posts } = usePosts()
  const { data: videos } = useVideos()
  const { data: talks } = useTalks()
  const today = todayIso()

  const letter = useMemo(() => thisWeeksLetter(letters, today), [letters, today])
  const openPosts = useMemo(
    () =>
      letter
        ? posts
            .filter((p) => p.letter_id === letter.id && p.status !== 'posted')
            .sort((a, b) => (a.post_date ?? '9999').localeCompare(b.post_date ?? '9999'))
        : [],
    [posts, letter],
  )
  const due = useMemo(() => postToday(letters, posts, today), [letters, posts, today])
  // The week on show in "The week per channel": this week, or stepped forward and back.
  const [weekOffset, setWeekOffset] = useState(0)
  const weekStart = addDays(weekOf(today).start, weekOffset * 7)
  const channels = useChannels()
  const channelRows = useMemo(() => weekByChannel(letters, posts, weekStart, channels), [letters, posts, weekStart, channels])
  const shelf = useMemo(() => shelfCounts(letters, posts, videos, today), [letters, posts, videos, today])
  const moves = useMemo(() => nextMoves(letters, posts, videos, today), [letters, posts, videos, today])

  // "Something else" steps through the valid moves and wraps around.
  // When the moves themselves change (something got done), start again from the top.
  const signature = moves.map((m) => m.key).join('|')
  const [cycle, setCycle] = useState({ signature, index: 0 })
  const index = cycle.signature === signature ? cycle.index : 0
  const move = moves[index % moves.length]
  const somethingElse = () => setCycle({ signature, index: index + 1 })

  return (
    <>
      <header className="mt-6 mb-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">{greeting()}, Nuria.</h1>
        <p className="mt-1 text-4xl font-semibold tracking-tight text-muted/70">What goes out today?</p>
      </header>

      {/* 1. Post today */}
      <PostToday today={due.today} earlier={due.earlier} doneToday={due.doneToday} />

      {/* 2. This week's letter */}
      <section className="mb-10">
        <SectionLabel>This week's letter</SectionLabel>
        {letter ? (
          <Card className="overflow-hidden">
            {/* Stage picker sits above the link, so changing it doesn't open the letter */}
            <div className="flex items-center gap-2 px-5 pt-5">
              <LetterStageSelect id={letter.id} value={letter.stage} />
              {letter.publish_date && (
                <span className="flex items-center gap-1 text-[12px] text-muted">
                  <CalendarDays className="size-3" /> {formatLong(letter.publish_date)}
                </span>
              )}
            </div>
            <Link to={`/letters/${letter.id}`} className="group block px-5 pt-2 pb-5 transition-colors hover:bg-stone-50">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-[20px] leading-snug font-semibold tracking-tight">{displayTitle(letter.title)}</h2>
                <ArrowRight className="mt-1.5 size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
              <p className="mt-1.5 text-[13px] text-muted">
                {letter.first_win ? `First win: ${letter.first_win}` : 'No first win yet'}
              </p>
            </Link>
            <div className="border-t border-line">
              <div className="px-5 pt-3 pb-1 text-[10px] font-medium tracking-wider text-muted uppercase">
                Still to post from it <span className="text-muted/60">{openPosts.length}</span>
              </div>
              {openPosts.length > 0 ? (
                <div className="divide-y divide-line">
                  {openPosts.map((p) => (
                    <PostRow key={p.id} post={p} />
                  ))}
                </div>
              ) : (
                <p className="px-5 pt-1 pb-4 text-[13px] text-muted/70">Nothing waiting. All posted, or none planned yet.</p>
              )}
            </div>
          </Card>
        ) : (
          <Card className="p-6 text-center">
            <Sprout className="mx-auto mb-2 size-5 text-muted" strokeWidth={1.75} />
            <p className="text-[13px] text-ink/80">No letter lined up for this week.</p>
            <Link to="/ideas" className="mt-1 inline-block text-[13px] text-muted underline underline-offset-2 hover:text-ink">
              Pick one from your ideas
            </Link>
          </Card>
        )}
      </section>

      {/* 3. The week per channel */}
      <WeekByChannel
        rows={channelRows}
        start={weekStart}
        today={today}
        onShift={(n) => setWeekOffset((o) => o + n)}
        onThisWeek={() => setWeekOffset(0)}
        weekText={() => weekAsText(letters, posts, videos, talks, weekStart, today)}
      />

      {/* 4. On the shelf */}
      <section className="mb-10">
        <SectionLabel>On the shelf</SectionLabel>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Clapperboard} value={shelf.videosReady} label={shelf.videosReady === 1 ? 'video ready' : 'videos ready'} to="/videos#ready" />
          <StatCard icon={Send} value={shelf.postsReady} label={shelf.postsReady === 1 ? 'post ready' : 'posts ready'} to="/posts?status=ready" />
          <StatCard icon={Lightbulb} value={shelf.ideasWaiting} label={shelf.ideasWaiting === 1 ? 'idea waiting' : 'ideas waiting'} to="/ideas" />
          <StatCard icon={Sparkle} value={shelf.postedLast30} label="posted in the last 30 days" to="/posts?status=posted" />
        </div>
      </section>

      {/* 5. Next best move */}
      <section>
        <SectionLabel>Next best move</SectionLabel>
        <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[15px] font-semibold">
              <Sparkle className="size-4 shrink-0" strokeWidth={2} />
              {move.headline}
            </div>
            {move.detail && <p className="mt-1 text-[13px] text-ink/70">{move.detail}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {moves.length > 1 && (
              <button
                type="button"
                onClick={somethingElse}
                className="text-[12px] text-muted underline underline-offset-2 hover:text-ink"
              >
                Something else
              </button>
            )}
            <Link to={move.to} className={buttonClass('primary', 'sm')}>
              {move.action} <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </Card>
      </section>
    </>
  )
}
