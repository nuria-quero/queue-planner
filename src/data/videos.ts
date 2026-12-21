// Screens read and change videos only through these hooks and actions.
import { useMemo } from 'react'
import type { Video, VideoStatus } from '../types/content'
import { VIDEO_STATUSES } from '../types/content'
import { supabase } from '../lib/supabase'
import { nowIso } from './store'
import { cancelSaves, loadState, mutate, postsTable, queueSave, videosTable } from './tables'

type Result<T> = { data: T; loading: boolean }
const useLoading = () => loadState.use().state !== 'ready'

export function useVideos(): Result<Video[]> {
  return { data: videosTable.use(), loading: useLoading() }
}

export function useVideo(id: string | undefined): Result<Video | null> {
  const all = videosTable.use()
  const data = useMemo(() => all.find((v) => v.id === id) ?? null, [all, id])
  return { data, loading: useLoading() }
}

export function useVideosForLetter(letterId: string | undefined): Result<Video[]> {
  const all = videosTable.use()
  const data = useMemo(() => all.filter((v) => v.letter_id === letterId), [all, letterId])
  return { data, loading: useLoading() }
}

/** The status after this one, or null once posted. */
/** The next step for the one-click advance button. Ready goes straight to Posted: scheduling needs a date, set on the video's page. */
export function nextVideoStatus(status: VideoStatus): VideoStatus | null {
  if (status === 'ready' || status === 'scheduled') return 'posted'
  return VIDEO_STATUSES[VIDEO_STATUSES.indexOf(status) + 1] ?? null
}

export type VideoEditable = Partial<Omit<Video, 'id' | 'created_at' | 'updated_at'>>

export async function addVideo(topic: string): Promise<Video> {
  const now = nowIso()
  const video: Video = {
    id: crypto.randomUUID(),
    topic: topic.trim(),
    status: 'idea',
    publish_date: null,
    publish_time: null,
    letter_id: null,
    youtube_url: null,
    talking_points: null,
    notes: null,
    created_at: now,
    updated_at: now,
  }
  await mutate(
    () => videosTable.set([...videosTable.get(), video]),
    () => supabase.from('videos').insert({ id: video.id, topic: video.topic, status: video.status }),
    'the new video',
  )
  return video
}

/** For typing: shows at once, saves after a pause. */
export function editVideo(id: string, patch: VideoEditable) {
  queueSave('videos', id, patch)
}

/** For picks: saves at once, undone if it fails. */
export async function setVideoFields(id: string, patch: VideoEditable): Promise<void> {
  await mutate(
    () => videosTable.set(videosTable.get().map((v) => (v.id === id ? { ...v, ...patch } : v))),
    () => supabase.from('videos').update(patch).eq('id', id),
  )
}

export const setVideoStatus = (id: string, status: VideoStatus) => setVideoFields(id, { status })

/** Delete a video. Its shorts stay, unlinked. */
export async function deleteVideo(id: string): Promise<boolean> {
  cancelSaves('videos', id)
  return mutate(
    () => {
      videosTable.set(videosTable.get().filter((v) => v.id !== id))
      postsTable.set(postsTable.get().map((p) => (p.video_id === id ? { ...p, video_id: null } : p)))
    },
    () => supabase.from('videos').delete().eq('id', id),
    'the delete',
  )
}
