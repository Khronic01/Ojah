import { createContext, useContext } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { MarketplaceVendor } from './demoCatalog'

export type BusinessShopContextValue = {
  shops: MarketplaceVendor[]
  setShops: Dispatch<SetStateAction<MarketplaceVendor[]>>
}

export const BusinessShopContext = createContext<BusinessShopContextValue | null>(null)

export function useBusinessShop() {
  const context = useContext(BusinessShopContext)
  if (!context) throw new Error('useBusinessShop must be used inside BusinessShopProvider')
  return context
}
