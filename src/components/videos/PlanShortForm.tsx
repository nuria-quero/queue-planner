import { useState } from 'react'
import { planShort } from '../../data/posts'
import { SHORT_PLATFORMS, type ShortPlatform } from '../../types/content'
import { Button } from '../ui/Button'
import { Input } from '../ui/Field'
import { Segmented } from '../ui/Segmented'
import { PLATFORM_META } from '../ui/tones'

type Props = { videoId: string; onDone: () => void }

/** Inline form: pick TikTok or IG reel, write the hook, Enter to add. */
export function PlanShortForm({ videoId, onDone }: Props) {
  const [platform, setPlatform] = useState<ShortPlatform>('tiktok')
  const [hook, setHook] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!hook.trim()) return
    await planShort(videoId, platform, hook)
    setHook('')
    onDone()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <Segmented
        value={platform}
        onChange={setPlatform}
        options={SHORT_PLATFORMS.map((p) => ({ value: p, label: PLATFORM_META[p].label }))}
      />
      <Input
        autoFocus
        value={hook}
        onChange={(e) => setHook(e.target.value)}
        placeholder="The hook line…"
        aria-label="Hook"
        className="flex-1"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!hook.trim()}>Add</Button>
        <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  )
}
