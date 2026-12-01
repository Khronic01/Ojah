export const vendorCategories = [
  'All',
  'Groceries',
  'Food & drinks',
  'Fashion & clothing',
  'Beauty & personal care',
  'Electronics',
  'Home & living',
  'Health & pharmacy',
  'Books & stationery',
  'Services',
  'Other',
] as const

export type VendorCategoryFilter = (typeof vendorCategories)[number]
export type VendorCategory = Exclude<VendorCategoryFilter, 'All'>

export type MarketplaceProduct = {
  id: string
  name: string
  unit: string
  priceNaira: number
  description?: string
  imageDataUrls?: string[]
}

export type MarketplaceVendor = {
  id: string
  name: string
  category: VendorCategory
  description: string
  products: MarketplaceProduct[]
  isDemoShop?: boolean
}

export const demoVendors: MarketplaceVendor[] = [
  {
    id: 'fresh-basket-demo',
    name: 'Fresh Basket Demo',
    category: 'Groceries',
    description: 'Sample pantry staples and market produce.',
    products: [
      { id: 'rice-5kg', name: 'Long-grain rice', unit: '5 kg bag', priceNaira: 18500 },
      { id: 'tomatoes-basket', name: 'Fresh tomatoes', unit: '1 basket', priceNaira: 8000 },
      { id: 'brown-beans-2kg', name: 'Brown beans', unit: '2 kg bag', priceNaira: 6000 },
    ],
  },
  {
    id: 'everyday-kitchen-demo',
    name: 'Everyday Kitchen Demo',
    category: 'Food & drinks',
    description: 'Sample prepared meals and drinks.',
    products: [
      { id: 'jollof-meal', name: 'Jollof rice meal', unit: '1 portion', priceNaira: 5500 },
      { id: 'beans-plantain-meal', name: 'Beans and plantain', unit: '1 portion', priceNaira: 4800 },
      { id: 'orange-juice', name: 'Fresh orange juice', unit: '500 ml', priceNaira: 2500 },
    ],
  },
  {
    id: 'home-essentials-demo',
    name: 'Home Essentials Demo',
    category: 'Home & living',
    description: 'Sample everyday items for your home.',
    products: [
      { id: 'storage-bowls', name: 'Storage bowl set', unit: '3 pieces', priceNaira: 7500 },
      { id: 'dishwashing-liquid', name: 'Dishwashing liquid', unit: '1 litre', priceNaira: 3500 },
      { id: 'bath-towels', name: 'Bath towels', unit: '1 pack', priceNaira: 8000 },
    ],
  },
]
