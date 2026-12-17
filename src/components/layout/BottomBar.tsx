import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav'

export default function BottomBar() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-line bg-white/90 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 rounded-lg py-1 text-[11px] ${
              isActive ? 'font-medium text-ink' : 'text-muted'
            }`
          }
        >
          <Icon className="size-5" strokeWidth={1.75} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
