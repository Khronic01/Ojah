import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Button } from '../components/ui/Button'
import logo from '../assets/ojah-logo.png'
import { getMyAccountApplication, signOut } from '../features/errands/api'
import type { AccountApplicationSummary } from '../features/errands/api'
import { useAuth } from '../features/auth/AuthContext'
import { AccountApplicationForm } from '../features/auth/AccountApplicationForm'
import { SignInForm, SignUpForm } from '../features/auth/AuthForms'
import type { AuthResult } from '../features/auth/AuthForms'

type AccountMode = 'sign-in' | 'create'
type AccountType = AccountApplicationSummary['account_type']

const accountTypeLabels: Record<AccountType, string> = {
  customer: 'Customer',
  business: 'Vendor / business',
  runner: 'Runner',
}

function isAccountType(value: unknown): value is AccountType {
  return value === 'customer' || value === 'business' || value === 'runner'
}

function AuthResultDialog({ result, onClose }: { result: AuthResult | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (result && !dialog.open) dialog.showModal()
    if (!result && dialog.open) dialog.close()
  }, [result])

  const title = result?.action === 'sign-in'
    ? result.success ? 'Sign-in successful' : 'Sign-in failed'
    : result?.success ? 'Account created' : 'Account creation failed'

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="auth-result-title"
      aria-describedby="auth-result-message"
      onClose={onClose}
      className="w-[calc(100%-2rem)] max-w-sm rounded-[22px] border-[1.5px] border-line bg-white p-5 text-ink shadow-xl backdrop:bg-black/50"
    >
      {result && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 id="auth-result-title" className={`text-lg font-extrabold ${result.success ? 'text-brand-900' : 'text-danger'}`}>
              {title}
            </h2>
            <p id="auth-result-message" className="mt-2 text-sm leading-relaxed text-muted">
              {result.message}
            </p>
          </div>
          <Button type="button" autoFocus onClick={() => dialogRef.current?.close()}>
            Close
          </Button>
        </div>
      )}
    </dialog>
  )
}

