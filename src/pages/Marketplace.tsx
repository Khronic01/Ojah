import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import { useBusinessShop } from '../features/marketplace/businessShopContext'
import { demoVendors } from '../features/marketplace/demoCatalog'
import type { MarketplaceProduct, MarketplaceVendor, VendorCategoryFilter } from '../features/marketplace/demoCatalog'
import { vendorCategories } from '../features/marketplace/demoCatalog'

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`
}

type ProductImageViewerState = {
  images: string[]
  activeIndex: number
  productName: string
}

export function Marketplace() {
  const { shops } = useBusinessShop()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<VendorCategoryFilter>('All')
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null)
  const [basketVendorId, setBasketVendorId] = useState<string | null>(null)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [reviewing, setReviewing] = useState(false)
  const [notice, setNotice] = useState('')
  const [imageViewer, setImageViewer] = useState<ProductImageViewerState | null>(null)
  const imageViewerTrigger = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!imageViewer) return
    const imageCount = imageViewer.images.length

    function handleImageViewerKeys(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setImageViewer(null)
        imageViewerTrigger.current?.focus()
        return
      }

      if (imageCount < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
      event.preventDefault()
      setImageViewer((current) => {
        if (!current) return null
        const direction = event.key === 'ArrowRight' ? 1 : -1
        const activeIndex = (current.activeIndex + direction + current.images.length) % current.images.length
        return { ...current, activeIndex }
      })
    }

    window.addEventListener('keydown', handleImageViewerKeys)
    return () => window.removeEventListener('keydown', handleImageViewerKeys)
  }, [imageViewer])

  const vendors = [...demoVendors, ...shops]
  const selectedVendor = vendors.find((vendor) => vendor.id === selectedVendorId)
  const basketVendor = vendors.find((vendor) => vendor.id === basketVendorId)
  const basketItems = basketVendor?.products
    .map((product) => ({ product, quantity: quantities[product.id] ?? 0 }))
    .filter((item) => item.quantity > 0) ?? []
  const total = basketItems.reduce((sum, item) => sum + item.product.priceNaira * item.quantity, 0)
  const normalizedQuery = query.trim().toLowerCase()
  const visibleVendors = vendors.filter((vendor) => {
    const matchesCategory = category === 'All' || vendor.category === category
    const matchesQuery =
      !normalizedQuery ||
      `${vendor.name} ${vendor.category} ${vendor.description} ${vendor.products.map((product) => product.name).join(' ')}`
        .toLowerCase()
        .includes(normalizedQuery)
    return matchesCategory && matchesQuery
  })

  function changeQuantity(vendor: MarketplaceVendor, product: MarketplaceProduct, change: number) {
    if (change > 0 && basketVendorId && basketVendorId !== vendor.id) {
      setNotice(`Requests can include items from one vendor only. Clear your ${basketVendor?.name ?? 'current'} request before adding from another vendor.`)
      return
    }

    const next = { ...quantities }
    const quantity = Math.max(0, (next[product.id] ?? 0) + change)
    if (quantity === 0) {
      delete next[product.id]
    } else {
      next[product.id] = quantity
    }

    setQuantities(next)
    setBasketVendorId(Object.keys(next).length > 0 ? vendor.id : null)
    setReviewing(false)
    setNotice('')
  }

  function clearRequest() {
    setQuantities({})
    setBasketVendorId(null)
    setReviewing(false)
    setNotice('')
  }

  function selectVendor(vendorId: string) {
    setSelectedVendorId(vendorId)
    setNotice('')
  }

  function closeImageViewer() {
    setImageViewer(null)
    imageViewerTrigger.current?.focus()
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-5 pb-8 md:gap-6 md:px-8 md:pt-8">
      <header className="px-1">
        <p className="text-sm font-bold text-muted">Marketplace</p>
        <h1 className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight">Local businesses and vendors</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Explore businesses and browse their products. Each request is for one vendor.
        </p>
      </header>

      <p className="rounded-2xl bg-accent-100 px-4 py-3 text-[13px] leading-snug text-[#5a2b00]">
        <b>Preview mode.</b> Sample businesses and prices are fictional. Demo shops are visible only while this preview is open; reloading clears them. Requests are not sent to vendors.
      </p>

      {!selectedVendor && (
        <>
          <Input
            label="Search businesses and products"
            type="search"
            placeholder="Try groceries or rice"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by business category">
            {vendorCategories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`min-h-11 shrink-0 rounded-full border-[1.5px] px-4 text-[13px] font-bold ${
                  category === item ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <section aria-labelledby="vendors-heading" className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h2 id="vendors-heading" className="text-base font-extrabold">Businesses and vendors</h2>
              <span className="text-xs font-semibold text-muted">{visibleVendors.length} demo listings</span>
            </div>

            {visibleVendors.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleVendors.map((vendor) => (
                <article key={vendor.id} className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                      <Icon name="store" size={23} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-muted">
                        {vendor.category} · {vendor.isDemoShop ? 'Your demo shop' : 'Sample vendor'}
                      </p>
                      <h3 className="mt-1 text-[15px] font-extrabold">{vendor.name}</h3>
                      <p className="mt-1 text-[13px] leading-snug text-muted">{vendor.description}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="text-xs font-semibold text-muted">
                      {vendor.products.length} {vendor.isDemoShop ? 'products' : 'sample products'}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectVendor(vendor.id)}
                      className="flex min-h-11 items-center gap-1 rounded-xl bg-brand-100 px-3 text-[13px] font-bold text-brand-900"
                    >
                      View products <Icon name="chevron" size={17} />
                    </button>
                  </div>
                </article>
              ))
              }
              </div>
            ) : (
              <div className="rounded-[22px] border-[1.5px] border-line bg-white px-5 py-8 text-center">
                <h3 className="font-extrabold">No demo listings found</h3>
                <p className="mt-2 text-sm text-muted">Try another search or category.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCategory('All')
                  }}
                  className="mt-3 min-h-11 px-4 text-sm font-bold text-brand-900"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <Link to="/business/shop" className="flex items-center justify-between gap-3 rounded-[22px] border-[1.5px] border-line bg-white p-4">
            <span>
              <span className="block text-sm font-extrabold">Have a business?</span>
              <span className="mt-1 block text-xs text-muted">Create a shop and add your products.</span>
            </span>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
              <Icon name="briefcase" size={20} />
            </span>
          </Link>
        </>
      )}

      {selectedVendor && (
        <section aria-labelledby="vendor-heading" className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => setSelectedVendorId(null)}
            className="flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-brand-900"
          >
            <Icon name="back" size={19} /> All businesses
          </button>

          <div className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                <Icon name="store" size={23} />
              </span>
              <div>
                <p className="text-xs font-bold text-muted">
                  {selectedVendor.category} · {selectedVendor.isDemoShop ? 'Your demo shop' : 'Sample vendor'}
                </p>
                <h2 id="vendor-heading" className="mt-1 text-lg font-extrabold">{selectedVendor.name}</h2>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{selectedVendor.description}</p>
          </div>

          {basketVendorId && basketVendorId !== selectedVendor.id && (
            <div role="alert" className="rounded-2xl bg-accent-100 p-4 text-[13px] leading-snug text-[#5a2b00]">
              <p>
                Your request currently has items from <b>{basketVendor?.name}</b>. You can request from one vendor at a time.
              </p>
              <button type="button" onClick={clearRequest} className="mt-2 min-h-11 font-extrabold underline">
                Clear request to choose this vendor
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <h3 className="px-1 text-base font-extrabold">{selectedVendor.isDemoShop ? 'Products' : 'Sample products'}</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {selectedVendor.products.map((product) => {
              const quantity = quantities[product.id] ?? 0
              const blockedByOtherVendor = !!basketVendorId && basketVendorId !== selectedVendor.id
              const productImages = product.imageDataUrls ?? []
              return (
                <article key={product.id} className="rounded-[20px] border-[1.5px] border-line bg-white p-4">
                  {productImages.length > 0 && (
                    <div role="group" aria-label={`${product.name} images`} className="mb-3 grid grid-cols-3 gap-2">
                      {productImages.map((imageDataUrl, index) => (
                        <button
                          key={index}
                          type="button"
                          aria-label={`View ${product.name} image ${index + 1} full screen`}
                          onClick={(event) => {
                            imageViewerTrigger.current = event.currentTarget
                            setImageViewer({ images: productImages, activeIndex: index, productName: product.name })
                          }}
                          className="overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
                        >
                          <img src={imageDataUrl} alt={`${product.name} image ${index + 1}`} className="aspect-square w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    {productImages.length === 0 && (
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-accent-100 text-[#a84300]">
                        <Icon name="basket" size={21} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-extrabold">{product.name}</h4>
                      <p className="mt-0.5 text-xs text-muted">{product.unit}</p>
                      {product.description && <p className="mt-1 text-xs leading-snug text-muted">{product.description}</p>}
                      <p className="mt-1 text-sm font-bold text-brand-900">{formatNaira(product.priceNaira)} <span className="font-medium text-muted">preview price</span></p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Remove one ${product.name}`}
                        disabled={quantity === 0}
                        onClick={() => changeQuantity(selectedVendor, product, -1)}
                        className="flex size-10 items-center justify-center rounded-xl border border-line text-lg font-bold disabled:opacity-40"
                      >
                        −
                      </button>
                      <output aria-label={`${quantity} selected`} className="w-5 text-center text-sm font-bold">{quantity}</output>
                      <button
                        type="button"
                        aria-label={`Add ${product.name}`}
                        disabled={blockedByOtherVendor}
                        onClick={() => changeQuantity(selectedVendor, product, 1)}
                        className="flex size-10 items-center justify-center rounded-xl bg-brand-100 text-lg font-bold text-brand-900 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
            </div>
          </div>
        </section>
      )}

      {basketVendor && basketItems.length > 0 && (
        <section aria-labelledby="request-summary" className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="request-summary" className="text-base font-extrabold">Your preview request</h2>
              <p className="mt-1 text-xs text-muted">From {basketVendor.name} · one vendor</p>
            </div>
            <button type="button" onClick={clearRequest} className="min-h-11 px-2 text-xs font-bold text-brand-900">
              Clear
            </button>
          </div>

          <ul className="mt-3 flex flex-col gap-2 border-b border-line pb-3">
            {basketItems.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between gap-3 text-[13px]">
                <span>{quantity} × {product.name}</span>
                <span className="shrink-0 font-bold">{formatNaira(product.priceNaira * quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-between gap-3 py-3 text-sm font-extrabold">
            <span>Sample total</span>
            <span>{formatNaira(total)}</span>
          </div>
          <p className="mb-3 text-xs leading-snug text-muted">Prices are examples only. The live vendor will confirm availability and pricing.</p>

          {reviewing ? (
            <div className="flex flex-col gap-2 rounded-2xl bg-ground p-3">
              <h3 className="text-sm font-extrabold">Review this sample request</h3>
              <p className="text-xs leading-snug text-muted">This is a preview. No order will be sent and no payment will be taken.</p>
              <Button type="button" onClick={() => setNotice('Preview only: this request was not sent to the vendor.')}>
                Confirm demo request
              </Button>
              <button type="button" onClick={() => setReviewing(false)} className="min-h-11 text-sm font-bold text-brand-900">
                Keep browsing
              </button>
            </div>
          ) : (
            <Button type="button" onClick={() => { setReviewing(true); setNotice('') }}>
              Review request
            </Button>
          )}
          {notice && <p role="status" className="mt-3 text-center text-xs font-semibold text-muted">{notice}</p>}
        </section>
      )}
      {imageViewer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${imageViewer.productName} image viewer`}
          onKeyDown={(event) => {
            if (event.key !== 'Tab') return
            const controls = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
            const firstControl = controls.item(0)
            const lastControl = controls.item(controls.length - 1)
            if (event.shiftKey && document.activeElement === firstControl) {
              event.preventDefault()
              lastControl?.focus()
            } else if (!event.shiftKey && document.activeElement === lastControl) {
              event.preventDefault()
              firstControl?.focus()
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeImageViewer()
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
        >
          <button
            type="button"
            autoFocus
            aria-label="Close image viewer"
            onClick={closeImageViewer}
            className="absolute top-4 right-4 z-10 flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-ink shadow-lg"
          >
            <span aria-hidden="true" className="text-xl">×</span> Close
          </button>
          {imageViewer.images.length > 1 && (
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => setImageViewer((current) => current && ({
                ...current,
                activeIndex: (current.activeIndex - 1 + current.images.length) % current.images.length,
              }))}
              className="absolute left-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/90 text-2xl font-bold text-ink shadow-lg"
            >
              <span aria-hidden="true">‹</span>
            </button>
          )}
          <img
            src={imageViewer.images[imageViewer.activeIndex]}
            alt={`${imageViewer.productName} image ${imageViewer.activeIndex + 1} of ${imageViewer.images.length}`}
            className="h-[85vh] w-[90vw] object-contain"
          />
          {imageViewer.images.length > 1 && (
            <button
              type="button"
              aria-label="Next image"
              onClick={() => setImageViewer((current) => current && ({
                ...current,
                activeIndex: (current.activeIndex + 1) % current.images.length,
              }))}
              className="absolute right-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/90 text-2xl font-bold text-ink shadow-lg"
            >
              <span aria-hidden="true">›</span>
            </button>
          )}
          {imageViewer.images.length > 1 && (
            <p aria-live="polite" className="absolute bottom-4 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink">
              {imageViewer.activeIndex + 1} of {imageViewer.images.length}
            </p>
          )}
        </div>
      )}
    </main>
  )
}
