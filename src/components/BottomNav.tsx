import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/ojah-logo.png'
import { Icon } from './Icon'
import type { IconName } from './Icon'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/app', label: 'Home', icon: 'home' },
  { to: '/errands', label: 'Errands', icon: 'list' },
  { to: '/market', label: 'Market', icon: 'store' },
  { to: '/activity', label: 'Activity', icon: 'activity' },
  { to: '/account', label: 'Account', icon: 'user' },
]

export function BottomNav() {
  return (
    <>
      <nav
        aria-label="Main"
        className="fixed bottom-4 left-1/2 z-20 flex h-[68px] w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 rounded-3xl bg-brand-900 px-1.5 shadow-[0_10px_24px_rgba(0,72,32,0.25)] lg:hidden"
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
      <header className="sticky top-0 z-20 hidden border-b border-line bg-ground/95 backdrop-blur lg:block">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-8 px-8">
          <Link to="/" aria-label="OJAH landing page" className="shrink-0">
            <img src={logo} alt="OJAH, Every Market, One Place" className="h-12 w-auto" />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-2">
            {items.map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors ${
                    isActive ? 'bg-brand-100 text-brand-900' : 'text-muted hover:bg-white hover:text-brand-900'
                  }`
                }
              >
                <Icon name={i.icon} size={19} />
                {i.label}
              </NavLink>
            ))}
          </nav>
          <Link
            to="/request/details"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-extrabold text-ink transition-transform hover:-translate-y-0.5"
          >
            Request an errand <Icon name="arrow" size={18} />
          </Link>
        </div>
      </header>
    </>
  )
}
