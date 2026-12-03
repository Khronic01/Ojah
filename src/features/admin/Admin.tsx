import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Field'
import { useAuth } from '../auth/AuthContext'
import { SignInForm } from '../auth/AuthForms'
import type { AuthResult } from '../auth/AuthForms'
import {
  addAdminUser,
  getAdminApplications,
  getAdminErrands,
  getAdminKycDocumentUrl,
  getAdminUsers,
  isAdmin,
  removeAdminUser,
  reviewAdminApplication,
  setAdminZoneReview,
  signOut,
} from '../errands/api'
import type {
  AdminAccountApplication,
  AdminErrandRequest,
  AdminUser,
} from '../errands/api'

type AdminTab = 'overview' | 'kyc' | 'errands' | 'access'

type Workspace = {
  userId: string
  status: 'loading' | 'denied' | 'error' | 'ready'
  error?: string
  applications?: AdminAccountApplication[]
  errands?: AdminErrandRequest[]
  admins?: AdminUser[]
}

const accountTypeLabels = {
  customer: 'Customer',
  runner: 'Runner',
  business: 'Vendor / business',
}

const applicationStatusLabels = {
  pending_review: 'Pending review',
  approved: 'Approved',
  rejected: 'Needs update',
}

const noApplications: AdminAccountApplication[] = []
const noErrands: AdminErrandRequest[] = []
const noAdmins: AdminUser[] = []

function errorMessage(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback
}

async function loadWorkspace(userId: string): Promise<Workspace> {
  const allowed = await isAdmin()
  if (!allowed) return { userId, status: 'denied' }

  const [applications, errands, admins] = await Promise.all([
    getAdminApplications(),
    getAdminErrands(),
    getAdminUsers(),
  ])
  return { userId, status: 'ready', applications, errands, admins }
}

