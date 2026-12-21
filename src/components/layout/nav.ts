import { Clapperboard, Compass, Home, Lightbulb, Mail, Mic, Send, type LucideIcon } from 'lucide-react'

export type NavItem = { to: string; label: string; icon: LucideIcon }

export const HOME_ITEM: NavItem = { to: '/', label: 'Home', icon: Home }

export const WORK_ITEMS: NavItem[] = [
  { to: '/letters', label: 'Letters', icon: Mail },
  { to: '/ideas', label: 'Ideas', icon: Lightbulb },
  { to: '/videos', label: 'Videos', icon: Clapperboard },
  { to: '/posts', label: 'Posts', icon: Send },
  { to: '/talks', label: 'Talks', icon: Mic },
  { to: '/strategy', label: 'Strategy', icon: Compass },
]

export const NAV_ITEMS: NavItem[] = [HOME_ITEM, ...WORK_ITEMS]
