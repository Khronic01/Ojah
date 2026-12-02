import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Button } from '../components/ui/Button'
import { signOut } from '../features/errands/api'
import { useAuth } from '../features/auth/AuthContext'
import { SignInForm, SignUpForm } from '../features/auth/AuthForms'
import type { AuthResult } from '../features/auth/AuthForms'

type AccountMode = 'sign-in' | 'create'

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
  const { configured, configurationError, loading, session } = useAuth()
  const authReady = configured && !configurationError
  const accountSetupIssue = Boolean(configurationError || !configured)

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

  return (
    <>
      <header className="mx-auto w-full max-w-3xl px-4 pt-4 pb-4 md:pt-8">
        <div className="relative overflow-hidden rounded-[26px] bg-brand-900 p-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-white/75">Account</p>
              <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-tight">
                {session ? 'Welcome back' : 'Welcome to OJAH'}
              </h1>
            </div>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-accent">
              <Icon name="user" size={23} />
            </span>
          </div>
          <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-white/80">
            {session
              ? 'You are signed in to your OJAH account.'
              : 'Sign in or create an account to get started with OJAH.'}
          </p>
          <span aria-hidden="true" className="absolute -right-8 -bottom-12 size-32 rounded-full border-[18px] border-white/5" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pb-8 md:pb-12">
        <div
          role={accountSetupIssue ? 'alert' : 'status'}
          className={`flex items-start gap-3 rounded-[20px] px-4 py-3.5 text-[13px] leading-snug ${
            accountSetupIssue ? 'bg-accent-100 text-[#5a2b00]' : 'bg-brand-100 text-brand-900'
          }`}
        >
          <span className="mt-0.5 shrink-0">
            <Icon name={accountSetupIssue ? 'activity' : 'check'} size={18} />
          </span>
          <p>
            {configurationError
              ? configurationError
              : configured
              ? 'Secure sign-in is connected. Errand requests are stored, but request history is not available in the app yet.'
              : <>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> to enable account access.</>}
          </p>
        </div>

        <section className="rounded-[24px] border-[1.5px] border-line bg-white p-4 shadow-sm" aria-label="Account access">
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

        <section className="flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-line bg-white p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-100 text-[#a84300]">
            <Icon name="briefcase" size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-extrabold">Have a business?</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Explore demo shops and product listings.
            </p>
          </div>
          <Link
            to="/business/shop"
            className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-2 text-xs font-bold text-brand-900 focus-visible:outline"
          >
            Explore <Icon name="chevron" size={17} />
          </Link>
        </section>

        {!session && (
          <Link
            to="/request/details"
            className="flex min-h-12 items-center justify-center rounded-2xl border-[1.5px] border-line bg-white text-sm font-bold text-brand-900 transition-colors hover:bg-brand-100"
          >
            Continue as a guest
          </Link>
        )}
      </main>
      <AuthResultDialog result={authResult} onClose={() => setAuthResult(null)} />
    </>
  )
}
