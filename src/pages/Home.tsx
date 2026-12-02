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
      <header className="home-enter mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-4 pb-3 md:hidden">
        <img src={logo} alt="OJAH, Every Market, One Place" className="h-[50px] w-auto" />
        <Link to="/account" aria-label="Account" className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line bg-white text-brand-900 transition-transform hover:scale-105 active:scale-95">
          <Icon name="user" size={20} />
        </Link>
      </header>
      <p role="status" className="home-enter home-enter-delay-1 mx-auto mb-3 w-[calc(100%-2.5rem)] max-w-7xl rounded-xl bg-accent-100 px-3 py-2 text-center text-xs font-semibold text-[#5a2b00] md:mt-6 md:mb-5 md:px-5 md:py-3 md:text-sm">
        Test project · Errand requests are saved to Supabase for manual review.
      </p>

      <main className="home-content mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pb-8 md:grid md:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)] md:items-start md:gap-6 md:px-8 md:pb-12">
      <section aria-labelledby="hero" className="home-hero home-enter home-enter-delay-2 relative mx-0 flex flex-col gap-3.5 overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white md:min-h-[590px] md:justify-center md:gap-5 md:p-10">
        <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden="true" className="home-pin absolute -right-1.5 top-3.5">
          <rect x="2" y="30" width="46" height="7" rx="3.5" fill="#f87000" />
          <rect x="14" y="46" width="34" height="7" rx="3.5" fill="#f87000" opacity=".8" />
          <rect x="26" y="62" width="22" height="7" rx="3.5" fill="#f87000" opacity=".6" />
          <circle cx="96" cy="50" r="38" fill="#fff" />
          <path d="M96 74s15-11 15-24a15 15 0 1 0-30 0c0 13 15 24 15 24z" fill="#f87000" />
          <circle cx="96" cy="50" r="6" fill="#fff" />
        </svg>
        <p className="relative text-xs font-semibold text-[#d4ead8]">EVERY MARKET, ONE PLACE</p>
        <p className="relative mt-7 text-sm font-bold text-accent md:mt-0 md:text-base">Welcome to OJAH</p>
        <h1 id="hero" className="relative -mt-1.5 max-w-65 text-[31px] leading-[1.1] font-extrabold tracking-tight md:mt-0 md:max-w-[12ch] md:text-5xl">What can we run for you today?</h1>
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

      <section aria-labelledby="quick" className="home-quick home-enter home-enter-delay-3 mt-1 flex flex-col gap-3 md:mt-0 md:rounded-[24px] md:border-[1.5px] md:border-line md:bg-white md:p-5">
        <h2 id="quick" className="px-5 text-base font-extrabold">Quick start</h2>
        <ul className="home-quick-list flex gap-2.5 overflow-x-auto px-4 pb-1.5 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
          {quickStart.map((item, index) => (
            <li key={item.category} className="home-quick-card shrink-0" style={{ animationDelay: `${index * 65}ms` }}>
              <button
                type="button"
                onClick={() => start({ category: item.category })}
                className="home-motion group flex min-h-[124px] w-29 flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-white p-3.5 text-left transition-all hover:-translate-y-1 hover:border-brand-900 hover:shadow-sm active:scale-[0.98] md:min-h-[112px] md:w-full md:p-4"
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

      <section aria-labelledby="how-it-works" className="home-how home-enter home-enter-delay-4 mx-0 mt-0 rounded-[22px] border-[1.5px] border-line bg-white p-4 md:p-5">
        <h2 id="how-it-works" className="text-[15px] font-extrabold">Simple from start to finish</h2>
        <ol className="mt-3 flex flex-col gap-3 md:grid md:grid-cols-3 md:gap-5">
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

      <Link to="/market" className="home-market home-enter home-enter-delay-4 mx-0 mt-0 flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-brand-900 hover:shadow-sm md:px-6 md:py-5">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-100 text-[#a84300]"><Icon name="store" size={24} /></span>
        <span className="flex-1">
          <span className="block text-[15px] font-bold">Marketplace</span>
          <span className="mt-0.5 block text-xs text-muted">Local businesses, vendors, and their products</span>
        </span>
        <Icon name="chevron" size={20} className="text-muted" />
      </Link>
      </main>
    </>
  )
}