function StatusBadge({ children, tone = 'neutral' }: { children: string; tone?: 'neutral' | 'warning' | 'success' | 'danger' }) {
  const styles = {
    neutral: 'bg-ground text-muted',
    warning: 'bg-accent-100 text-brand-900',
    success: 'bg-brand-100 text-brand-900',
    danger: 'bg-danger/10 text-danger',
  }
  return <span className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-bold ${styles[tone]}`}>{children}</span>
}

function AdminSignIn({
  disabled,
  onResult,
  result,
}: {
  disabled: boolean
  onResult: (result: AuthResult) => void
  result: AuthResult | null
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-4 py-8">
      <section className="rounded-[26px] border-[1.5px] border-line bg-white p-5 shadow-sm sm:p-7">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-900">
          <Icon name="back" size={18} />
          Back to OJAH
        </Link>
        <p className="mt-7 text-sm font-bold text-brand-900">OJAH operations</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">Admin sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Sign in with your existing OJAH account. Only accounts granted admin access by OJAH can open this console.
        </p>
        <SignInForm disabled={disabled} onResult={onResult} />
        {result && (
          <p role={result.success ? 'status' : 'alert'} className={`mt-3 text-sm font-semibold ${result.success ? 'text-brand-900' : 'text-danger'}`}>
            {result.message}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Admin access is managed on the server. Creating an account or changing profile details cannot grant access.
        </p>
      </section>
    </main>
  )
}

function AdminGate({
  title,
  message,
  action,
  onAction,
}: {
  title: string
  message: string
  action?: string
  onAction?: () => void
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-4 py-8">
      <section className="rounded-[26px] border-[1.5px] border-line bg-white p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent-100 text-brand-900">
          <Icon name="briefcase" size={25} />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-brand-900">{title}</h1>
        <p role="status" className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        {action && onAction && (
          <Button className="mt-5" onClick={onAction}> {action} </Button>
        )}
        <Link to="/" className="mt-3 flex min-h-11 items-center justify-center text-sm font-bold text-brand-900">
          Back to OJAH
        </Link>
      </section>
    </main>
  )
}

function AdminStat({
  label,
  value,
  icon,
  onClick,
}: {
  label: string
  value: number
  icon: 'user' | 'list' | 'briefcase'
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-24 items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white p-4 text-left transition-colors hover:border-brand-900/40 hover:bg-brand-100/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
        <Icon name={icon} size={20} />
      </span>
      <span>
        <span className="block text-2xl font-extrabold leading-none text-brand-900">{value}</span>
        <span className="mt-1.5 block text-xs font-bold text-muted">{label}</span>
      </span>
      <Icon name="chevron" size={18} className="ml-auto text-muted" />
    </button>
  )
}

function NotConnectedCard({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-2xl border-[1.5px] border-line bg-white p-5" aria-label={`${title} unavailable`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-brand-900">{title}</h2>
        <StatusBadge>Not connected</StatusBadge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
    </section>
  )
}

function DocumentLink({
  path,
  label,
  url,
  loading,
  onPrepare,
}: {
  path: string | null
  label: string
  url?: string
  loading: boolean
  onPrepare: (path: string) => void
}) {
  if (!path) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-100 px-3 text-xs font-bold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
        >
          Open {label} <Icon name="arrow" size={15} />
        </a>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => onPrepare(path)}
          className="inline-flex min-h-10 items-center rounded-xl border border-line bg-white px-3 text-xs font-bold text-brand-900 hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 disabled:opacity-60"
        >
          {loading ? 'Preparing secure link…' : `Prepare ${label} link`}
        </button>
      )}
    </div>
  )
}

function ApplicationCard({
  application,
  busy,
  documentUrls,
  loadingDocument,
  rejectionReason,
  onRejectionReasonChange,
  onReview,
  onPrepareDocument,
}: {
  application: AdminAccountApplication
  busy: boolean
  documentUrls: Record<string, string>
  loadingDocument: string | null
  rejectionReason: string
  onRejectionReasonChange: (value: string) => void
  onReview: (decision: 'approved' | 'rejected') => void
  onPrepareDocument: (path: string) => void
}) {
  const statusTone = application.status === 'approved'
    ? 'success'
    : application.status === 'rejected'
      ? 'danger'
      : 'warning'
  const documents = [
    { path: application.government_id_path, label: 'government ID' },
    { path: application.selfie_path, label: 'selfie' },
    { path: application.cac_document_path, label: 'CAC document' },
  ].filter((document): document is { path: string; label: string } => Boolean(document.path))

  return (
    <article className="rounded-2xl border-[1.5px] border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-muted">{accountTypeLabels[application.account_type]} application</p>
          <h3 className="mt-1 break-words text-base font-extrabold text-ink">{application.full_name}</h3>
          <p className="mt-1 break-all text-xs text-muted">{application.email ?? 'Email unavailable'}</p>
        </div>
        <StatusBadge tone={statusTone}>{applicationStatusLabels[application.status]}</StatusBadge>
      </div>

      <p className="mt-3 text-xs text-muted">Submitted {new Date(application.submitted_at).toLocaleString()}</p>

      <details className="mt-4 rounded-xl bg-ground p-3.5">
        <summary className="min-h-8 cursor-pointer text-sm font-bold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900">
          Review application details
        </summary>
        <dl className="mt-3 grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-muted">Contact phone</dt>
            <dd className="mt-0.5 break-all font-semibold text-ink">{application.contact_phone}</dd>
          </div>
          {application.business_name && (
            <div>
              <dt className="text-xs font-semibold text-muted">Business name</dt>
              <dd className="mt-0.5 font-semibold text-ink">{application.business_name}</dd>
            </div>
          )}
          {application.business_address && (
            <div>
              <dt className="text-xs font-semibold text-muted">Business address</dt>
              <dd className="mt-0.5 font-semibold text-ink">{application.business_address}</dd>
            </div>
          )}
          {application.owner_name && (
            <div>
              <dt className="text-xs font-semibold text-muted">Owner or director</dt>
              <dd className="mt-0.5 font-semibold text-ink">{application.owner_name}</dd>
            </div>
          )}
          {application.government_id_number && (
            <div>
              <dt className="text-xs font-semibold text-muted">Government ID number</dt>
              <dd className="mt-0.5 break-all font-semibold text-ink">{application.government_id_number}</dd>
            </div>
          )}
          {application.cac_registration_number && (
            <div>
              <dt className="text-xs font-semibold text-muted">CAC registration number</dt>
              <dd className="mt-0.5 break-all font-semibold text-ink">{application.cac_registration_number}</dd>
            </div>
          )}
          {application.home_address && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold text-muted">Runner home address</dt>
              <dd className="mt-0.5 font-semibold text-ink">{application.home_address}</dd>
            </div>
          )}
        </dl>
        {documents.length > 0 && (
          <div className="mt-4 border-t border-line pt-3">
            <p className="mb-2 text-xs font-bold text-muted">Private identity documents</p>
            <div className="flex flex-wrap gap-2">
              {documents.map((document) => (
                <DocumentLink
                  key={document.path}
                  path={document.path}
                  label={document.label}
                  url={documentUrls[document.path]}
                  loading={loadingDocument === document.path}
                  onPrepare={onPrepareDocument}
                />
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">Secure document links expire after five minutes.</p>
          </div>
        )}
      </details>

      {application.rejection_reason && (
        <p className="mt-3 rounded-xl bg-danger/10 p-3 text-sm leading-relaxed text-danger">
          Previous review note: {application.rejection_reason}
        </p>
      )}

      {application.status === 'pending_review' && (
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
          <Textarea
            label="Reason for rejection (required only when rejecting)"
            value={rejectionReason}
            onChange={(event) => onRejectionReasonChange(event.target.value)}
            hint="Give the applicant a clear reason and what to correct."
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() => onReview('rejected')}
            >
              Reject with reason
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={busy}
              onClick={() => onReview('approved')}
            >
              Approve application
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}

function ErrandCard({
  request,
  busy,
  reason,
  onReasonChange,
  onReview,
}: {
  request: AdminErrandRequest
  busy: boolean
  reason: string
  onReasonChange: (value: string) => void
  onReview: (status: 'approved' | 'rejected') => void
}) {
  const zoneTone = request.zone_review_status === 'approved'
    ? 'success'
    : request.zone_review_status === 'rejected'
      ? 'danger'
      : 'warning'
  const dispatchBlocked = ['Offered', 'Assigned', 'Accepted', 'In progress', 'Awaiting customer input', 'Completed'].includes(request.status)

  return (
    <article className="rounded-2xl border-[1.5px] border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-muted">{request.reference} · {request.category}</p>
          <h3 className="mt-1 text-base font-extrabold text-ink">{request.description}</h3>
          <p className="mt-1 text-xs text-muted">Submitted {new Date(request.created_at).toLocaleString()}</p>
        </div>
        <StatusBadge tone={zoneTone}>{`Zone ${request.zone_review_status}`}</StatusBadge>
      </div>

      <div className="mt-4 grid gap-3 rounded-xl bg-ground p-3.5 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-muted">Customer</p>
          <p className="mt-0.5 font-bold text-ink">{request.customer_name || 'Name unavailable'}</p>
          <p className="mt-0.5 break-all text-xs text-muted">{request.customer_email}</p>
          <p className="mt-0.5 text-xs text-muted">{request.customer_phone}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-muted">Current request status</p>
          <p className="mt-0.5 font-bold text-ink">{request.status}</p>
          {request.budget_ngn !== null && (
            <p className="mt-1 text-xs text-muted">Goods budget: ₦{request.budget_ngn.toLocaleString('en-NG')}</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs font-semibold text-muted">Delivery location</p>
          <p className="mt-0.5 font-semibold text-ink">{request.address}</p>
          <p className="mt-0.5 text-xs text-muted">Landmark: {request.landmark}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs font-semibold text-muted">Timing</p>
          <p className="mt-0.5 text-ink">
            {request.requested_when === 'scheduled' && request.scheduled_for
              ? new Date(request.scheduled_for).toLocaleString()
              : 'As soon as possible'}
          </p>
        </div>
      </div>

      {request.zone_review_reason && (
        <p className="mt-3 rounded-xl bg-danger/10 p-3 text-sm leading-relaxed text-danger">
          Zone review note: {request.zone_review_reason}
        </p>
      )}

      {!dispatchBlocked && (
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
          <Textarea
            label="Reason for rejecting this service zone"
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
            hint="Required when rejecting. Leave blank when approving."
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => onReview('rejected')}>
              Reject service zone
            </Button>
            <Button type="button" size="sm" disabled={busy} onClick={() => onReview('approved')}>
              Approve service zone
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}

export function Admin() {
  const { configured, configurationError, loading: authLoading, session } = useAuth()
  const userId = session?.user.id
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [tab, setTab] = useState<AdminTab>('overview')
  const [authResult, setAuthResult] = useState<AuthResult | null>(null)
  const [actionError, setActionError] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({})
  const [loadingDocument, setLoadingDocument] = useState<string | null>(null)
  const [applicationReasons, setApplicationReasons] = useState<Record<string, string>>({})
  const [zoneReasons, setZoneReasons] = useState<Record<string, string>>({})
  const [applicationSearch, setApplicationSearch] = useState('')
  const [applicationFilter, setApplicationFilter] = useState('pending_review')
  const [errandSearch, setErrandSearch] = useState('')
  const [zoneFilter, setZoneFilter] = useState('pending')
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [confirmRemoveId, setConfirmRemoveId] = useState('')
  const [signOutError, setSignOutError] = useState('')

  useEffect(() => {
    if (!userId) return
    let active = true
    loadWorkspace(userId)
      .then((result) => {
        if (active) setWorkspace(result)
      })
      .catch((cause: unknown) => {
        if (active) {
          setWorkspace({
            userId,
            status: 'error',
            error: errorMessage(cause, 'The admin workspace could not be loaded.'),
          })
        }
      })
    return () => { active = false }
  }, [userId])

  const currentWorkspace = userId && workspace?.userId === userId ? workspace : null
  const applications = currentWorkspace?.applications ?? noApplications
  const errands = currentWorkspace?.errands ?? noErrands
  const admins = currentWorkspace?.admins ?? noAdmins
  const pendingApplications = applications.filter((application) => application.status === 'pending_review').length
  const pendingZoneReviews = errands.filter((request) => request.zone_review_status === 'pending').length

  const visibleApplications = useMemo(() => applications.filter((application) => {
    const matchesStatus = applicationFilter === 'all' || application.status === applicationFilter
    const query = applicationSearch.trim().toLowerCase()
    const matchesSearch = !query
      || application.full_name.toLowerCase().includes(query)
      || application.email?.toLowerCase().includes(query)
      || application.contact_phone.includes(query)
    return matchesStatus && matchesSearch
  }), [applicationFilter, applicationSearch, applications])

  const visibleErrands = useMemo(() => errands.filter((request) => {
    const matchesZone = zoneFilter === 'all' || request.zone_review_status === zoneFilter
    const query = errandSearch.trim().toLowerCase()
    const matchesSearch = !query
      || request.reference.toLowerCase().includes(query)
      || request.customer_name.toLowerCase().includes(query)
      || request.description.toLowerCase().includes(query)
    return matchesZone && matchesSearch
  }), [errandSearch, errands, zoneFilter])

  async function refreshWorkspace() {
    if (!userId) return
    setActionError('')
    setActionNotice('')
    setWorkspace({ userId, status: 'loading' })
    try {
      setWorkspace(await loadWorkspace(userId))
    } catch (cause) {
      setWorkspace({
        userId,
        status: 'error',
        error: errorMessage(cause, 'The admin workspace could not be refreshed.'),
      })
    }
  }

  async function performAction(key: string, successMessage: string, action: () => Promise<void>) {
    setBusyKey(key)
    setActionError('')
    setActionNotice('')
    try {
      await action()
      if (userId) setWorkspace(await loadWorkspace(userId))
      setActionNotice(successMessage)
    } catch (cause) {
      setActionError(errorMessage(cause, 'The action could not be completed.'))
    } finally {
      setBusyKey('')
    }
  }

  async function prepareDocument(path: string) {
    setLoadingDocument(path)
    setActionError('')
    try {
      const url = await getAdminKycDocumentUrl(path)
      setDocumentUrls((current) => ({ ...current, [path]: url }))
    } catch (cause) {
      setActionError(errorMessage(cause, 'The private document link could not be created.'))
    } finally {
      setLoadingDocument(null)
    }
  }

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
      setWorkspace(null)
    } catch (cause) {
      setSignOutError(errorMessage(cause, 'Sign out could not be completed.'))
    }
  }

  if (authLoading) {
    return <AdminGate title="Checking admin access" message="Verifying your OJAH sign-in…" />
  }

  if (!configured || configurationError) {
    return (
      <AdminGate
        title="Admin sign in is unavailable"
        message={configurationError || 'Connect Supabase before using the admin console.'}
      />
    )
  }

  if (!session) {
    return (
      <div>
        <AdminSignIn
          disabled={!configured || authLoading}
          onResult={setAuthResult}
          result={authResult}
        />
      </div>
    )
  }

  if (!currentWorkspace || currentWorkspace.status === 'loading') {
    return <AdminGate title="Checking admin access" message="Verifying your server-managed administrator access…" />
  }

  if (currentWorkspace.status === 'denied') {
    return (
      <AdminGate
        title="Admin access required"
        message="This signed-in account is not on OJAH’s administrator allowlist. Request access from an existing administrator."
        action="Sign out"
        onAction={handleSignOut}
      />
    )
  }

  if (currentWorkspace.status === 'error') {
    return (
      <AdminGate
        title="Admin workspace unavailable"
        message={currentWorkspace.error || 'The admin workspace could not be loaded.'}
        action="Try again"
        onAction={refreshWorkspace}
      />
    )
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'kyc', label: 'KYC review', count: pendingApplications },
    { id: 'errands', label: 'Errand queue', count: pendingZoneReviews },
    { id: 'access', label: 'Admin access', count: admins.length },
  ]

  return (
    <div className="min-h-dvh bg-ground">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Back to OJAH website" className="flex size-10 items-center justify-center rounded-xl bg-brand-100 text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900">
              <Icon name="back" size={19} />
            </Link>
            <div>
              <p className="text-xs font-bold text-muted">OJAH</p>
              <h1 className="text-base font-extrabold text-brand-900">Operations console</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-xs font-semibold text-muted sm:block">{session.user.email}</span>
            <Button type="button" size="sm" variant="secondary" onClick={handleSignOut}>Sign out</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pt-5 pb-10 sm:px-6 md:pt-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-brand-900">Private admin area</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">Operations overview</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Review applications and requests. Admin actions are checked and recorded on the server.</p>
          </div>
          <Button type="button" size="sm" variant="secondary" disabled={busyKey !== ''} onClick={refreshWorkspace}>
            Refresh data
          </Button>
        </div>

        {(actionError || actionNotice || signOutError) && (
          <div className="mt-4 flex flex-col gap-2">
            {actionError && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">{actionError}</p>}
            {actionNotice && <p role="status" className="rounded-xl bg-brand-100 px-4 py-3 text-sm font-semibold text-brand-900">{actionNotice}</p>}
            {signOutError && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">{signOutError}</p>}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <AdminStat label="Pending KYC applications" value={pendingApplications} icon="user" onClick={() => setTab('kyc')} />
          <AdminStat label="Requests awaiting zone review" value={pendingZoneReviews} icon="list" onClick={() => setTab('errands')} />
          <AdminStat label="Administrators" value={admins.length} icon="briefcase" onClick={() => setTab('access')} />
        </div>

        <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-line pb-2" aria-label="Admin sections">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
              className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 ${
                tab === item.id ? 'bg-brand-900 text-white' : 'text-muted hover:bg-white hover:text-brand-900'
              }`}
            >
              {item.label}
              {item.count !== undefined && (
                <span className={`flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] ${tab === item.id ? 'bg-white/15 text-white' : 'bg-brand-100 text-brand-900'}`}>
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <section className="mt-5" aria-live="polite">
          {tab === 'overview' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-2xl border-[1.5px] border-line bg-white p-5">
                <h3 className="text-base font-extrabold text-brand-900">Needs attention</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => setTab('kyc')} className="rounded-xl bg-ground p-4 text-left hover:bg-brand-100/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900">
                    <span className="block text-2xl font-extrabold text-brand-900">{pendingApplications}</span>
                    <span className="mt-1 block text-xs font-bold text-muted">KYC applications to review</span>
                  </button>
                  <button type="button" onClick={() => setTab('errands')} className="rounded-xl bg-ground p-4 text-left hover:bg-brand-100/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900">
                    <span className="block text-2xl font-extrabold text-brand-900">{pendingZoneReviews}</span>
                    <span className="mt-1 block text-xs font-bold text-muted">Service zones to review</span>
                  </button>
                </div>
              </section>
              <NotConnectedCard
                title="Quotes and runner dispatch"
                description="This workflow needs an itemized quote, customer approval, verified payment, an approved runner roster and server-side offers. Those systems are not connected, so dispatch actions are not available here."
              />
            </div>
          )}

          {tab === 'kyc' && (
            <div>
              <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
                <Input
                  label="Search applications"
                  placeholder="Name, email or phone"
                  value={applicationSearch}
                  onChange={(event) => setApplicationSearch(event.target.value)}
                />
                <label className="flex flex-col gap-1.5 text-[13px] font-bold text-brand-900">
                  Application status
                  <select
                    value={applicationFilter}
                    onChange={(event) => setApplicationFilter(event.target.value)}
                    className="min-h-[52px] rounded-2xl border-[1.5px] border-line bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
                  >
                    <option value="pending_review">Pending review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Needs update</option>
                    <option value="all">All applications</option>
                  </select>
                </label>
              </div>
              {visibleApplications.length ? (
                <div className="grid gap-3 lg:grid-cols-2">
                  {visibleApplications.map((application) => (
                    <ApplicationCard
                      key={application.user_id}
                      application={application}
                      busy={busyKey === application.user_id}
                      documentUrls={documentUrls}
                      loadingDocument={loadingDocument}
                      rejectionReason={applicationReasons[application.user_id] ?? ''}
                      onRejectionReasonChange={(value) => setApplicationReasons((current) => ({ ...current, [application.user_id]: value }))}
                      onReview={(decision) => performAction(
                        application.user_id,
                        `${accountTypeLabels[application.account_type]} application ${decision}.`,
                        () => reviewAdminApplication(application.user_id, decision, applicationReasons[application.user_id] ?? ''),
                      )}
                      onPrepareDocument={prepareDocument}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border-[1.5px] border-dashed border-line bg-white p-8 text-center">
                  <h3 className="text-base font-extrabold text-brand-900">No matching applications</h3>
                  <p className="mt-2 text-sm text-muted">Try another status or search term.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'errands' && (
            <div>
              <NotConnectedCard
                title="Quotes and dispatch are unavailable"
                description="Only zone review is available. Runner offers remain blocked until quotes, customer approval, verified payment and server-side dispatch are implemented."
              />
              <div className="mt-4 mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
                <Input
                  label="Search errand requests"
                  placeholder="Reference, customer or description"
                  value={errandSearch}
                  onChange={(event) => setErrandSearch(event.target.value)}
                />
                <label className="flex flex-col gap-1.5 text-[13px] font-bold text-brand-900">
                  Zone review status
                  <select
                    value={zoneFilter}
                    onChange={(event) => setZoneFilter(event.target.value)}
                    className="min-h-[52px] rounded-2xl border-[1.5px] border-line bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="all">All requests</option>
                  </select>
                </label>
              </div>
              {visibleErrands.length ? (
                <div className="grid gap-3 lg:grid-cols-2">
                  {visibleErrands.map((request) => (
                    <ErrandCard
                      key={request.id}
                      request={request}
                      busy={busyKey === request.id}
                      reason={zoneReasons[request.id] ?? ''}
                      onReasonChange={(value) => setZoneReasons((current) => ({ ...current, [request.id]: value }))}
                      onReview={(status) => performAction(
                        request.id,
                        `Zone review ${status} for ${request.reference}.`,
                        () => setAdminZoneReview(request.id, status, zoneReasons[request.id] ?? ''),
                      )}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border-[1.5px] border-dashed border-line bg-white p-8 text-center">
                  <h3 className="text-base font-extrabold text-brand-900">No matching requests</h3>
                  <p className="mt-2 text-sm text-muted">Try another zone status or search term.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'access' && (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <section className="rounded-2xl border-[1.5px] border-line bg-white p-5">
                <h3 className="text-base font-extrabold text-brand-900">Grant admin access</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Add an existing, email-confirmed OJAH account. This does not create a user account.
                </p>
                <form
                  className="mt-4 flex flex-col gap-3"
                  onSubmit={(event) => {
                    event.preventDefault()
                    void performAction(
                      'add-admin',
                      'Admin access granted.',
                      async () => {
                        await addAdminUser(newAdminEmail)
                        setNewAdminEmail('')
                      },
                    )
                  }}
                >
                  <Input
                    label="Account email"
                    type="email"
                    autoComplete="email"
                    required
                    value={newAdminEmail}
                    onChange={(event) => setNewAdminEmail(event.target.value)}
                    hint="The account must already exist and have a confirmed email."
                  />
                  <Button type="submit" disabled={busyKey === 'add-admin' || !newAdminEmail.trim()}>
                    {busyKey === 'add-admin' ? 'Adding administrator…' : 'Grant admin access'}
                  </Button>
                </form>
                <p className="mt-4 rounded-xl bg-accent-100 p-3 text-xs leading-relaxed text-brand-900">
                  Admin access grants permission to review sensitive identity documents and customer request details.
                </p>
              </section>

              <section className="rounded-2xl border-[1.5px] border-line bg-white p-5">
                <h3 className="text-base font-extrabold text-brand-900">Administrators</h3>
                <p className="mt-1 text-sm text-muted">The first administrator must be added by a trusted operator in Supabase.</p>
                <div className="mt-4 flex flex-col gap-3">
                  {admins.map((administrator) => (
                    <div key={administrator.user_id} className="flex flex-col gap-3 rounded-xl bg-ground p-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold text-ink">{administrator.email ?? administrator.user_id}</p>
                        <p className="mt-1 text-xs text-muted">
                          Added {new Date(administrator.added_at).toLocaleDateString()}
                          {administrator.added_by_email ? ` by ${administrator.added_by_email}` : ' during secure setup'}
                        </p>
                      </div>
                      {administrator.user_id === userId ? (
                        <StatusBadge tone="success">You</StatusBadge>
                      ) : confirmRemoveId === administrator.user_id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyKey === administrator.user_id}
                            onClick={() => performAction(
                              administrator.user_id,
                              'Admin access removed.',
                              () => removeAdminUser(administrator.user_id),
                            )}
                            className="min-h-10 rounded-xl bg-danger px-3 text-xs font-bold text-white disabled:opacity-60"
                          >
                            Confirm removal
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId('')}
                            className="min-h-10 rounded-xl px-3 text-xs font-bold text-brand-900"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={admins.length <= 1 || busyKey !== ''}
                          onClick={() => setConfirmRemoveId(administrator.user_id)}
                        >
                          Remove access
                        </Button>
                      )}
                    </div>
                  ))}
                  {!admins.length && <p className="text-sm text-muted">No administrator accounts were returned.</p>}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  You can’t remove your own access, and the server prevents removing the last administrator.
                </p>
              </section>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
