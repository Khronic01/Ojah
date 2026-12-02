import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/ojah-logo.png'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { useDraft } from '../features/errands/draft'
import type { Category } from '../features/errands/types'

const services: {
  category: Category
  label: string
  description: string
  example: string
  icon: IconName
}[] = [
  {
    category: 'shopping',
    label: 'Shopping errands',
    description: 'Market and shop shopping requests.',
    example: 'Groceries from the market',
    icon: 'basket',
  },
  {
    category: 'pickup',
    label: 'Pickup and drop-off',
    description: 'Requests to collect and deliver an item.',
    example: 'Pick up a package',
    icon: 'package',
  },
  {
    category: 'personal',
    label: 'Personal errands',
    description: 'Everyday tasks that need an extra hand.',
    example: 'Run a personal errand',
    icon: 'pin',
  },
  {
    category: 'business',
    label: 'Business errands',
    description: 'Errand requests for local businesses.',
    example: 'Help with a business task',
    icon: 'briefcase',
  },
  {
    category: 'other',
    label: 'Something else',
    description: 'Describe a task that does not fit the other types.',
    example: '',
    icon: 'sparkle',
  },
]

const steps = [
  {
    number: '01',
    title: 'Choose a service',
    description: 'Pick an errand type or describe what you need.',
    icon: 'list',
  },
  {
    number: '02',
    title: 'Review your request',
    description: 'Check the details and delivery information before you submit.',
    icon: 'check',
  },
  {
    number: '03',
    title: 'Your request is recorded',
    description: 'Service follow-up, quotes, and delivery updates are not available yet.',
    icon: 'activity',
  },
] satisfies { number: string; title: string; description: string; icon: IconName }[]

