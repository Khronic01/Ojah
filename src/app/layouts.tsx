import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { Icon } from '../components/Icon'
import { getMyAccountApplication } from '../features/errands/api'
import type { AccountApplicationSummary } from '../features/errands/api'
import { DraftProvider } from '../features/errands/draft'
import { useAuth } from '../features/auth/AuthContext'
import { AuthProvider } from '../features/auth/AuthProvider'

/** Keeps mobile screens compact while letting the customer app use desktop space. */
const column = 'mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-ground md:max-w-none'

export function RootLayout() {
  return (
    <AuthProvider>
      <DraftProvider>
        <Outlet />
      </DraftProvider>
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
  const { loading: authLoading, session } = useAuth()
  const [applicationState, setApplicationState] = useState<{
    userId: string
    application: AccountApplicationSummary | null
    error: string
  } | null>(null)
  const userId = session?.user.id
  const currentApplicationState = userId && applicationState?.userId === userId ? applicationState : null
  const application = currentApplicationState?.application ?? null
  const applicationError = currentApplicationState?.error ?? ''
  const applicationLoading = Boolean(userId && !currentApplicationState)
  const current = pathname.split('/').pop() ?? ''
  const index = steps.indexOf(current)

  useEffect(() => {
    let active = true
    if (!userId) return () => { active = false }

    getMyAccountApplication()
      .then((result) => {
        if (active) setApplicationState({ userId, application: result, error: '' })
      })
      .catch((cause: unknown) => {
        if (active) setApplicationState({
          userId,
          application: null,
          error: cause instanceof Error ? cause.message : 'Could not verify your customer account.',
        })
      })

    return () => { active = false }
  }, [userId])

  if (authLoading || (session && applicationLoading)) {
    return (
      <div className={`${column} items-center justify-center px-6 text-center`}>
        <p role="status" className="text-sm font-semibold text-muted">Checking customer account approval…</p>
      </div>
    )
  }

  if (!session || applicationError || application?.account_type !== 'customer' || application.status !== 'approved') {
    const message = applicationError
      ? applicationError
      : !session
        ? 'Sign in, verify your email and phone, and submit your customer KYC before requesting an errand.'
        : application?.account_type !== 'customer' && application
          ? 'Errand requests are available to approved customer accounts. This account is registered for another role.'
          : application?.status === 'rejected'
            ? application.rejection_reason || 'Your customer KYC needs an update before you can request errands.'
            : application
              ? 'Your customer account is waiting for OJAH to complete its KYC review.'
              : 'Submit your customer KYC from your account page before requesting an errand.'

    return (
      <main className={`${column} justify-center gap-4 px-5`}>
        <section className="rounded-3xl border-[1.5px] border-line bg-white p-5 text-center shadow-sm">
          <h1 className="text-xl font-extrabold text-brand-900">Customer account approval required</h1>
          <p role={applicationError ? 'alert' : 'status'} className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
          <Link
            to="/account"
            className="mt-5 flex min-h-12 items-center justify-center rounded-2xl bg-brand-900 px-4 text-sm font-bold text-white"
          >
            Go to account
          </Link>
        </section>
      </main>
    )
  }

  if (current === 'request' || current === '') return <Navigate to="details" replace />
  if (index === -1) return <div className={column}><Outlet /></div>

  return (
    <div className={`${column} px-5 pt-4 md:max-w-[760px]`}>
      <header className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={() => (index === 0 ? navigate('/app') : navigate(-1))}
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
