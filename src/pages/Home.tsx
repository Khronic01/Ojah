import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/ojah-logo.png'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { useDraft } from '../features/errands/draft'
import type { Category } from '../features/errands/types'

const quickStart: { category: Category; label: string; icon: IconName }[] = [
  { category: 'shopping', label: 'Shopping', icon: 'basket' },
  { category: 'pickup', label: 'Pickup and drop-off', icon: 'package' },
  { category: 'personal', label: 'Personal errand', icon: 'pin' },
  { category: 'business', label: 'Business', icon: 'briefcase' },
]

export function Home() {
  const { update } = useDraft()
  const navigate = useNavigate()
  const [text, setText] = useState('')

  function start(patch: { description?: string; category?: Category }) {
    update(patch)
    navigate('/request/details')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    start({ description: text.trim() })
  }

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4 pb-3">
        <img src={logo} alt="OJAH, Every Market, One Place" className="h-[50px] w-auto" />
        <Link to="/account" aria-label="Account" className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line bg-white text-base font-extrabold text-brand-900">N</Link>
      </header>
      <p className="mx-5 mb-3 rounded-xl bg-accent-100 px-3 py-2 text-center text-xs font-semibold text-[#5a2b00]">
        Preview website · Requests are not sent to OJAH yet.
      </p>

      <section aria-labelledby="hero" className="relative mx-4 flex flex-col gap-3.5 overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white">
        <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden="true" className="absolute -right-1.5 top-3.5">
          <rect x="2" y="30" width="46" height="7" rx="3.5" fill="#f87000" />
          <rect x="14" y="46" width="34" height="7" rx="3.5" fill="#f87000" opacity=".8" />
          <rect x="26" y="62" width="22" height="7" rx="3.5" fill="#f87000" opacity=".6" />
          <circle cx="96" cy="50" r="38" fill="#fff" />
          <path d="M96 74s15-11 15-24a15 15 0 1 0-30 0c0 13 15 24 15 24z" fill="#f87000" />
          <circle cx="96" cy="50" r="6" fill="#fff" />
        </svg>
        <p className="relative text-xs font-semibold text-[#d4ead8]">EVERY MARKET, ONE PLACE</p>
        <p className="relative mt-7 text-sm font-bold text-accent">Welcome to OJAH</p>
        <h1 id="hero" className="relative -mt-1.5 max-w-65 text-[31px] leading-[1.1] font-extrabold tracking-tight">What can we run for you today?</h1>
        <form onSubmit={onSubmit} className="relative flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-white px-3.5 text-brand-900">
          <Icon name="sparkle" size={20} className="shrink-0 text-accent" />
          <label htmlFor="describe" className="sr-only">Describe your errand</label>
          <input id="describe" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us what you need done..." className="min-h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-muted" />
        </form>
        <div className="relative flex flex-col gap-2">
          <p className="text-[11px] font-bold tracking-wide text-[#d4ead8]">Suggested this afternoon</p>
          <div className="flex flex-wrap gap-2">
            {['Groceries from the market', 'Pick up a package'].map((s) => (
              <button key={s} type="button" onClick={() => start({ description: s })} className="min-h-11 rounded-full border border-white/25 bg-white/12 px-3.5 text-[13px] font-semibold">{s}</button>
            ))}
          </div>
        </div>
        <p className="relative text-xs leading-snug text-[#d4ead8]">We turn it into a request you can review and edit.</p>
        <button type="button" onClick={() => start({ description: text.trim() })} className="relative mt-1 flex min-h-14 items-center justify-between rounded-[18px] bg-accent py-0 pr-2 pl-5 text-base font-extrabold text-ink">
          Request an errand
          <span className="flex size-[42px] items-center justify-center rounded-[14px] bg-ink text-accent"><Icon name="arrow" size={20} /></span>
        </button>
      </section>

      <section aria-labelledby="quick" className="mt-5 flex flex-col gap-3">
        <h2 id="quick" className="px-5 text-base font-extrabold">Quick start</h2>
        <ul className="flex gap-2.5 overflow-x-auto px-4 pb-1.5">
          {quickStart.map((q) => (
            <li key={q.category} className="shrink-0">
              <button type="button" onClick={() => start({ category: q.category })} className="flex h-full w-29 flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-white p-3.5 text-left">
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-brand-100 text-brand-900"><Icon name={q.icon} /></span>
                <span className="text-[13px] font-bold">{q.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works" className="mx-4 mt-3 rounded-[22px] border-[1.5px] border-line bg-white p-4">
        <h2 id="how-it-works" className="text-[15px] font-extrabold">Simple from start to finish</h2>
        <ol className="mt-3 flex flex-col gap-3">
          {[
            'Tell us what you need',
            'Review your request and delivery details',
            'Approve your quote before you pay',
          ].map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-[13px] font-medium">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-900">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <Link to="/market" className="mx-4 mt-3 flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-line bg-white p-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-100 text-[#a84300]"><Icon name="store" size={24} /></span>
        <span className="flex-1">
          <span className="block text-[15px] font-bold">Marketplace</span>
          <span className="mt-0.5 block text-xs text-muted">Local businesses, vendors, and their products</span>
        </span>
        <Icon name="chevron" size={20} className="text-muted" />
      </Link>
    </>
  )
}
