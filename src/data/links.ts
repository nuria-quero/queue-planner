// Resolves what a post is linked to (letter or video) for display.
import { useCallback, useMemo } from 'react'
import type { LinkTarget } from '../components/posts/PostRow'
import type { Post } from '../types/content'
import { lettersTable, videosTable } from './tables'
import { displayTitle } from '../lib/titles'

export function usePostLinks(): (post: Post) => LinkTarget {
  const letters = lettersTable.use()
  const videos = videosTable.use()
  const letterTitles = useMemo(() => new Map(letters.map((l) => [l.id, displayTitle(l.title)])), [letters])
  const videoTopics = useMemo(() => new Map(videos.map((v) => [v.id, displayTitle(v.topic)])), [videos])

  return useCallback(
    (post: Post) => {
      if (post.letter_id && letterTitles.has(post.letter_id))
        return { kind: 'letter', to: `/letters/${post.letter_id}`, label: letterTitles.get(post.letter_id)! }
      if (post.video_id && videoTopics.has(post.video_id))
        return { kind: 'video', to: `/videos/${post.video_id}`, label: videoTopics.get(post.video_id)! }
      return null
    },
    [letterTitles, videoTopics],
  )
}