export function Home() {
  const { update } = useDraft()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [activeServiceIndex, setActiveServiceIndex] = useState(0)
  const activeService = services[activeServiceIndex]

  function start(patch: { description?: string; category?: Category }) {
    update(patch)
    navigate('/request/details')
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    start({
      category: activeService.category,
      description: text.trim() || activeService.example,
    })
  }

  function moveService(direction: number) {
    setActiveServiceIndex((index) => (index + direction + services.length) % services.length)
  }

  return (
    <>
      <header className="home-enter mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-4 pb-3 md:hidden">
        <img src={logo} alt="OJAH, Every Market, One Place" className="h-[50px] w-auto" />
        <Link
          to="/account"
          aria-label="Account"
          className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line bg-white text-brand-900 transition-transform hover:scale-105 active:scale-95"
        >
          <Icon name="user" size={20} />
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 pb-10 md:gap-14 md:px-8 md:pt-8 md:pb-16">
        <section
          aria-labelledby="hero"
          className="home-hero home-enter relative grid overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white md:min-h-[490px] md:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] md:items-center md:gap-8 md:p-10 lg:p-14"
        >
          <div className="relative z-10 flex flex-col items-start gap-4 md:gap-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/90">
              <span className="size-2 rounded-full bg-accent" />
              EVERY MARKET, ONE PLACE
            </p>
            <div>
              <p className="mb-2 text-sm font-bold text-accent md:text-base">Welcome to OJAH</p>
              <h1 id="hero" className="max-w-[13ch] text-[34px] leading-[1.08] font-extrabold tracking-tight md:text-5xl lg:text-[56px]">
                Make room for what matters.
              </h1>
              <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-white/80 md:text-base">
                OJAH is being built for Lagos Mainland, bringing everyday errand requests and local-market discovery together in one place.
              </p>
            </div>

            <form onSubmit={onSubmit} className="flex w-full max-w-xl flex-col gap-3">
              <div className="home-motion flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 text-brand-900 transition-shadow focus-within:ring-2 focus-within:ring-accent">
                <Icon name="sparkle" size={20} className="shrink-0 text-accent" />
                <label htmlFor="describe" className="sr-only">Describe your errand</label>
                <input
                  id="describe"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="What do you need help with?"
                  className="min-h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-muted"
                />
              </div>
              <button
                type="submit"
                className="home-motion flex min-h-14 items-center justify-between rounded-[18px] bg-accent py-0 pr-2 pl-5 text-base font-extrabold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Start this errand
                <span className="flex size-[42px] items-center justify-center rounded-[14px] bg-ink text-accent">
                  <Icon name="arrow" size={20} />
                </span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {services.slice(0, 3).map((service) => (
                <button
                  key={service.category}
                  type="button"
                  aria-pressed={activeService.category === service.category}
                  onClick={() => setActiveServiceIndex(services.indexOf(service))}
                  className={`home-motion flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                    activeService.category === service.category
                      ? 'border-accent bg-accent text-ink'
                      : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon name={service.icon} size={16} className={activeService.category === service.category ? 'text-ink' : 'text-accent'} />
                  {service.label}
                </button>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">Selected service: {activeService.label}</p>
          </div>

          <div className="home-illustration relative mx-auto mt-7 flex min-h-[280px] w-full max-w-[390px] flex-col items-center justify-center md:mt-0 md:min-h-[370px]">
            <div className="home-orbit absolute size-[220px] rounded-full border border-white/15 md:size-[320px]" />
            <div className="absolute size-[170px] rounded-full bg-white/5 md:size-[250px]" />
            <div
              id="service-preview"
              aria-live="polite"
              className="home-preview-card relative z-10 w-[min(100%,290px)] rounded-[26px] border border-white/50 bg-white p-5 text-ink shadow-2xl shadow-black/20 md:w-[310px] md:p-6"
            >
              <div key={activeService.category} className="home-preview-content">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                  <Icon name={activeService.icon} size={27} />
                </span>
                <p className="mt-4 text-[11px] font-extrabold tracking-[0.12em] text-brand-900">OJAH SERVICE</p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">{activeService.label}</h2>
                <p id="service-preview-description" className="mt-2 min-h-10 text-sm leading-relaxed text-muted">
                  {activeService.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <button
                  type="button"
                  aria-label="Show previous service"
                  aria-controls="service-preview"
                  onClick={() => moveService(-1)}
                  className="flex size-10 items-center justify-center rounded-full border border-line text-brand-900 transition-colors hover:bg-brand-100"
                >
                  <Icon name="back" size={19} />
                </button>
                <output aria-live="polite" aria-label="Selected service" className="text-xs font-bold text-muted">
                  {String(activeServiceIndex + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                </output>
                <button
                  type="button"
                  aria-label="Show next service"
                  aria-controls="service-preview"
                  onClick={() => moveService(1)}
                  className="flex size-10 items-center justify-center rounded-full border border-line text-brand-900 transition-colors hover:bg-brand-100"
                >
                  <Icon name="chevron" size={19} />
                </button>
              </div>
            </div>
            <div aria-hidden="true" className="home-float-card absolute top-[7%] left-[2%] hidden items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 text-ink shadow-lg md:flex md:px-4 md:py-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                <Icon name="basket" size={19} />
              </span>
              <span className="text-xs font-bold md:text-sm">Market errands</span>
            </div>
            <div aria-hidden="true" className="home-float-card home-float-card-delay absolute right-[1%] bottom-[7%] hidden items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 text-ink shadow-lg md:flex md:px-4 md:py-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent-100 text-[#a84300]">
                <Icon name="package" size={19} />
              </span>
              <span className="text-xs font-bold md:text-sm">Pickups &amp; more</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="services-heading" className="home-section home-enter home-enter-delay-2">
          <div className="mb-5 flex flex-col gap-2 md:mb-7 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">HOW WE CAN HELP</p>
              <h2 id="services-heading" className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
                Everyday tasks, all in one place.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-muted">
              Choose a request type to start. You can review and edit the details before submitting.
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {services.map((service, index) => (
              <li key={service.category} className="home-service-card" style={{ animationDelay: `${index * 65}ms` }}>
                <button
                  type="button"
                  onClick={() => start({ category: service.category })}
                  className="home-motion group flex min-h-[164px] w-full flex-col items-start rounded-[22px] border-[1.5px] border-line bg-white p-4 text-left transition-all hover:-translate-y-1 hover:border-brand-900 hover:shadow-md md:min-h-[188px] md:p-5"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-900 transition-colors group-hover:bg-brand-900 group-hover:text-white">
                    <Icon name={service.icon} size={23} />
                  </span>
                  <span className="mt-4 text-sm font-extrabold">{service.label}</span>
                  <span className="mt-1.5 text-xs leading-relaxed text-muted">{service.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-heading" className="grid gap-5 rounded-[26px] border-[1.5px] border-line bg-white p-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-12 md:p-9">
          <div>
            <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">ABOUT OJAH</p>
            <h2 id="about-heading" className="mt-2 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">
              A simpler starting point for local errands.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted md:text-base">
            OJAH is being built to connect errand requests with local-market discovery. Tell us what you need, choose the right category, and keep the details together in one place. This is an early step toward that experience.
          </p>
        </section>

        <section aria-labelledby="steps-heading" className="home-section">
          <div className="mb-5">
            <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">THE REQUEST FLOW</p>
            <h2 id="steps-heading" className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
              Clear steps from the start.
            </h2>
          </div>
          <ol className="grid gap-3 md:grid-cols-3 md:gap-5">
            {steps.map((step, index) => (
              <li key={step.number} className="home-step-card rounded-[22px] border-[1.5px] border-line bg-white p-5 md:p-6" style={{ animationDelay: `${index * 90}ms` }}>
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                    <Icon name={step.icon} size={21} />
                  </span>
                  <span className="text-sm font-extrabold text-muted/60">{step.number}</span>
                </div>
                <h3 className="mt-5 text-base font-extrabold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="market-heading" className="home-market relative overflow-hidden rounded-[26px] bg-accent-100 p-5 md:flex md:items-center md:justify-between md:gap-8 md:px-9 md:py-8">
          <div className="relative z-10 flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#a84300]">
              <Icon name="store" size={24} />
            </span>
            <div>
              <p className="text-xs font-extrabold tracking-[0.12em] text-[#7b3b00]">SAMPLE MARKETPLACE</p>
              <h2 id="market-heading" className="mt-1 text-lg font-extrabold md:text-xl">Discover local businesses and sample products.</h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5a2b00]">
                Browse sample vendor listings and prices. Orders and live business profiles are not available yet.
              </p>
            </div>
          </div>
          <Link
            to="/market"
            className="relative z-10 mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-900 px-5 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5 md:mt-0 md:w-auto md:shrink-0"
          >
            Explore the marketplace <Icon name="arrow" size={18} />
          </Link>
          <span aria-hidden="true" className="home-market-orbit absolute -right-10 -bottom-24 size-64 rounded-full border-[24px] border-white/35" />
        </section>

        <section aria-labelledby="closing-heading" className="home-closing flex flex-col items-center gap-4 rounded-[26px] bg-brand-900 px-5 py-8 text-center text-white md:px-10 md:py-12">
          <p className="text-xs font-extrabold tracking-[0.14em] text-accent">EVERY MARKET, ONE PLACE</p>
          <h2 id="closing-heading" className="max-w-[18ch] text-2xl font-extrabold tracking-tight md:text-3xl">
            Start with the errand on your mind.
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-white/80">
            Tell us what you need and review your request before submitting. Service follow-up and delivery updates are not available yet.
          </p>
          <Link
            to="/request/details"
            className="home-motion mt-1 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-extrabold text-ink transition-transform hover:-translate-y-0.5"
          >
            Start an errand request <Icon name="arrow" size={18} />
          </Link>
        </section>
      </main>
    </>
  )
}
