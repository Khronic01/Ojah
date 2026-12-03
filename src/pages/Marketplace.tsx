import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function Marketplace() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 pt-5 pb-8 md:px-8 md:pt-10 md:pb-12">
      <header>
        <p className="text-sm font-bold text-muted">Marketplace</p>
        <h1 className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight md:text-3xl">
          Local businesses and vendors
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Discover local businesses and the products they offer.
        </p>
      </header>

      <section
        aria-labelledby="marketplace-status"
        className="flex flex-col items-center rounded-[24px] border-[1.5px] border-line bg-white px-5 py-10 text-center md:px-10 md:py-14"
      >
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
          <Icon name="store" size={27} />
        </span>
        <h2 id="marketplace-status" className="mt-5 text-lg font-extrabold md:text-xl">
          Live listings are not available yet
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
          We are not showing sample businesses or prices. Vendor profiles, product listings, and ordering need to be connected before the marketplace can go live.
        </p>
        <Link
          to="/"
          className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-brand-100 px-4 text-sm font-bold text-brand-900 transition-colors hover:bg-brand-900 hover:text-white"
        >
          Back to OJAH home <Icon name="arrow" size={17} />
        </Link>
      </section>
    </main>
  )
}
