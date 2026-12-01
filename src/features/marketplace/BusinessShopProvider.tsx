import { useState } from 'react'
import type { ReactNode } from 'react'
import type { MarketplaceVendor } from './demoCatalog'
import { BusinessShopContext } from './businessShopContext'

export function BusinessShopProvider({ children }: { children: ReactNode }) {
  const [shops, setShops] = useState<MarketplaceVendor[]>([])
  return <BusinessShopContext value={{ shops, setShops }}>{children}</BusinessShopContext>
}
