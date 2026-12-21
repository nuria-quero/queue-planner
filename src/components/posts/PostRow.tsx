import { Link, useNavigate } from 'react-router-dom'
import { Clapperboard, Mail } from 'lucide-react'
import { POST_KIND_LABELS, type Post } from '../../types/content'
import { formatShort } from '../../lib/dates'
import { PlatformChip } from '../ui/Chip'
import { PostStatusSelect } from '../edit/StatusSelects'
import { displayTitle } from '../../lib/titles'

/** What a post links to, resolved by the parent. undefined = don't show the column. */
export type LinkTarget = { kind: 'letter' | 'video'; to: string; label: string } | null

type Props = { post: Post; linked?: LinkTarget; isNew?: boolean; showDate?: boolean }

export function PostRow({ post, linked, isNew = false, showDate = true }: Props) {
  const navigate = useNavigate()
  const sub = post.hook && post.hook !== post.title ? post.hook : null
  const Icon = linked?.kind === 'video' ? Clapperboard : Mail

  return (
    <div
      onClick={() => navigate(`/posts/${post.id}`)}
      className={`flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-stone-50 sm:flex-nowrap ${
        isNew ? 'bg-stone-50 ring-2 ring-ink/20 ring-inset' : ''
      }`}
    >
      <PlatformChip platform={post.platform} />
      <div className="min-w-0 flex-1 basis-40">
        <Link to={`/posts/${post.id}`} onClick={(e) => e.stopPropagation()} className="block truncate hover:underline">
          {displayTitle(post.title)}
        </Link>
        {sub && <div className="truncate text-[12px] text-muted">{sub}</div>}
      </div>
      {linked !== undefined && (
        <div className="w-full min-w-0 text-[12px] sm:w-44 sm:shrink-0">
          {linked ? (
            <Link
              to={linked.to}
              onClick={(e) => e.stopPropagation()}
              className="flex min-w-0 items-center gap-1.5 text-ink/70 hover:text-ink hover:underline"
            >
              <Icon className="size-3 shrink-0" />
              <span className="truncate">{linked.label}</span>
            </Link>
          ) : (
            <span className="text-muted/60">{post.kind ? POST_KIND_LABELS[post.kind] : 'Not linked'}</span>
          )}
        </div>
      )}
      {showDate && (
        <span className="shrink-0 text-[12px] whitespace-nowrap text-muted sm:w-36 sm:text-right">
          {post.post_date ? formatShort(post.post_date) : 'No date'}
          {post.post_date && post.post_time && <span className="tabular-nums"> · {post.post_time}</span>}
        </span>
      )}
      <PostStatusSelect id={post.id} value={post.status} />
    </div>
  )
}
