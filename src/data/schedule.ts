// Scheduled items go out on their own: once their date and time have passed, posts and videos turn to
// Posted and letters to Published. Runs while the app is open (on load, every minute, and when the tab
// comes back into view), so nothing needs touching by hand.
import { supabase } from '../lib/supabase'
import { isDue } from '../lib/schedule'
import { lettersTable, mutate, postsTable, videosTable } from './tables'

let running = false

export async function publishDue(now = new Date()): Promise<void> {
  if (running) return
  const posts = postsTable.get().filter((p) => p.status === 'scheduled' && isDue(p.post_date, p.post_time, now)).map((p) => p.id)
  const letters = lettersTable.get().filter((l) => l.stage === 'scheduled' && isDue(l.publish_date, l.publish_time, now)).map((l) => l.id)
  const videos = videosTable.get().filter((v) => v.status === 'scheduled' && isDue(v.publish_date, v.publish_time, now)).map((v) => v.id)
  if (!posts.length && !letters.length && !videos.length) return

  running = true
  try {
  const has = (ids: string[]) => (row: { id: string }) => ids.includes(row.id)
  await mutate(
    () => {
      postsTable.set(postsTable.get().map((p) => (has(posts)(p) ? { ...p, status: 'posted' } : p)))
      lettersTable.set(lettersTable.get().map((l) => (has(letters)(l) ? { ...l, stage: 'published' } : l)))
      videosTable.set(videosTable.get().map((v) => (has(videos)(v) ? { ...v, status: 'posted' } : v)))
    },
    async () => {
      // Only rows still scheduled in the database, in case they were changed somewhere else meanwhile.
      if (posts.length) {
        const { error } = await supabase.from('posts').update({ status: 'posted' }).in('id', posts).eq('status', 'scheduled')
        if (error) return { error }
      }
      if (letters.length) {
        const { error } = await supabase.from('letters').update({ stage: 'published' }).in('id', letters).eq('stage', 'scheduled')
        if (error) return { error }
      }
      if (videos.length) {
        const { error } = await supabase.from('videos').update({ status: 'posted' }).in('id', videos).eq('status', 'scheduled')
        if (error) return { error }
      }
      return { error: null }
    },
    'scheduled items going out',
  )
  } finally {
    running = false
  }
}

/** Start checking. Returns a function that stops it. */
export function startAutoPublish(): () => void {
  void publishDue()
  const timer = setInterval(() => void publishDue(), 60_000)
  const onVisible = () => {
    if (document.visibilityState === 'visible') void publishDue()
  }
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
