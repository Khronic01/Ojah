import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { useDraft } from '../features/errands/draft'
import { emptyDraft } from '../features/errands/types'
import type { Category } from '../features/errands/types'

const requestTypes: {
  category: Category
  title: string
  description: string
  icon: IconName
}[] = [
  {
    category: 'shopping',
    title: 'Market shopping',
    description: 'Get items from a market or shop.',
    icon: 'basket',
  },
  {
    category: 'pickup',
    title: 'Pickup and drop-off',
    description: 'Arrange a pickup and delivery.',
    icon: 'package',
  },
  {
    category: 'personal',
    title: 'Personal errand',
    description: 'Get help with an everyday task.',
    icon: 'user',
  },
  {
    category: 'business',
    title: 'Business errand',
    description: 'Request help with a business task.',
    icon: 'briefcase',
  },
  {
    category: 'other',
    title: 'Something else',
    description: 'Tell us what you need done.',
    icon: 'sparkle',
  },
]

export function Errands() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const [startingNew, setStartingNew] = useState(false)
  const hasDraft = Boolean(
    draft.description.trim()
    || draft.shop.trim()
    || draft.budget.trim()
    || draft.address.trim()
    || draft.landmark.trim()
    || draft.scheduledFor.trim(),
  )

  function startRequest(category: Category) {
    update({ ...emptyDraft, category })
    navigate('/request/details')
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-10 sm:px-6 md:px-8 md:pt-8">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4 md:mb-7">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand-900">Your OJAH errands</p>
          <h1 className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight text-ink md:text-3xl">
            Your errands
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
            Start a request or pick up where you left off.
          </p>
        </div>
        {hasDraft && !startingNew && (
          <Link
            to="/request/details"
            className="hidden min-h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-extrabold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 sm:inline-flex"
          >
            Continue your draft <Icon name="arrow" size={18} />
          </Link>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)] lg:gap-5">
        <section className="relative isolate overflow-hidden rounded-[26px] bg-brand-900 p-5 text-white md:p-7 lg:p-8" aria-labelledby="errand-intro-title">
          <span aria-hidden="true" className="absolute -top-20 -right-12 -z-10 size-56 rounded-full border-[28px] border-white/[0.06]" />
          <span aria-hidden="true" className="absolute -right-5 -bottom-24 -z-10 size-48 rounded-full bg-white/[0.04]" />
          <div className="relative grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(210px,0.8fr)] md:items-center md:gap-8">
            <div className="max-w-xl">
              <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-white/90">
                <Icon name="sparkle" size={16} />
                A simpler way to get things done
              </span>
              <h2 id="errand-intro-title" className="mt-4 max-w-[16ch] text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">
                What can we help you take care of?
              </h2>
              <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-white/80">
                Choose an errand type, share the details, and review your request before sending it.
              </p>
              {hasDraft && !startingNew ? (
                <Link
                  to="/request/details"
                  className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-extrabold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:hidden"
                >
                  Continue your draft <Icon name="arrow" size={18} />
                </Link>
              ) : (
                <a
                  href="#request-types"
                  className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-extrabold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Choose an errand type <Icon name="arrow" size={18} />
                </a>
              )}
            </div>

            <ol className="grid gap-2.5" aria-label="Request steps">
              {[
                ['01', 'Describe your errand'],
                ['02', 'Add where and when'],
                ['03', 'Review before sending'],
              ].map(([number, label]) => (
                <li key={number} className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.08] px-3.5 py-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-brand-900">
                    {number}
                  </span>
                  <span className="text-sm font-bold text-white">{label}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <aside className="flex flex-col justify-between gap-4 rounded-[26px] border-[1.5px] border-line bg-white p-5 md:p-6" aria-labelledby="activity-title">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                <Icon name="list" size={21} />
              </span>
              <div>
                <h2 id="activity-title" className="text-base font-extrabold text-ink">Request activity</h2>
                <p className="mt-0.5 text-xs font-semibold text-muted">Your requests, in one place</p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-ground p-4">
              <p className="text-sm font-bold text-brand-900">Live request history isn’t connected yet.</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Submitted errands and status updates will appear here when tracking is available.
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            You can start a request below. Sending it requires an approved customer account.
          </p>
        </aside>
      </div>

      <section id="request-types" className="mt-7 scroll-mt-24 md:mt-9" aria-labelledby="request-types-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="request-types-title" className="text-lg font-extrabold text-brand-900 md:text-xl">
              What do you need help with?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Pick a starting point. You can add or change details next.
            </p>
          </div>
        </div>

        {hasDraft && !startingNew && (
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border-[1.5px] border-accent/30 bg-accent-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-900">
                <Icon name="package" size={20} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-brand-900">You have a request draft</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Your unfinished request is saved for this session.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/request/details"
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-900 px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Continue draft <Icon name="arrow" size={17} />
              </Link>
              <button
                type="button"
                onClick={() => setStartingNew(true)}
                className="min-h-11 rounded-xl border border-brand-900/20 bg-white px-4 text-sm font-bold text-brand-900 transition-colors hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Start a new errand
              </button>
            </div>
          </div>
        )}

        {hasDraft && startingNew && (
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border-[1.5px] border-accent/30 bg-accent-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className="text-sm leading-relaxed text-brand-900">
              Starting a new errand will replace your current draft.
            </p>
            <button
              type="button"
              onClick={() => setStartingNew(false)}
              className="min-h-11 shrink-0 rounded-xl border border-brand-900/20 bg-white px-4 text-sm font-bold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
            >
              Keep my draft
            </button>
          </div>
        )}

        {(!hasDraft || startingNew) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {requestTypes.map((requestType) => (
              <button
                key={requestType.category}
                type="button"
                onClick={() => startRequest(requestType.category)}
                className="group flex min-h-36 items-start gap-3 rounded-[20px] border-[1.5px] border-line bg-white p-4 text-left transition-colors hover:border-brand-900/40 hover:bg-brand-100/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 sm:p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-900 transition-colors group-hover:bg-white">
                  <Icon name={requestType.icon} size={21} />
                </span>
                <span className="flex min-h-24 min-w-0 flex-1 flex-col">
                  <span className="text-sm font-extrabold text-ink">{requestType.title}</span>
                  <span className="mt-1 text-xs leading-relaxed text-muted">{requestType.description}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-extrabold text-brand-900">
                    Start this request
                    <Icon name="arrow" size={15} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
