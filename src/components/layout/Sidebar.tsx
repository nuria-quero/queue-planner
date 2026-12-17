import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Plus } from 'lucide-react'
import { signOut } from '../../auth/session'
import { HOME_ITEM, WORK_ITEMS, type NavItem } from './nav'

function Item({ to, label, icon: Icon }: NavItem) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors ${
          isActive ? 'bg-canvas font-semibold text-ink' : 'text-ink/80 hover:bg-canvas/60'
        }`
      }
    >
      <Icon className="size-4 text-ink/70" strokeWidth={1.75} />
      {label}
    </NavLink>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 pt-4 pb-1 text-[10px] font-medium tracking-wider text-muted uppercase">
      {children}
    </div>
  )
}

export default function Sidebar() {
  const navigate = useNavigate()
  return (
    <aside className="sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] w-56 shrink-0 flex-col rounded-2xl bg-white p-3 shadow-sm ring-1 ring-line md:flex">
      <div className="flex items-center gap-2 px-2.5 pt-1 pb-4">
        <div className="grid size-6 place-items-center rounded-md bg-ink text-[11px] font-bold text-white">
          Q
        </div>
        <span className="text-sm font-semibold tracking-tight">queue</span>
      </div>

      {/* Opens Ideas with the quick-add box focused (a new state key each click refocuses it). */}
      <button
        type="button"
        onClick={() => navigate('/ideas', { state: { quickAdd: Date.now() } })}
        className="flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
      >
        <Plus className="size-4" strokeWidth={2} />
        New idea
      </button>

      <nav className="mt-3 flex flex-col gap-0.5">
        <Item {...HOME_ITEM} />
        <SectionLabel>Your work</SectionLabel>
        {WORK_ITEMS.map((item) => (
          <Item key={item.to} {...item} />
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
        <div className="grid size-8 place-items-center rounded-full bg-canvas text-xs font-semibold">
          N
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[13px] font-medium">Nuria</div>
          <div className="text-[11px] text-muted">QUE Newsletter</div>
        </div>
        <button
          type="button"
          onClick={signOut}
          aria-label="Sign out"
          title="Sign out"
          className="grid size-7 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
        >
          <LogOut className="size-3.5" />
        </button>
      </div>
    </aside>
  )
}
