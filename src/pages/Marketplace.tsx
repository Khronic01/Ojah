import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/Icon'
import {
  getMyAccountApplication,
  getMarketplaceImageUrl,
  getMyMarketplaceOrders,
  listMarketplaceCategories,
  listMarketplaceProducts,
  submitMarketplaceOrder,
} from '../features/errands/api'
import type { AccountApplicationSummary, MarketplaceOrder, MarketplaceProduct } from '../features/errands/api'
import { MarketplaceDialog } from '../features/marketplace/MarketplaceDialog'
import { useAuth } from '../features/auth/AuthContext'

const pageSize = 24
const formatNaira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 2,
})

type CartLine = { product: MarketplaceProduct; quantity: number }
type AccountState = {
  userId: string
  accessToken: string
  application: AccountApplicationSummary | null
  error: string
}

function ProductCard({
  product,
  onDetails,
  onAdd,
}: {
  product: MarketplaceProduct
  onDetails: () => void
  onAdd: () => void
}) {
  const imageUrl = getMarketplaceImageUrl(product.image_path)

  return (
    <article className="flex flex-col overflow-hidden rounded-[22px] border-[1.5px] border-line bg-white">
      <button
        type="button"
        onClick={onDetails}
        aria-label={`View ${product.name} from ${product.vendor_name}`}
        className="group relative aspect-[4/3] w-full overflow-hidden bg-brand-100 text-left"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-brand-900">
            <Icon name="basket" size={40} />
          </span>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-brand-900">
          {product.category}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold text-muted">{product.vendor_name}</p>
        <button type="button" onClick={onDetails} className="mt-1 text-left text-base font-extrabold leading-snug hover:text-brand-900">
          {product.name}
        </button>
        <p className="mt-2 text-sm font-extrabold text-brand-900">
          {formatNaira.format(product.price_ngn)}
          <span className="ml-1 font-semibold text-muted">/ {product.unit_label}</span>
        </p>
        <Button type="button" size="sm" onClick={onAdd} className="mt-4 w-full">
          Add to order
        </Button>
      </div>
    </article>
  )
}
function OrderStatus({ status }: { status: string }) {
  const details: Record<string, { label: string; style: string }> = {
    submitted: { label: 'Request sent', style: 'bg-accent-100 text-brand-900' },
    accepted: { label: 'Vendor confirmed', style: 'bg-brand-100 text-brand-900' },
    declined: { label: 'Not accepted', style: 'bg-danger/10 text-danger' },
    completed: { label: 'Completed', style: 'bg-brand-100 text-brand-900' },
  }
  const item = details[status] ?? { label: 'Status update pending', style: 'bg-ground text-muted' }

  return <span className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs font-bold ${item.style}`}>{item.label}</span>
}

export function Marketplace() {
  const { configured, configurationError, loading: authLoading, session } = useAuth()
  const userId = session?.user.id
  const [accountState, setAccountState] = useState<AccountState | null>(null)
  const activeAccount = userId && session?.access_token === accountState?.accessToken && accountState?.userId === userId
    ? accountState
    : null
  const application = activeAccount?.application ?? null
  const applicationLoading = Boolean(userId && !activeAccount)
  const approvedCustomer = application?.account_type === 'customer' && application.status === 'approved'

  const [tab, setTab] = useState<'browse' | 'orders'>('browse')
  const [search, setSearch] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('')
  const [products, setProducts] = useState<MarketplaceProduct[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [categoriesError, setCategoriesError] = useState('')
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState('')
  const [hasMoreProducts, setHasMoreProducts] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null)
  const [productQuantity, setProductQuantity] = useState(1)
  const [cart, setCart] = useState<Record<string, CartLine>>({})
  const [cartVendorId, setCartVendorId] = useState<string | null>(null)
  const [cartMessage, setCartMessage] = useState('')
  const [orderDialogOpen, setOrderDialogOpen] = useState(false)
  const [customerNote, setCustomerNote] = useState('')
  const [submittingOrder, setSubmittingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [orderSuccess, setOrderSuccess] = useState('')
  const [orders, setOrders] = useState<MarketplaceOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')
  const productsRequestId = useRef(0)

  useEffect(() => {
    let active = true
    if (!userId || !session?.access_token) return () => { active = false }

    getMyAccountApplication()
      .then((result) => {
        if (active) setAccountState({ userId, accessToken: session.access_token, application: result, error: '' })
      })
      .catch((cause: unknown) => {
        if (active) {
          setAccountState({
            userId,
            accessToken: session.access_token,
            application: null,
            error: cause instanceof Error ? cause.message : 'Could not verify your customer account.',
          })
        }
      })

    return () => { active = false }
  }, [session?.access_token, userId])

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(search.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [search])

  const loadProducts = useCallback(async (offset: number, append: boolean) => {
    const requestId = productsRequestId.current + 1
    productsRequestId.current = requestId
    setProductsLoading(true)
    setProductsError('')
    try {
      const result = await listMarketplaceProducts(searchTerm, category, offset)
      if (productsRequestId.current === requestId) {
        setProducts((current) => append ? [...current, ...result] : result)
        setHasMoreProducts(result.length === pageSize)
      }
    } catch (cause) {
      if (productsRequestId.current === requestId) {
        setProductsError(cause instanceof Error ? cause.message : 'Could not load marketplace listings.')
      }
    } finally {
      if (productsRequestId.current === requestId) setProductsLoading(false)
    }
  }, [category, searchTerm])

  useEffect(() => {
    if (!configured) return
    const timer = window.setTimeout(() => { void loadProducts(0, false) }, 0)
    return () => window.clearTimeout(timer)
  }, [configured, loadProducts])

  useEffect(() => {
    if (!configured) return
    let active = true
    listMarketplaceCategories()
      .then((result) => {
        if (active) {
          setCategories(result)
          setCategoriesError('')
        }
      })
      .catch((cause: unknown) => {
        if (active) setCategoriesError(cause instanceof Error ? cause.message : 'Could not load marketplace categories.')
      })
    return () => { active = false }
  }, [configured])

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    setOrdersError('')
    try {
      setOrders(await getMyMarketplaceOrders())
    } catch (cause) {
      setOrdersError(cause instanceof Error ? cause.message : 'Could not load your order requests.')
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  const cartLines = Object.values(cart)
  const cartCount = cartLines.reduce((total, line) => total + line.quantity, 0)
  const cartSubtotal = cartLines.reduce(
    (total, line) => total + line.product.price_ngn * line.quantity,
    0,
  )
  const cartVendorName = cartLines[0]?.product.vendor_name ?? ''

  function addToCart(product: MarketplaceProduct, quantity = 1) {
    if (cartVendorId && cartVendorId !== product.vendor_id) {
      setCartMessage('An order request can include products from one vendor. Clear this order to start with another vendor.')
      return
    }

    setCartVendorId(product.vendor_id)
    setCart((current) => ({
      ...current,
      [product.id]: {
        product,
        quantity: (current[product.id]?.quantity ?? 0) + quantity,
      },
    }))
    setCartMessage(`${product.name} added to your order.`)
    setSelectedProduct(null)
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity < 1) {
      if (Object.keys(cart).length === 1) {
        setCartVendorId(null)
        setOrderDialogOpen(false)
      }
      setCart((current) => {
        const next = { ...current }
        delete next[productId]
        return next
      })
      return
    }

    setCart((current) => ({
      ...current,
      [productId]: { ...current[productId], quantity },
    }))
  }

  function clearCart() {
    setCart({})
    setCartVendorId(null)
    setCartMessage('')
  }

  async function handleSubmitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!cartVendorId || cartLines.length === 0) return
    if (!session) {
      setOrderError('Sign in to an approved customer account to send this order request.')
      return
    }
    if (!approvedCustomer) {
      setOrderError('An approved customer account is required before you can send an order request.')
      return
    }

    setSubmittingOrder(true)
    setOrderError('')
    try {
      const result = await submitMarketplaceOrder(
        cartVendorId,
        cartLines.map((line) => ({ product_id: line.product.id, quantity: line.quantity })),
        customerNote,
      )
      clearCart()
      setCustomerNote('')
      setOrderDialogOpen(false)
      setOrderSuccess(result.reference)
      setTab('orders')
      await loadOrders()
    } catch (cause) {
      setOrderError(cause instanceof Error ? cause.message : 'Could not send this order request.')
    } finally {
      setSubmittingOrder(false)
    }
  }

  function openProduct(product: MarketplaceProduct) {
    setProductQuantity(1)
    setSelectedProduct(product)
  }

  const customerGateMessage = !session
    ? 'Sign in and complete customer KYC approval before sending an order request.'
    : applicationLoading || authLoading
      ? 'Checking your customer account status…'
      : activeAccount?.error
        ? activeAccount.error
        : approvedCustomer
          ? 'Your order request goes to the vendor. No payment is taken here.'
          : application?.account_type !== 'customer' && application
            ? 'Order requests are available to approved customer accounts. This account is registered for another role.'
            : application?.status === 'rejected'
              ? application.rejection_reason || 'Your customer application needs an update before ordering.'
              : application
                ? 'Your customer account is waiting for OJAH to complete its KYC review.'
                : 'Submit your customer KYC from your account page before ordering.'

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pt-5 pb-10 md:px-8 md:pt-8">
      <section className="relative overflow-hidden rounded-[28px] bg-brand-900 p-5 text-white sm:p-7 lg:p-9">
        <div className="relative z-10 max-w-3xl">
          <p className="text-sm font-bold text-accent">OJAH marketplace</p>
          <h1 className="mt-2 text-[28px] leading-tight font-extrabold tracking-tight sm:text-4xl">
            Shop from approved local vendors.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Browse products from approved local businesses. Order requests go to one vendor at a time; the vendor confirms availability and the final details before payment.
          </p>
        </div>
        <span aria-hidden="true" className="absolute -right-10 -bottom-28 size-64 rounded-full border-[34px] border-white/5 sm:size-80" />
        <span aria-hidden="true" className="absolute top-4 right-20 size-20 rounded-full bg-accent/10 blur-2xl" />
      </section>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-2xl border-[1.5px] border-line bg-white p-1">
          <button
            type="button"
            aria-pressed={tab === 'browse'}
            onClick={() => setTab('browse')}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold ${tab === 'browse' ? 'bg-brand-900 text-white' : 'text-muted hover:text-ink'}`}
          >
            Browse products
          </button>
          <button
            type="button"
            aria-pressed={tab === 'orders'}
            onClick={() => {
              setTab('orders')
              setOrderSuccess('')
              if (userId) void loadOrders()
            }}
            className={`flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold ${tab === 'orders' ? 'bg-brand-900 text-white' : 'text-muted hover:text-ink'}`}
          >
            Your order requests
            {orderSuccess && <span className="size-2 rounded-full bg-accent" aria-label="New request sent" />}
          </button>
        </div>
        {tab === 'browse' && (
          <label className="flex min-h-12 w-full items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white px-4 focus-within:border-brand-900 sm:max-w-sm">
            <Icon name="search" size={19} className="shrink-0 text-muted" />
            <span className="sr-only">Search products and vendors</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or vendors"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
        )}
      </div>

      {orderSuccess && (
        <section role="status" className="flex flex-col gap-3 rounded-[20px] border border-brand-100 bg-brand-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-extrabold text-brand-900">Order request sent</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Reference {orderSuccess}. No payment was taken. Check this page for the vendor’s response and final itemised details.
            </p>
          </div>
          <Icon name="check" size={22} className="hidden shrink-0 text-brand-900 sm:block" />
        </section>
      )}

      {tab === 'browse' ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <section aria-labelledby="marketplace-products-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="marketplace-products-heading" className="text-lg font-extrabold">Products from local vendors</h2>
                <p className="mt-1 text-sm text-muted">Listings shown here are live vendor listings, not examples.</p>
              </div>
              {products.length > 0 && (
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-muted">
                  {products.length}{hasMoreProducts ? '+' : ''} listings
                </span>
              )}
            </div>

            {categories.length > 0 && (
              <div className="mb-5 flex gap-2 overflow-x-auto pb-1" aria-label="Filter products by category">
                <button
                  type="button"
                  aria-pressed={!category}
                  onClick={() => setCategory('')}
                  className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold ${!category ? 'border-brand-900 bg-brand-100 text-brand-900' : 'border-line bg-white text-muted'}`}
                >
                  All products
                </button>
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => setCategory(category === item ? '' : item)}
                    className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold ${category === item ? 'border-brand-900 bg-brand-100 text-brand-900' : 'border-line bg-white text-muted'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
              {categoriesError && !productsError && (
                <p role="alert" className="mb-4 text-sm leading-relaxed text-danger">{categoriesError}</p>
              )}

            {!configured ? (
              <section role="alert" className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
                <h3 className="font-extrabold">Marketplace connection needed</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {configurationError || 'Product listings and order requests need the OJAH marketplace database migration before they can be used.'}
                </p>
              </section>
            ) : productsError ? (
              <section role="alert" className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
                <h3 className="font-extrabold">Listings could not load</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{productsError}</p>
                <Button size="sm" onClick={() => void loadProducts(0, false)} className="mt-4">Try again</Button>
              </section>
            ) : productsLoading && products.length === 0 ? (
              <p role="status" className="rounded-[22px] border-[1.5px] border-line bg-white p-6 text-sm font-semibold text-muted">
                Loading approved vendor listings…
              </p>
            ) : products.length === 0 ? (
              <section className="flex flex-col items-center rounded-[24px] border-[1.5px] border-line bg-white px-5 py-10 text-center sm:px-8 sm:py-12">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                  <Icon name="store" size={27} />
                </span>
                <h3 className="mt-4 text-lg font-extrabold">
                  {searchTerm || category ? 'No matching listings' : 'No live listings yet'}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  {searchTerm || category
                    ? 'Try another search or clear the category filter.'
                    : 'Approved products will appear here when local vendors publish their listings. We do not show sample businesses or prices.'}
                </p>
                {(searchTerm || category) && (
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => {
                      setSearch('')
                      setCategory('')
                    }}
                    className="mt-4"
                  >
                    Clear filters
                  </Button>
                )}
                {!searchTerm && !category && (
                  <Link to="/errands" className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-brand-100 px-4 text-sm font-bold text-brand-900">
                    Request a shopping errand <Icon name="arrow" size={17} />
                  </Link>
                )}
              </section>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onDetails={() => openProduct(product)}
                      onAdd={() => addToCart(product)}
                    />
                  ))}
                </div>
                {hasMoreProducts && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={productsLoading}
                    onClick={() => void loadProducts(products.length, true)}
                    className="mx-auto mt-5 flex"
                  >
                    {productsLoading ? 'Loading…' : 'Load more products'}
                  </Button>
                )}
              </>
            )}
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            {cartLines.length > 0 ? (
              <section className="rounded-[22px] border-[1.5px] border-line bg-white p-5" aria-labelledby="cart-heading">
                <div className="flex items-center justify-between gap-3">
                  <h2 id="cart-heading" className="text-base font-extrabold">Your order</h2>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                    <Icon name="basket" size={19} />
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{cartCount} item{cartCount === 1 ? '' : 's'} from {cartVendorName}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
                  <span className="font-semibold text-muted">Product subtotal</span>
                  <span className="font-extrabold">{formatNaira.format(cartSubtotal)}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Delivery and any other charges are not included. The vendor confirms final details before payment.
                </p>
                {cartMessage && <p role="status" className="mt-3 text-xs leading-relaxed text-muted">{cartMessage}</p>}
                <Button onClick={() => { setOrderError(''); setOrderDialogOpen(true) }} className="mt-4">
                  Review order request
                </Button>
                <button type="button" onClick={clearCart} className="mt-3 min-h-11 w-full text-sm font-bold text-muted underline underline-offset-2">
                  Clear order
                </button>
              </section>
            ) : (
              <section className="rounded-[22px] border-[1.5px] border-line bg-white p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-100 text-brand-900">
                  <Icon name="bag" size={20} />
                </span>
                <h2 className="mt-3 text-base font-extrabold">How marketplace orders work</h2>
                <ol className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-muted">
                  <li><span className="mr-2 font-extrabold text-brand-900">1.</span>Add products from one vendor.</li>
                  <li><span className="mr-2 font-extrabold text-brand-900">2.</span>Send an order request; no payment is taken here.</li>
                  <li><span className="mr-2 font-extrabold text-brand-900">3.</span>Wait for the vendor to confirm availability and itemised next steps.</li>
                </ol>
              </section>
            )}
            <section className="rounded-[22px] border border-accent/30 bg-accent-100 p-4">
              <h2 className="text-sm font-extrabold text-brand-900">Prices and payment</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                Listed product prices are provided by vendors. This request does not charge you; delivery fees and payment will be confirmed separately.
              </p>
            </section>
          </aside>
        </div>
      ) : (
        <section aria-labelledby="my-orders-heading">
          <div className="mb-4">
            <h2 id="my-orders-heading" className="text-lg font-extrabold">Your marketplace order requests</h2>
            <p className="mt-1 text-sm text-muted">See requests you have sent and vendor responses.</p>
          </div>
          {!session ? (
            <div className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
              <h3 className="font-extrabold">Sign in to view your requests</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">Order requests are linked to your customer account.</p>
              <Link to="/account" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-900 px-4 text-sm font-bold text-white">
                Go to account
              </Link>
            </div>
          ) : !approvedCustomer && !applicationLoading ? (
            <div className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
              <h3 className="font-extrabold">Customer account approval required</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{customerGateMessage}</p>
              <Link to="/account" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-900 px-4 text-sm font-bold text-white">
                Go to account
              </Link>
            </div>
          ) : ordersError ? (
            <div role="alert" className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
              <p className="text-sm leading-relaxed text-muted">{ordersError}</p>
              <Button size="sm" onClick={() => void loadOrders()} className="mt-4">Try again</Button>
            </div>
          ) : ordersLoading || applicationLoading ? (
            <p role="status" className="rounded-[22px] border-[1.5px] border-line bg-white p-6 text-sm font-semibold text-muted">
              Loading your order requests…
            </p>
          ) : orders.length === 0 ? (
            <div className="rounded-[22px] border-[1.5px] border-line bg-white p-6">
              <h3 className="font-extrabold">No order requests yet</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">When you send an order request, it will appear here.</p>
              <Button variant="soft" size="sm" onClick={() => setTab('browse')} className="mt-4">Browse products</Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {orders.map((order) => (
                <article key={order.id} className="rounded-[22px] border-[1.5px] border-line bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-muted">Reference {order.reference}</p>
                      <h3 className="mt-1 font-extrabold">{order.vendor_name}</h3>
                    </div>
                    <OrderStatus status={order.status} />
                  </div>
                  <ul className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-sm">
                    {order.items.map((item, index) => (
                      <li key={`${order.id}-${index}`} className="flex justify-between gap-4">
                        <span className="text-muted">{item.quantity} × {item.product_name}</span>
                        <span className="shrink-0 font-semibold">{formatNaira.format(item.unit_price_ngn * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex justify-between border-t border-line pt-3 text-sm">
                    <span className="font-bold">Product subtotal snapshot</span>
                    <span className="font-extrabold">{formatNaira.format(order.subtotal_ngn)}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Delivery and any other charges are not included. Sent {new Date(order.created_at).toLocaleString('en-NG')}.
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedProduct && (
        <MarketplaceDialog titleId="product-dialog-title" onClose={() => setSelectedProduct(null)}>
          <p className="pr-12 text-xs font-bold text-muted">{selectedProduct.vendor_name} · {selectedProduct.category}</p>
          <h2 id="product-dialog-title" className="mt-2 pr-10 text-xl font-extrabold">{selectedProduct.name}</h2>
          <div className="mt-4 aspect-[4/3] overflow-hidden rounded-[18px] bg-brand-100">
            {getMarketplaceImageUrl(selectedProduct.image_path) ? (
              <img src={getMarketplaceImageUrl(selectedProduct.image_path) ?? ''} alt={selectedProduct.name} className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-brand-900"><Icon name="basket" size={40} /></span>
            )}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {selectedProduct.description || 'The vendor has not added more product details.'}
          </p>
          <p className="mt-3 text-lg font-extrabold text-brand-900">
            {formatNaira.format(selectedProduct.price_ngn)}
            <span className="ml-1 text-sm font-semibold text-muted">/ {selectedProduct.unit_label}</span>
          </p>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setProductQuantity((quantity) => Math.max(1, quantity - 1))}
                className="flex size-11 items-center justify-center rounded-xl border border-line bg-white"
              >
                <Icon name="minus" size={17} />
              </button>
              <span aria-live="polite" className="min-w-8 text-center font-extrabold">{productQuantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setProductQuantity((quantity) => quantity + 1)}
                className="flex size-11 items-center justify-center rounded-xl border border-line bg-white"
              >
                <Icon name="plus" size={17} />
              </button>
            </div>
            <Button onClick={() => addToCart(selectedProduct, productQuantity)} className="flex-1">
              Add to order
            </Button>
          </div>
          {cartMessage && <p role="status" className="mt-3 text-sm leading-relaxed text-muted">{cartMessage}</p>}
        </MarketplaceDialog>
      )}

      {orderDialogOpen && (
        <MarketplaceDialog titleId="order-dialog-title" onClose={() => setOrderDialogOpen(false)}>
          <p className="pr-12 text-xs font-bold text-muted">Order request · {cartVendorName}</p>
          <h2 id="order-dialog-title" className="mt-2 text-xl font-extrabold">Review your order</h2>
          <form onSubmit={handleSubmitOrder} className="mt-5">
            <ul className="flex flex-col gap-4">
              {cartLines.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatNaira.format(product.price_ngn)} / {product.unit_label}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="flex size-10 items-center justify-center rounded-lg border border-line bg-white"
                    >
                      <Icon name="minus" size={15} />
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${product.name} quantity`}
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="flex size-10 items-center justify-center rounded-lg border border-line bg-white"
                    >
                      <Icon name="plus" size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-between border-t border-line pt-4 text-sm">
              <span className="font-bold">Product subtotal</span>
              <span className="font-extrabold">{formatNaira.format(cartSubtotal)}</span>
            </div>
            <label htmlFor="marketplace-order-note" className="mt-5 block text-sm font-bold">Note for the vendor <span className="font-normal text-muted">(optional)</span></label>
            <textarea
              id="marketplace-order-note"
              maxLength={1000}
              value={customerNote}
              onChange={(event) => setCustomerNote(event.target.value)}
              rows={3}
              className="mt-2 min-h-24 w-full rounded-2xl border-[1.5px] border-line bg-white p-3 text-sm"
              placeholder="Add a detail about your request"
            />
            <p className="mt-3 rounded-xl bg-accent-100 p-3 text-xs leading-relaxed text-ink">
              This request does not take payment. The vendor must confirm availability, delivery arrangements, and any additional charges before you decide whether to pay.
            </p>
            {!approvedCustomer && (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted">{customerGateMessage}</p>
                <Link to="/account" onClick={() => setOrderDialogOpen(false)} className="mt-3 flex min-h-11 items-center justify-center text-sm font-bold text-brand-900 underline underline-offset-2">
                  Review your account
                </Link>
              </>
            )}
            {orderError && <p role="alert" className="mt-3 text-sm leading-relaxed text-danger">{orderError}</p>}
            <Button
              type="submit"
              disabled={submittingOrder || !approvedCustomer}
              className="mt-5"
            >
              {submittingOrder ? 'Sending request…' : 'Send order request'}
            </Button>
            {!session && (
              <Link to="/account" onClick={() => setOrderDialogOpen(false)} className="mt-3 flex min-h-11 items-center justify-center text-sm font-bold text-brand-900 underline underline-offset-2">
                Sign in or create an account
              </Link>
            )}
          </form>
        </MarketplaceDialog>
      )}
    </main>
  )
}
