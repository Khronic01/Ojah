import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Button } from '../components/ui/Button'
import { Input, Textarea } from '../components/ui/Field'
import { useBusinessShop } from '../features/marketplace/businessShopContext'
import type { MarketplaceProduct, MarketplaceVendor, VendorCategory } from '../features/marketplace/demoCatalog'
import { vendorCategories } from '../features/marketplace/demoCatalog'

const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageBytes = 5 * 1024 * 1024
const maxProductImages = 6
const categories = vendorCategories.filter((category): category is VendorCategory => category !== 'All')

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`
}

function readImageAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('We could not read one of those images. Choose a different file.'))
        return
      }
      resolve(reader.result)
    }
    reader.onerror = () => reject(new Error('We could not read one of those images. Choose a different file.'))
    reader.readAsDataURL(file)
  })
}

export function BusinessShop() {
  const { shops, setShops } = useBusinessShop()
  const [selectedShopId, setSelectedShopId] = useState<string | null>(shops[0]?.id ?? null)
  const [creatingShop, setCreatingShop] = useState(shops.length === 0)
  const shop = creatingShop ? null : shops.find((item) => item.id === selectedShopId) ?? null
  const [shopName, setShopName] = useState('')
  const [shopDescription, setShopDescription] = useState('')
  const [shopCategory, setShopCategory] = useState<VendorCategory>('Groceries')
  const [shopError, setShopError] = useState('')
  const [productName, setProductName] = useState('')
  const [productDescription, setProductDescription] = useState('')
  const [productUnit, setProductUnit] = useState('')
  const [productPrice, setProductPrice] = useState('')
  const [imageDataUrls, setImageDataUrls] = useState<string[]>([])
  const [imageError, setImageError] = useState('')
  const [readingImages, setReadingImages] = useState(false)
  const [productError, setProductError] = useState('')
  const [fileInputKey, setFileInputKey] = useState(0)

  function resetProductForm() {
    setProductName('')
    setProductDescription('')
    setProductUnit('')
    setProductPrice('')
    setImageDataUrls([])
    setImageError('')
    setProductError('')
    setFileInputKey((key) => key + 1)
  }

  function startCreatingShop() {
    setSelectedShopId(null)
    setCreatingShop(true)
    setShopName('')
    setShopDescription('')
    setShopCategory('Groceries')
    setShopError('')
    resetProductForm()
  }

  function selectShop(shopId: string) {
    setSelectedShopId(shopId)
    setCreatingShop(false)
    setShopError('')
    resetProductForm()
  }

  function createShop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = shopName.trim()
    const description = shopDescription.trim()
    if (!name || !description) {
      setShopError('Enter your business name and describe what you sell.')
      return
    }

    const newShop: MarketplaceVendor = {
      id: crypto.randomUUID(),
      name,
      category: shopCategory,
      description,
      products: [],
      isDemoShop: true,
    }

    setShops((currentShops) => [...currentShops, newShop])
    setSelectedShopId(newShop.id)
    setCreatingShop(false)
    setShopName('')
    setShopDescription('')
    setShopCategory('Groceries')
    setShopError('')
    resetProductForm()
  }

  async function readProductImages(files: FileList | null) {
    setImageError('')
    const selectedFiles = Array.from(files ?? [])
    if (selectedFiles.length === 0) return

    const remainingSlots = maxProductImages - imageDataUrls.length
    if (selectedFiles.length > remainingSlots) {
      setImageError(remainingSlots === 0
        ? 'This product already has the maximum of 6 images.'
        : `Select no more than ${remainingSlots} additional image${remainingSlots === 1 ? '' : 's'}. Each product can have up to 6.`)
      setFileInputKey((key) => key + 1)
      return
    }
    if (selectedFiles.some((file) => !imageTypes.includes(file.type))) {
      setImageError('Choose JPG, PNG, or WebP images.')
      setFileInputKey((key) => key + 1)
      return
    }
    if (selectedFiles.some((file) => file.size > maxImageBytes)) {
      setImageError('Each image must be smaller than 5 MB.')
      setFileInputKey((key) => key + 1)
      return
    }

    setReadingImages(true)
    try {
      const newImages = await Promise.all(selectedFiles.map(readImageAsDataUrl))
      setImageDataUrls((currentImages) => [...currentImages, ...newImages])
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'We could not read the selected images. Choose different files.')
    } finally {
      setFileInputKey((key) => key + 1)
      setReadingImages(false)
    }
  }

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!shop) return

    const priceNaira = Number(productPrice)
    if (!productName.trim() || !productUnit.trim() || !Number.isSafeInteger(priceNaira) || priceNaira <= 0) {
      setProductError('Enter a product name, unit, and whole-number price greater than zero.')
      return
    }
    if (readingImages) return

    const product: MarketplaceProduct = {
      id: crypto.randomUUID(),
      name: productName.trim(),
      description: productDescription.trim(),
      unit: productUnit.trim(),
      priceNaira,
      ...(imageDataUrls.length > 0 ? { imageDataUrls } : {}),
    }

    setShops((currentShops) => currentShops.map((currentShop) => (
      currentShop.id === shop.id
        ? { ...currentShop, products: [...currentShop.products, product] }
        : currentShop
    )))
    resetProductForm()
  }

  function removeProduct(productId: string) {
    if (!shop) return
    setShops((currentShops) => currentShops.map((currentShop) => (
      currentShop.id === shop.id
        ? { ...currentShop, products: currentShop.products.filter((product) => product.id !== productId) }
        : currentShop
    )))
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-5 pb-8 md:gap-6 md:px-8 md:pt-8">
      <header className="px-1">
        <p className="text-sm font-bold text-muted">Business shop</p>
        <h1 className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight">
          {shop ? 'Manage your shop' : shops.length > 0 ? 'Add another shop' : 'Set up your shop'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Add the products you sell so customers can find them in the OJAH marketplace.
        </p>
      </header>

      <p className="rounded-2xl bg-accent-100 px-4 py-3 text-[13px] leading-snug text-[#5a2b00]">
        <b>Preview only.</b> No vendor account or publishing is connected. Anyone using this preview can edit these demo shops; reloading clears all shop data.
      </p>

      {shops.length > 0 && (
        <section aria-labelledby="demo-shops-heading" className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="demo-shops-heading" className="text-base font-extrabold">Demo vendor shops</h2>
            <button
              type="button"
              disabled={readingImages}
              onClick={startCreatingShop}
              className="min-h-11 shrink-0 rounded-xl bg-brand-100 px-3 text-xs font-bold text-brand-900 disabled:opacity-50"
            >
              Add another shop
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {shops.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={!creatingShop && selectedShopId === item.id}
                disabled={readingImages}
                onClick={() => selectShop(item.id)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left disabled:opacity-50 ${
                  !creatingShop && selectedShopId === item.id ? 'border-brand-900 bg-brand-100' : 'border-line bg-white'
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{item.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{item.category}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-muted">
                  {item.products.length} {item.products.length === 1 ? 'product' : 'products'}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!shop ? (
        <section className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
          <h2 className="text-base font-extrabold">Business details</h2>
          <form onSubmit={createShop} className="mt-4 flex flex-col gap-4">
            <Input
              label="Business or shop name"
              maxLength={80}
              required
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="shop-category" className="text-[13px] font-bold text-[#3d4f46]">Business category</label>
              <select
                id="shop-category"
                required
                value={shopCategory}
                onChange={(event) => setShopCategory(event.target.value as VendorCategory)}
                className="min-h-[52px] w-full rounded-2xl border-[1.5px] border-line bg-white px-4 text-[15px] font-medium text-ink"
              >
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
            <Textarea
              label="What do you sell?"
              hint="Describe your business for customers browsing the marketplace."
              maxLength={240}
              required
              value={shopDescription}
              onChange={(event) => setShopDescription(event.target.value)}
            />
            {shopError && <p role="alert" className="text-sm font-semibold text-danger">{shopError}</p>}
            <Button type="submit">Create demo shop</Button>
          </form>
        </section>
      ) : (
        <>
          <section className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-900">
                <Icon name="store" size={23} />
              </span>
              <div>
                <p className="text-xs font-bold text-muted">{shop.category} · Your demo shop</p>
                <h2 className="mt-1 text-lg font-extrabold">{shop.name}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{shop.description}</p>
              </div>
            </div>
            <Link to="/market" className="mt-3 flex min-h-11 items-center gap-1 text-sm font-bold text-brand-900">
              View customer marketplace <Icon name="chevron" size={18} />
            </Link>
          </section>

          <section className="rounded-[22px] border-[1.5px] border-line bg-white p-4">
            <h2 className="text-base font-extrabold">Add a product</h2>
            <form onSubmit={addProduct} className="mt-4 flex flex-col gap-4">
              <Input
                label="Product name"
                maxLength={100}
                required
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
              />
              <Textarea
                label="Product description"
                hint="Optional details customers should know."
                maxLength={240}
                value={productDescription}
                onChange={(event) => setProductDescription(event.target.value)}
              />
              <Input
                label="Unit or package size"
                placeholder="e.g. 1 kg bag or 1 portion"
                maxLength={50}
                required
                value={productUnit}
                onChange={(event) => setProductUnit(event.target.value)}
              />
              <Input
                label="Price (₦)"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                value={productPrice}
                onChange={(event) => setProductPrice(event.target.value)}
              />
              <Input
                key={fileInputKey}
                label="Product images (optional)"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={readingImages}
                hint="Select up to 6 JPG, PNG, or WebP images · 5 MB each"
                error={imageError}
                onChange={(event) => readProductImages(event.target.files)}
              />
              {imageDataUrls.length > 0 && (
                <div role="group" aria-label="Selected product image previews" className="grid grid-cols-3 gap-2">
                  {imageDataUrls.map((imageDataUrl, index) => (
                    <div key={index} className="relative">
                      <img src={imageDataUrl} alt={`Preview image ${index + 1} of ${productName || 'product'}`} className="aspect-square w-full rounded-xl object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove image ${index + 1}`}
                        onClick={() => setImageDataUrls((images) => images.filter((_, imageIndex) => imageIndex !== index))}
                        className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-white text-lg font-bold text-ink shadow"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {productError && <p role="alert" className="text-sm font-semibold text-danger">{productError}</p>}
              <Button type="submit" disabled={readingImages}>
                {readingImages ? 'Reading images...' : 'Add product to shop'}
              </Button>
            </form>
          </section>

          <section aria-labelledby="shop-products" className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h2 id="shop-products" className="text-base font-extrabold">Your products</h2>
              <span className="text-xs font-semibold text-muted">{shop.products.length} listed</span>
            </div>
            {shop.products.length > 0 ? shop.products.map((product) => (
              <article key={product.id} className="flex flex-col gap-3 rounded-[20px] border-[1.5px] border-line bg-white p-4">
                {product.imageDataUrls && product.imageDataUrls.length > 0 && (
                  <div role="group" aria-label={`${product.name} images`} className="grid grid-cols-3 gap-2">
                    {product.imageDataUrls.map((imageDataUrl, index) => (
                      <img key={index} src={imageDataUrl} alt={`${product.name} image ${index + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  {(!product.imageDataUrls || product.imageDataUrls.length === 0) && (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-[#a84300]">
                      <Icon name="basket" size={23} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold">{product.name}</h3>
                    <p className="mt-0.5 text-xs text-muted">{product.unit}</p>
                    <p className="mt-1 text-sm font-bold text-brand-900">{formatNaira(product.priceNaira)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${product.name} from shop`}
                    onClick={() => removeProduct(product.id)}
                    className="min-h-11 rounded-xl px-2 text-xs font-bold text-danger"
                  >
                    Remove
                  </button>
                </div>
              </article>
            )) : (
              <p className="rounded-[20px] border-[1.5px] border-line bg-white px-4 py-6 text-center text-sm text-muted">
                Your shop is empty. Add a product to preview it in the marketplace.
              </p>
            )}
          </section>
        </>
      )}

      <Link to="/market" className="flex min-h-11 items-center justify-center text-sm font-bold text-brand-900">
        Back to marketplace
      </Link>
    </main>
  )
}
