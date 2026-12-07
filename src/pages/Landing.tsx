import { Link } from 'react-router-dom'
import logo from '../assets/ojah-logo.png'
import marketShoppingImage from '../assets/errands/market-shopping.webp'
import parcelPickupImage from '../assets/errands/parcel-pickup.webp'
import personalErrandsImage from '../assets/errands/personal-errands.webp'
import businessErrandsImage from '../assets/errands/business-errands.webp'
import { Icon } from '../components/Icon'

const services = [
  {
    title: 'Market shopping',
    detail: 'Share your list and shopping details in one request.',
    image: marketShoppingImage,
    alt: 'Fresh produce at a local market',
  },
  {
    title: 'Pickups and drop-offs',
    detail: 'Organise a collection and destination for an item.',
    image: parcelPickupImage,
    alt: 'A parcel prepared for collection',
  },
  {
    title: 'Personal errands',
    detail: 'Describe an everyday task that needs an extra hand.',
    image: personalErrandsImage,
    alt: 'A person shopping for everyday items',
  },
  {
    title: 'Business errands',
    detail: 'Keep everyday business tasks moving with a clear request.',
    image: businessErrandsImage,
    alt: 'Small business owners working together',
  },
]

const steps = [
  ['01', 'Tell us what you need', 'Choose an errand type and add the important details.'],
  ['02', 'Review your request', 'Check the information and submit it from your OJAH account.'],
  ['03', 'See what happens next', 'Your request is recorded. OJAH is building the review, quote and fulfilment steps.'],
]

