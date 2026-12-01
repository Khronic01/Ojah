export type Category = 'shopping' | 'pickup' | 'personal' | 'business' | 'other'
export type Substitution = 'ask' | 'similar' | 'skip'
export type When = 'asap' | 'scheduled'

export interface ErrandDraft {
  category: Category
  description: string
  shop: string
  budget: string
  substitution: Substitution
  address: string
  landmark: string
  when: When
  scheduledFor: string
  whatsapp: string
}

export const emptyDraft: ErrandDraft = {
  category: 'shopping',
  description: '',
  shop: '',
  budget: '',
  substitution: 'ask',
  address: '',
  landmark: '',
  when: 'asap',
  scheduledFor: '',
  whatsapp: '',
}

export const categoryLabels: Record<Category, string> = {
  shopping: 'Shopping',
  pickup: 'Pickup and drop-off',
  personal: 'Personal',
  business: 'Business',
  other: 'Other',
}

export const substitutionLabels: Record<Substitution, string> = {
  ask: 'Ask me first',
  similar: 'Pick similar',
  skip: 'Skip it',
}
