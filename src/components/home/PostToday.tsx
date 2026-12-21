import { Link, useNavigate } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import type { Letter, Post } from '../../types/content'
import { AUDIENCE_LABELS } from '../../types/content'
import { formatShort } from '../../lib/dates'
import type { DayItem } from '../../lib/home'
import { displayTitle } from '../../lib/titles'
import { LETTER_SLOT } from '../../data/channels'
import { LetterStageSelect, PostStatusSelect } from '../edit/StatusSelects'
import { LetterMark } from '../letters/LetterMark'
import { Card, SectionLabel } from '../ui/Card'
import { PlatformChip } from '../ui/Chip'
import { CopyButton } from '../ui/CopyButton'

const Time = ({ children }: { children: React.ReactNode }) => (
  <span className="w-12 shrink-0 text-[12px] font-medium text-ink/80 tabular-nums">{children}</span>
)

/** A post due today: when, where, what, why, and the copy one click away. */
function PostLine({ post, showDate }: { post: Post; showDate: boolean }) {
  const navigate = useNavigate()
  const why = [post.audience ? `For ${AUDIENCE_LABELS[post.audience].toLowerCase()}` : null, post.goal].filter(Boolean).join(': ')
  return (
    <div
      onClick={() => navigate(`/posts/${post.id}`)}
      className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-[13px] transition-colors hover:bg-stone-50 sm:flex-nowrap"
    >
      <Time>{showDate ? formatShort(post.post_date).split(' ').slice(1).join(' ') : (post.post_time ?? '–')}</Time>
      <PlatformChip platform={post.platform} />
      <div className="min-w-0 flex-1 basis-40">
        <Link to={`/posts/${post.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium hover:underline">
          {displayTitle(post.title)}
        </Link>
        {why && <div className="truncate text-[12px] text-muted">{why}</div>}
      </div>
      {post.asset_link && (
        <a
          href={post.asset_link}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex shrink-0 items-center gap-1 text-[12px] text-muted hover:text-ink"
        >
          <ExternalLink className="size-3" /> Asset
        </a>
      )}
      {post.draft ? <CopyButton text={post.draft} label="Copy text" /> : <span className="shrink-0 text-[12px] text-muted/70">No copy yet</span>}
      <PostStatusSelect id={post.id} value={post.status} />
    </div>
  )
}

function LetterLine({ letter, showDate }: { letter: Letter; showDate: boolean }) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/letters/${letter.id}`)}
      className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-[13px] transition-colors hover:bg-stone-50 sm:flex-nowrap"
    >
      <Time>{showDate ? formatShort(letter.publish_date).split(' ').slice(1).join(' ') : LETTER_SLOT.time}</Time>
      <LetterMark />
      <div className="min-w-0 flex-1 basis-40">
        <Link to={`/letters/${letter.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium hover:underline">
          {displayTitle(letter.title)}
        </Link>
      </div>
      <LetterStageSelect id={letter.id} value={letter.stage} />
    </div>
  )
}

const Lines = ({ items, showDate }: { items: DayItem[]; showDate: boolean }) => (
  <div className="divide-y divide-line">
    {items.map((i) =>
      i.kind === 'letter' ? (
        <LetterLine key={i.letter.id} letter={i.letter} showDate={showDate} />
      ) : (
        <PostLine key={i.post.id} post={i.post} showDate={showDate} />
      ),
    )}
  </div>
)

type Props = { today: DayItem[]; earlier: DayItem[]; doneToday: number }

export function PostToday({ today, earlier, doneToday }: Props) {
  return (
    <section className="mb-10">
      <SectionLabel count={today.length}>Post today</SectionLabel>
      <Card className="divide-y divide-line overflow-hidden">
        {today.length > 0 ? (
          <Lines items={today} showDate={false} />
        ) : (
          <p className="px-4 py-4 text-[13px] text-muted/80">
            {doneToday > 0 ? `All ${doneToday} posted for today.` : 'Nothing to post today.'}
          </p>
        )}
        {earlier.length > 0 && (
          // Neutral, not alarming: these just haven't been marked as out yet.
          <div className="bg-stone-50/70">
            <div className="px-4 pt-3 pb-1 text-[11px] font-medium text-muted">
              Earlier, not posted <span className="text-muted/60">{earlier.length}</span>
            </div>
            {/* The five most recent; the rest are in Posts, so an old backlog never buries today. */}
            <Lines items={earlier.slice(-5).reverse()} showDate />
            {earlier.length > 5 && (
              <Link to="/posts" className="block px-4 py-2.5 text-[12px] text-muted underline underline-offset-2 hover:text-ink">
                See all {earlier.length} in Posts
              </Link>
            )}
          </div>
        )}
      </Card>
    </section>
  )
}
