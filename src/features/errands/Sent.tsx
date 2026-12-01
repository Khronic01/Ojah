import { Link, useLocation } from 'react-router-dom'
import { Icon } from '../../components/Icon'

export function Sent() {
  const reference = (useLocation().state as { reference?: string } | null)?.reference
  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pt-12 pb-6">
      <div className="flex flex-col items-center gap-3.5 text-center">
        <div className="flex size-[84px] items-center justify-center rounded-full bg-brand-900 text-accent">
          <Icon name="check" size={40} />
        </div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Request saved</h1>
        <p className="max-w-64 text-[13px] leading-snug text-muted">
          Your request is stored for manual review. {reference && <>Reference <b className="text-ink">{reference}</b>.</>}
        </p>
      </div>
      <section className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-line bg-white p-4" aria-label="What happens next">
        <h2 className="text-sm font-extrabold">Current status</h2>
        <p className="text-[13px] leading-snug text-muted">Service-zone review is pending. This project does not yet include an operations queue, customer updates, quotes, or runner dispatch.</p>
      </section>
      <div className="mt-auto flex flex-col gap-2.5">
        <Link to="/" className="flex min-h-14 items-center justify-center rounded-2xl bg-accent text-base font-extrabold">Back to home</Link>
      </div>
    </main>
  )
}
