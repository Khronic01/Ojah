import { Link, useLocation } from 'react-router-dom'
import { Icon } from '../../components/Icon'

const next = ['We check your request', 'You get a quote to approve', 'You pay, then a runner is assigned']

export function Sent() {
  const reference = (useLocation().state as { reference?: string } | null)?.reference
  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pt-12 pb-6">
      <div className="flex flex-col items-center gap-3.5 text-center">
        <div className="flex size-[84px] items-center justify-center rounded-full bg-brand-900 text-accent">
          <Icon name="check" size={40} />
        </div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Request preview complete</h1>
        <p className="max-w-64 text-[13px] leading-snug text-muted">
          This demo does not send requests to OJAH.{reference && <> Demo reference <b className="text-ink">#{reference}</b></>}
        </p>
      </div>
      <section className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-line bg-white p-4" aria-label="What happens next">
        <h2 className="text-sm font-extrabold">What happens next</h2>
        <ol className="flex flex-col gap-3">
          {next.map((t, i) => (
            <li key={t} className="flex items-center gap-3 text-sm">
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-brand-900 text-white' : 'bg-brand-100 text-brand-900'}`}>{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
        <p className="text-[12.5px] leading-snug text-muted">When the live service is available, the OJAH team will review your request and share a quote for your approval.</p>
      </section>
      <div className="mt-auto flex flex-col gap-2.5">
        <Link to="/activity" className="flex min-h-14 items-center justify-center rounded-2xl border-[1.5px] border-line bg-white text-[15px] font-bold">View my request</Link>
        <Link to="/" className="flex min-h-14 items-center justify-center rounded-2xl bg-accent text-base font-extrabold">Back to home</Link>
      </div>
    </main>
  )
}
