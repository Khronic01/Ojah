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
  { category: 'personal', label: 'Personal errands', icon: 'pin' },
  { category: 'business', label: 'Business', icon: 'briefcase' },
  { category: 'other', label: 'Other', icon: 'sparkle' },
]

const suggestions: { label: string; description: string; category: Category }[] = [
  { label: 'Buy groceries', description: 'Groceries from the market', category: 'shopping' },
  { label: 'Pick up a package', description: 'Pick up a package', category: 'pickup' },
  { label: 'Run a personal errand', description: 'Personal errand', category: 'personal' },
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
      <header className="home-enter flex items-center justify-between px-5 pt-4 pb-3">
        <img src={logo} alt="OJAH, Every Market, One Place" className="h-[50px] w-auto" />
        <Link to="/account" aria-label="Account" className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line bg-white text-brand-900 transition-transform hover:scale-105 active:scale-95">
          <Icon name="user" size={20} />
        </Link>
      </header>
      <p role="status" className="home-enter home-enter-delay-1 mx-5 mb-3 rounded-xl bg-accent-100 px-3 py-2 text-center text-xs font-semibold text-[#5a2b00]">
        Test project · Errand requests are saved to Supabase for manual review.
      </p>

      <section aria-labelledby="hero" className="home-enter home-enter-delay-2 relative mx-4 flex flex-col gap-3.5 overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white">
        <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden="true" className="home-pin absolute -right-1.5 top-3.5">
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
        <form onSubmit={onSubmit} className="relative flex flex-col gap-3.5">
          <div className="home-motion flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-white px-3.5 text-brand-900 transition-shadow focus-within:ring-2 focus-within:ring-accent">
            <Icon name="sparkle" size={20} className="shrink-0 text-accent" />
            <label htmlFor="describe" className="sr-only">Describe your errand</label>
            <input id="describe" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us what you need done..." className="min-h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-muted" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold tracking-wide text-[#d4ead8]">Try a common errand</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  onClick={() => start({ description: suggestion.description, category: suggestion.category })}
                  className="home-motion min-h-11 rounded-full border border-white/25 bg-white/10 px-3.5 text-[13px] font-semibold transition-colors hover:bg-white/20 active:scale-[0.98]"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs leading-snug text-[#d4ead8]">We turn it into a request you can review and edit.</p>
          <button type="submit" className="home-motion flex min-h-14 items-center justify-between rounded-[18px] bg-accent py-0 pr-2 pl-5 text-base font-extrabold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
            Request an errand
            <span className="flex size-[42px] items-center justify-center rounded-[14px] bg-ink text-accent"><Icon name="arrow" size={20} /></span>
          </button>
        </form>
      </section>

      <section aria-labelledby="quick" className="home-enter home-enter-delay-3 mt-5 flex flex-col gap-3">
        <h2 id="quick" className="px-5 text-base font-extrabold">Quick start</h2>
        <ul className="flex gap-2.5 overflow-x-auto px-4 pb-1.5">
          {quickStart.map((item, index) => (
            <li key={item.category} className="home-quick-card shrink-0" style={{ animationDelay: `${index * 65}ms` }}>
              <button
                type="button"
                onClick={() => start({ category: item.category })}
                className="home-motion group flex min-h-[124px] w-29 flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-white p-3.5 text-left transition-all hover:-translate-y-1 hover:border-brand-900 hover:shadow-sm active:scale-[0.98]"
              >
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-brand-100 text-brand-900 transition-colors group-hover:bg-brand-900 group-hover:text-white">
                  <Icon name={item.icon} />
                </span>
                <span className="text-[13px] font-bold">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works" className="home-enter home-enter-delay-4 mx-4 mt-3 rounded-[22px] border-[1.5px] border-line bg-white p-4">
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

      <Link to="/market" className="home-enter home-enter-delay-4 mx-4 mt-3 flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-brand-900 hover:shadow-sm">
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