export function Landing() {
  return (
    <div className="min-h-dvh overflow-hidden bg-ground text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold"
      >
        Skip to content
      </a>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 md:px-8 md:py-5">
        <Link to="/" aria-label="OJAH home">
          <img src={logo} alt="OJAH, Every Market, One Place" className="h-12 w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          <a href="#services" className="text-sm font-bold text-muted transition-colors hover:text-brand-900">
            What we do
          </a>
          <a href="#how-it-works" className="text-sm font-bold text-muted transition-colors hover:text-brand-900">
            How it works
          </a>
          <a href="#marketplace" className="text-sm font-bold text-muted transition-colors hover:text-brand-900">
            Marketplace
          </a>
        </nav>
        <Link
          to="/app"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-900 px-4 text-sm font-extrabold text-white transition-colors hover:bg-brand-900/90"
        >
          Open the app <Icon name="arrow" size={17} />
        </Link>
      </header>

      <main id="main-content">
        <section className="mx-auto grid w-full max-w-7xl gap-12 px-5 pb-16 pt-8 md:grid-cols-[1.05fr_0.95fr] md:items-center md:px-8 md:pb-24 md:pt-14">
          <div className="relative z-10">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-900/10 bg-white px-3.5 py-2 text-xs font-extrabold text-brand-900">
              <span className="size-2 rounded-full bg-accent" /> Everyday errands, made easier to organise
            </p>
            <h1 className="max-w-[16ch] text-[42px] leading-[1.04] font-extrabold tracking-[-0.045em] text-brand-900 sm:text-5xl md:text-6xl lg:text-[70px]">
              Errands and local markets, all in one place.
            </h1>
            <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-muted md:text-lg">
              OJAH brings everyday errand requests and local-market discovery together. Add the details to your request
              and keep a record you can return to.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/request/details"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-base font-extrabold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Start an errand <Icon name="arrow" size={19} />
              </Link>
              <Link
                to="/market"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-6 text-base font-extrabold text-brand-900 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Explore the marketplace
              </Link>
            </div>
            <p className="mt-4 max-w-[58ch] text-xs leading-relaxed text-muted">
              Focused on Lagos Mainland. Service-area availability is reviewed after a request is submitted.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-[560px] px-2 pb-5 md:py-8">
            <div
              aria-hidden="true"
              className="absolute -right-6 -top-4 size-48 rounded-full bg-accent-100 blur-2xl md:size-64"
            />
            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
              {services.slice(0, 4).map((service, index) => (
                <div
                  key={service.title}
                  className={`relative overflow-hidden rounded-[22px] bg-brand-900 ${index % 2 ? 'mt-7' : ''}`}
                >
                  <img src={service.image} alt={service.alt} className="h-36 w-full object-cover sm:h-52" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-900/95 to-transparent px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
                    <p className="text-xs font-extrabold text-white sm:text-sm">{service.title}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute -bottom-1 left-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2.5 shadow-lg sm:bottom-0 sm:px-4 sm:py-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                <Icon name="activity" size={19} />
              </span>
              <span className="text-xs font-extrabold text-brand-900 sm:text-sm">Your request details, together</span>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-8 bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">WHAT OJAH HELPS WITH</p>
              <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-ink md:text-4xl">
                One place to start with the task on your mind.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
                Choose a request type or describe something different. Add the details so your request has a clear
                starting point.
              </p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <Link
                  key={service.title}
                  to="/errands"
                  className="group overflow-hidden rounded-[22px] border border-line bg-ground transition-[transform,border-color] hover:-translate-y-1 hover:border-brand-900/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
                >
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="flex min-h-44 flex-col p-5">
                    <h3 className="text-base font-extrabold text-brand-900">{service.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{service.detail}</p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-extrabold text-brand-900">
                      Explore errands <Icon name="arrow" size={16} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-line bg-ground p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
              <div>
                <p className="font-extrabold text-ink">Have a different task?</p>
                <p className="mt-1 text-sm text-muted">Choose &quot;Something else&quot; and describe what you need.</p>
              </div>
              <Link
                to="/errands"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-900 px-4 text-sm font-bold text-white sm:mt-0"
              >
                See errand types <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <div>
              <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">HOW IT WORKS</p>
              <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-brand-900 md:text-4xl">
                A clear start for everyday tasks.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
                The OJAH web app helps you put the request together and keep a record you can return to.
              </p>
              <Link
                to="/app"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-900 px-5 text-sm font-extrabold text-white"
              >
                Go to the OJAH app <Icon name="arrow" size={17} />
              </Link>
            </div>
            <ol className="grid gap-3 sm:grid-cols-3">
              {steps.map(([number, title, detail]) => (
                <li key={number} className="rounded-[22px] border border-line bg-white p-5">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-100 text-sm font-extrabold text-brand-900">
                    {number}
                  </span>
                  <h3 className="mt-5 font-extrabold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="marketplace" className="scroll-mt-8 bg-brand-900 py-16 text-white md:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-[1fr_auto] md:items-center md:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold tracking-[0.14em] text-accent">LOCAL MARKETPLACE</p>
              <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight md:text-4xl">
                Discover local businesses as the marketplace grows.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/80 md:text-base">
                OJAH is building a place for customers to explore approved local listings and send an order request to
                one vendor at a time. Product availability and fulfilment are confirmed by the business.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-white/65">
                Listings depend on participating businesses and OJAH approval. Payment and delivery fulfilment are not
                connected yet.
              </p>
            </div>
            <Link
              to="/market"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-extrabold text-ink"
            >
              Visit marketplace <Icon name="arrow" size={17} />
            </Link>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <article className="flex flex-col items-start rounded-[24px] border border-line bg-white p-6 md:p-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
              <Icon name="user" size={23} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-brand-900">For customers</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Create an account, submit errand requests, browse listings and review your recent activity. Customer
              approval is required before submitting requests.
            </p>
            <Link
              to="/account?mode=create"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-extrabold text-brand-900 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
            >
              Create an account <Icon name="arrow" size={16} />
            </Link>
          </article>
          <article className="flex flex-col items-start rounded-[24px] border border-line bg-white p-6 md:p-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-100 text-brand-900">
              <Icon name="store" size={23} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-brand-900">For runners and businesses</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Apply for a runner or business account. OJAH reviews account details before these roles can transact.
              Runner task tools and business listing tools are still in development.
            </p>
            <div className="mt-5 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Link
                to="/account?mode=create&requested_account_type=runner"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-extrabold text-brand-900 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Apply as a runner <Icon name="arrow" size={16} />
              </Link>
              <Link
                to="/account?mode=create&requested_account_type=business"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-extrabold text-ink transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
              >
                Apply as a business <Icon name="arrow" size={16} />
              </Link>
            </div>
          </article>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
          <div className="flex flex-col items-start gap-5 rounded-[28px] bg-accent-100 p-6 sm:flex-row sm:items-center sm:justify-between md:p-10">
            <div>
              <p className="text-xs font-extrabold tracking-[0.14em] text-brand-900">EVERY MARKET, ONE PLACE</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-900 md:text-3xl">
                Start with what you need to get done.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                Open the OJAH app to explore errands, marketplace listings and your account.
              </p>
            </div>
            <Link
              to="/app"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-brand-900 px-5 text-sm font-extrabold text-white"
            >
              Explore OJAH <Icon name="arrow" size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <Link to="/" aria-label="OJAH home">
            <img src={logo} alt="OJAH" className="h-10 w-auto" />
          </Link>
          <p className="text-xs text-muted">OJAH | Every Market, One Place. Focused on Lagos Mainland.</p>
          <Link to="/app" className="inline-flex min-h-11 items-center gap-1 text-sm font-extrabold text-brand-900">
            Open the web app <Icon name="arrow" size={15} />
          </Link>
        </div>
      </footer>
    </div>
  )
}