export function Account() {
  const [mode, setMode] = useState<AccountMode>('sign-in')
  const [authResult, setAuthResult] = useState<AuthResult | null>(null)
  const [error, setError] = useState('')
  const [signedOutNotice, setSignedOutNotice] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [refreshingApplication, setRefreshingApplication] = useState(false)
  const [applicationState, setApplicationState] = useState<{
    userId: string
    application: AccountApplicationSummary | null
    error: string
  } | null>(null)
  const [editingApplicationFor, setEditingApplicationFor] = useState<string | null>(null)
  const { configured, configurationError, loading, session } = useAuth()
  const authReady = configured && !configurationError
  const accountSetupIssue = Boolean(configurationError || !configured)
  const userId = session?.user.id
  const currentApplicationState = userId && applicationState?.userId === userId ? applicationState : null
  const application = currentApplicationState?.application ?? null
  const applicationError = currentApplicationState?.error ?? ''
  const applicationLoading = Boolean(userId && !currentApplicationState)
  const showApplicationForm = userId === editingApplicationFor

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
          error: cause instanceof Error ? cause.message : 'Could not load your account review.',
        })
      })

    return () => { active = false }
  }, [userId])

  function changeMode(next: AccountMode) {
    setMode(next)
    setError('')
    setSignedOutNotice('')
  }

  async function onSignOut() {
    setError('')
    setSignedOutNotice('')
    setSigningOut(true)
    try {
      await signOut()
      setSignedOutNotice('You are signed out.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign out. Try again.')
    } finally {
      setSigningOut(false)
    }
  }

  async function refreshApplication() {
    if (!userId) return
    setRefreshingApplication(true)
    try {
      const result = await getMyAccountApplication()
      setApplicationState({ userId, application: result, error: '' })
    } catch (cause) {
      setApplicationState({
        userId,
        application: null,
        error: cause instanceof Error ? cause.message : 'Could not refresh your KYC status.',
      })
    } finally {
      setRefreshingApplication(false)
    }
  }

  const requestedAccountType = session?.user.user_metadata.requested_account_type
  const initialAccountType = isAccountType(requestedAccountType) ? requestedAccountType : 'customer'
  const initialFullName = typeof session?.user.user_metadata.full_name === 'string'
    ? session.user.user_metadata.full_name
    : ''

  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 content-start gap-5 px-4 pt-4 pb-8 md:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] md:items-start md:gap-8 md:px-8 md:pt-8 md:pb-12">
        <header className="flex flex-col gap-4 md:sticky md:top-8">
          <div className="relative overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white md:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-xl bg-white px-2.5 py-1.5">
                <img src={logo} alt="OJAH" className="h-8 w-auto" />
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/90">
                Every Market, One Place
              </span>
            </div>
            <p className="mt-6 text-sm font-bold text-accent">
              {session ? 'Your OJAH account' : 'Welcome to OJAH'}
            </p>
            <h1 className="mt-2 max-w-[15ch] text-[28px] leading-tight font-extrabold tracking-tight md:text-[34px]">
              {session ? 'Manage your account and KYC.' : 'The right account for what you do.'}
            </h1>
            <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-white/80">
              {session
                ? 'Check your application status, update details if needed, or sign out securely.'
                : 'Choose Customer, Vendor / business, or Runner, submit the matching KYC, and check review status here.'}
            </p>
            <span aria-hidden="true" className="absolute -right-12 -bottom-16 size-40 rounded-full border-[20px] border-white/5" />
          </div>

          {!session && (
            <section className="hidden rounded-[22px] border-[1.5px] border-line bg-white p-4 md:block md:p-5" aria-labelledby="account-steps-title">
              <h2 id="account-steps-title" className="text-sm font-extrabold text-brand-900">How it works</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {[
                  ['01', 'Choose your account type', 'Pick customer, vendor/business, or runner.'],
                  ['02', 'Complete the right KYC', 'Only provide details requested for that account.'],
                  ['03', 'Wait for OJAH review', 'We’ll show your application status here.'],
                ].map(([number, title, description]) => (
                  <li key={number} className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-900">
                      {number}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-[13px] font-bold text-ink">{title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </header>

        <main className="flex flex-col gap-3">
        <div
          role={accountSetupIssue ? 'alert' : 'status'}
          className={`${accountSetupIssue ? 'flex' : 'hidden md:flex'} items-start gap-3 rounded-[18px] border-[1.5px] px-4 py-3 text-[13px] leading-snug ${
            accountSetupIssue ? 'border-accent/30 bg-accent-100 text-brand-900' : 'border-brand-100 bg-brand-100 text-brand-900'
          }`}
        >
          <span className="mt-0.5 shrink-0" aria-hidden="true">
            <Icon name={accountSetupIssue ? 'activity' : 'check'} size={18} />
          </span>
          <p>
            {configurationError
              ? configurationError
              : configured
              ? 'Secure sign-in is connected.'
              : <>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> to enable account access.</>}
          </p>
        </div>

        <section className="rounded-[24px] border-[1.5px] border-line bg-white p-4 shadow-sm md:p-6" aria-label="Account access">
          {!session && (
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-ground p-1.5" role="group" aria-label="Account options">
              <button
                type="button"
                aria-pressed={mode === 'sign-in'}
                onClick={() => changeMode('sign-in')}
                className={`min-h-11 rounded-xl px-3 text-sm font-bold transition-colors ${mode === 'sign-in' ? 'bg-brand-900 text-white shadow-sm' : 'text-muted hover:bg-white'}`}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={mode === 'create'}
                onClick={() => changeMode('create')}
                className={`min-h-11 rounded-xl px-3 text-sm font-bold transition-colors ${mode === 'create' ? 'bg-brand-900 text-white shadow-sm' : 'text-muted hover:bg-white'}`}
              >
                Create account
              </button>
            </div>
          )}

          {!session && (
            <div className="mt-5">
              <p className="text-xs font-bold tracking-wide text-muted">
                {mode === 'sign-in' ? 'Your account' : 'New to OJAH?'}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-brand-900">
                {mode === 'sign-in' ? 'Sign in' : 'Create your account'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {mode === 'sign-in'
                  ? 'Use the email address and password linked to your account.'
                  : 'Choose an account type to get started. You’ll create your login before completing role-specific KYC.'}
              </p>
            </div>
          )}

          {session ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 rounded-2xl bg-ground p-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-900">
                  <Icon name="user" size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">You’re signed in</p>
                  <p className="mt-0.5 break-all text-xs text-muted">{session.user.email}</p>
                </div>
              </div>
              {applicationLoading ? (
                <p role="status" className="rounded-2xl bg-ground px-4 py-3 text-sm text-muted">Loading your KYC status…</p>
              ) : applicationError ? (
                <p role="alert" className="rounded-2xl bg-accent-100 px-4 py-3 text-sm font-semibold text-danger">{applicationError}</p>
              ) : application ? (
                <div className="flex flex-col gap-4 rounded-2xl bg-ground p-4 md:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold tracking-wide text-muted">{accountTypeLabels[application.account_type]} application</p>
                      <h2 className="mt-1 text-lg font-extrabold text-brand-900">
                        {application.status === 'pending_review'
                          ? 'KYC is awaiting review'
                          : application.status === 'approved'
                            ? 'Account approved'
                            : 'Update your KYC'}
                      </h2>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                      application.status === 'approved'
                        ? 'bg-brand-100 text-brand-900'
                        : application.status === 'pending_review'
                          ? 'bg-accent-100 text-brand-900'
                          : 'bg-danger/10 text-danger'
                    }`}>
                      {application.status === 'pending_review' ? 'In review' : application.status === 'approved' ? 'Approved' : 'Needs update'}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted">
                    {application.status === 'pending_review'
                      ? 'Your account is not active for requests or runner/vendor work until OJAH completes the review.'
                      : application.status === 'approved' && application.account_type === 'customer'
                        ? 'Your customer account is approved. You can now submit an errand request.'
                        : application.status === 'approved'
                          ? 'Your account is approved. Account workspaces will be available when those services are connected.'
                          : application.rejection_reason || 'Review your details and submit an updated KYC application.'}
                  </p>
                  {application.status === 'approved' && application.account_type === 'customer' && (
                    <Link
                      to="/request/details"
                      className="flex min-h-12 items-center justify-center rounded-2xl bg-brand-900 px-4 text-sm font-bold text-white"
                    >
                      Start an errand request
                    </Link>
                  )}
                  {application.status === 'pending_review' && (
                    <Button type="button" variant="secondary" disabled={refreshingApplication} onClick={refreshApplication}>
                      {refreshingApplication ? 'Checking...' : 'Refresh review status'}
                    </Button>
                  )}
                  {application.status === 'rejected' && !showApplicationForm && (
                    <Button type="button" variant="secondary" onClick={() => setEditingApplicationFor(userId ?? null)}>
                      Update KYC application
                    </Button>
                  )}
                  {application.status === 'rejected' && showApplicationForm && (
                    <div className="border-t border-line pt-4">
                      <AccountApplicationForm
                        initialAccountType={application.account_type}
                        initialFullName={application.full_name}
                        onSubmitted={(nextApplication) => {
                          if (userId) setApplicationState({ userId, application: nextApplication, error: '' })
                          setEditingApplicationFor(null)
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <AccountApplicationForm
                  initialAccountType={initialAccountType}
                  initialFullName={initialFullName}
                  onSubmitted={(nextApplication) => {
                    if (userId) setApplicationState({ userId, application: nextApplication, error: '' })
                  }}
                />
              )}
              <Button variant="secondary" type="button" disabled={signingOut} onClick={onSignOut}>
                {signingOut ? 'Please wait...' : 'Sign out'}
              </Button>
              {error && <p role="alert" className="text-center text-xs font-semibold text-danger">{error}</p>}
            </div>
          ) : (
            mode === 'sign-in'
              ? <SignInForm disabled={!authReady || loading} onResult={setAuthResult} />
              : <SignUpForm disabled={!authReady || loading} onResult={setAuthResult} />
          )}
        </section>

        {signedOutNotice && (
          <p role="status" className="rounded-2xl bg-brand-100 px-4 py-3 text-sm font-semibold text-brand-900">
            {signedOutNotice}
          </p>
        )}

        </main>
      </div>
      <AuthResultDialog result={authResult} onClose={() => setAuthResult(null)} />
    </>
  )
}
