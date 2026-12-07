import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 py-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-[22px] bg-brand-100 text-brand-900">
        <Icon name="sparkle" size={30} />
      </div>
      <div>
        <p className="text-xs font-extrabold tracking-[0.16em] text-muted">COMING SOON</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{title}</h1>
      </div>
      <p className="max-w-72 text-sm leading-relaxed text-muted">{description}</p>
      <Link to="/request/details" className="mt-2 flex min-h-12 items-center justify-center rounded-2xl bg-accent px-6 text-sm font-extrabold text-ink">
        Start an errand
      </Link>
      <Link to="/app" className="flex min-h-11 items-center text-sm font-bold text-brand-900">
        Back to the app
      </Link>
    </main>
  )
}
