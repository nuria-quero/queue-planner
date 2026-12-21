import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { signOut } from '../../auth/session'
import { startAutoPublish } from '../../data/schedule'
import { loadAll, loadState } from '../../data/tables'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import BottomBar from './BottomBar'
import { SaveErrorNotice } from './Notices'
import { SaveIndicator } from '../edit/SaveIndicator'
import Sidebar from './Sidebar'

function Content() {
  const { state, error } = loadState.use()
  // Once everything is loaded, scheduled items whose time has passed go out on their own.
  useEffect(() => (state === 'ready' ? startAutoPublish() : undefined), [state])
  if (state === 'ready') return <Outlet />
  if (state === 'error') {
    return (
      <Card className="p-6 text-[13px]">
        <p className="font-medium">Couldn't load your content.</p>
        <p className="mt-1 text-muted">{error}</p>
        <Button size="sm" variant="secondary" className="mt-4" onClick={() => void loadAll()}>
          Try again
        </Button>
      </Card>
    )
  }
  return <p className="pt-10 text-center text-[13px] text-muted">Loading…</p>
}

const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export default function AppLayout() {
  return (
    <div className="flex min-h-full">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pt-5 pb-28 md:px-8 md:pb-10">
        <div className="mb-6 flex items-center justify-end gap-3">
          <button type="button" onClick={signOut} className="text-[11px] text-muted underline underline-offset-2 md:hidden">
            Sign out
          </button>
          <SaveIndicator />
          <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-ink/80 shadow-sm ring-1 ring-line">
            {today}
          </span>
        </div>
        <div className="mx-auto max-w-5xl">
          <Content />
        </div>
      </main>
      <BottomBar />
      <SaveErrorNotice />
    </div>
  )
}
