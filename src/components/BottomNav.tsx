import { NavLink } from 'react-router-dom'
import { Icon } from './Icon'
import type { IconName } from './Icon'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/errands', label: 'Errands', icon: 'list' },
  { to: '/market', label: 'Market', icon: 'store' },
  { to: '/activity', label: 'Activity', icon: 'activity' },
  { to: '/account', label: 'Account', icon: 'user' },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed bottom-4 left-1/2 flex h-[68px] w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 rounded-3xl bg-brand-900 px-1.5 shadow-[0_10px_24px_rgba(0,72,32,0.25)]"
    >
      {items.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end={i.to === '/'}
          className={({ isActive }) =>
            `flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold ${isActive ? 'text-accent' : 'text-[#b9d3c6]'}`
          }
        >
          <Icon name={i.icon} />
          {i.label}
        </NavLink>
      ))}
    </nav>
  )
}
