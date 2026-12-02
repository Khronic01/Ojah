import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { Icon } from '../components/Icon'
import { BusinessShopProvider } from '../features/marketplace/BusinessShopProvider'
import { DraftProvider } from '../features/errands/draft'
import { AuthProvider } from '../features/auth/AuthProvider'

/** Keeps mobile screens compact while letting the customer app use desktop space. */
const column = 'mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-ground md:max-w-none'

export function RootLayout() {
  return (
    <AuthProvider>
      <BusinessShopProvider>
        <DraftProvider>
          <Outlet />
        </DraftProvider>
      </BusinessShopProvider>
    </AuthProvider>
  )
}

export function AppLayout() {
  return (
    <div className={`${column} pb-28 lg:pb-12`}>
      <BottomNav />
      <Outlet />
    </div>
  )
}

const steps = ['details', 'location', 'review']

export function RequestLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const current = pathname.split('/').pop() ?? ''
  const index = steps.indexOf(current)

  if (current === 'request' || current === '') return <Navigate to="details" replace />
  if (index === -1) return <div className={column}><Outlet /></div>

  return (
    <div className={`${column} px-5 pt-4 md:max-w-[760px]`}>
      <header className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={() => (index === 0 ? navigate('/') : navigate(-1))}
          className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line bg-white"
        >
          <Icon name="back" size={20} />
        </button>
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Step {index + 1} of 3</span>
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s} className={`h-[5px] flex-1 rounded-full ${i <= index ? 'bg-brand-900' : 'bg-line'}`} />
            ))}
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
