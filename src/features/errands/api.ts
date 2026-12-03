import type { ErrandDraft } from './types'
import { getSupabaseClient } from '../../lib/supabase'
import type { AccountApplicationValues } from '../auth/schema'
import type { Database, Json } from '../../lib/database.types'

const kycBucket = 'kyc-documents'
const marketplaceImageBucket = 'marketplace-product-images'

function marketplaceApiError(error: { code?: string; message: string }) {
  if (error.code === 'PGRST202') {
    return new Error('The marketplace database migration is not applied yet. Ask an administrator to deploy 20261203150000_marketplace_customer.sql.')
  }
  return new Error(error.message)
}

export type MarketplaceProduct =
  Database['public']['Functions']['marketplace_list_products']['Returns'][number]

export type MarketplaceOrderItem = {
  product_name: string
  unit_label: string
  unit_price_ngn: number
  quantity: number
}

export type MarketplaceOrder = Omit<
  Database['public']['Functions']['marketplace_my_orders']['Returns'][number],
  'items'
> & { items: MarketplaceOrderItem[] }

/**
 * Central API boundary for auth and errand requests.
 */
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function requestPasswordReset(email: string) {
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/account/reset-password`,
  })
  if (error) throw error
}

export async function updatePassword(password: string) {
  const { data, error } = await getSupabaseClient().auth.updateUser({ password })
  if (error) throw error
  return data
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
  accountType: AccountApplicationValues['accountType'],
) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name, requested_account_type: accountType },
      emailRedirectTo: `${window.location.origin}/account`,
    },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await getSupabaseClient().auth.signOut()
  if (error) throw error
}

export function normalizeNigerianPhone(phone: string) {
  const trimmed = phone.trim()
  return trimmed.startsWith('0') ? `+234${trimmed.slice(1)}` : trimmed
}

export async function sendAccountPhoneCode(phone: string) {
  const { error } = await getSupabaseClient().auth.updateUser({ phone: normalizeNigerianPhone(phone) })
  if (error) throw error
}

export async function verifyAccountPhoneCode(phone: string, token: string) {
  const { error } = await getSupabaseClient().auth.verifyOtp({
    phone: normalizeNigerianPhone(phone),
    token: token.trim(),
    type: 'phone_change',
  })
  if (error) throw error
}

export type AccountApplicationSummary = {
  account_type: 'customer' | 'runner' | 'business'
  status: 'pending_review' | 'approved' | 'rejected'
  full_name: string
  contact_phone: string
  rejection_reason: string | null
  submitted_at: string
}

export type AdminAccountApplication = {
  user_id: string
  email: string | null
  account_type: 'customer' | 'runner' | 'business'
  status: 'pending_review' | 'approved' | 'rejected'
  full_name: string
  contact_phone: string
  business_name: string | null
  business_address: string | null
  cac_registration_number: string | null
  cac_document_path: string | null
  owner_name: string | null
  government_id_number: string | null
  government_id_path: string | null
  selfie_path: string | null
  home_address: string | null
  rejection_reason: string | null
  submitted_at: string
  reviewed_at: string | null
}

export type AdminErrandRequest = {
  id: string
  reference: string
  customer_id: string | null
  customer_name: string
  customer_email: string
  customer_phone: string
  category: 'shopping' | 'pickup' | 'personal' | 'business' | 'other'
  description: string
  shop: string
  budget_ngn: number | null
  substitution: 'ask' | 'similar' | 'skip'
  address: string
  landmark: string
  requested_when: 'asap' | 'scheduled'
  scheduled_for: string | null
  status: string
  zone_review_status: 'pending' | 'approved' | 'rejected'
  zone_review_reason: string | null
  created_at: string
}

export type AdminUser = {
  user_id: string
  email: string | null
  added_at: string
  added_by_email: string | null
}

export async function isAdmin() {
  const { data, error } = await getSupabaseClient().rpc('is_admin')
  if (error) throw error
  return data
}

export async function getAdminApplications() {
  const { data, error } = await getSupabaseClient().rpc('admin_list_applications')
  if (error) throw error
  return data
}

export async function reviewAdminApplication(
  userId: string,
  decision: 'approved' | 'rejected',
  rejectionReason: string,
) {
  const { error } = await getSupabaseClient().rpc('admin_review_application', {
    p_user_id: userId,
    p_decision: decision,
    p_rejection_reason: rejectionReason.trim() || null,
  })
  if (error) throw error
}

export async function getAdminErrands() {
  const { data, error } = await getSupabaseClient().rpc('admin_list_errands')
  if (error) throw error
  return data
}

export async function setAdminZoneReview(
  requestId: string,
  status: 'pending' | 'approved' | 'rejected',
  reason: string,
) {
  const { error } = await getSupabaseClient().rpc('admin_set_zone_review', {
    p_request_id: requestId,
    p_zone_review_status: status,
    p_reason: reason.trim() || null,
  })
  if (error) throw error
}

export async function getAdminUsers() {
  const { data, error } = await getSupabaseClient().rpc('admin_list_users')
  if (error) throw error
  return data
}

export async function addAdminUser(email: string) {
  const { error } = await getSupabaseClient().rpc('admin_add_user', { p_email: email.trim() })
  if (error) throw error
}

export async function removeAdminUser(userId: string) {
  const { error } = await getSupabaseClient().rpc('admin_remove_user', { p_user_id: userId })
  if (error) throw error
}

export async function getAdminKycDocumentUrl(path: string) {
  const { data, error } = await getSupabaseClient()
    .storage
    .from(kycBucket)
    .createSignedUrl(path, 300)
  if (error) throw error
  return data.signedUrl
}

export async function getMyAccountApplication(): Promise<AccountApplicationSummary | null> {
  const { data, error } = await getSupabaseClient()
    .from('account_applications')
    .select('account_type, status, full_name, contact_phone, rejection_reason, submitted_at')
    .maybeSingle()

  if (error) throw error
  return data
}

function getFileExtension(file: File) {
  if (file.type === 'application/pdf') return 'pdf'
  if (file.type === 'image/png') return 'png'
  return 'jpg'
}

async function uploadKycFile(userId: string, file: File) {
  const path = `${userId}/${crypto.randomUUID()}.${getFileExtension(file)}`
  const { error } = await getSupabaseClient()
    .storage
    .from(kycBucket)
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) throw error
  return path
}

export async function submitAccountApplication(values: AccountApplicationValues) {
  const client = getSupabaseClient()
  const { data: { user }, error: userError } = await client.auth.getUser()
  if (userError) throw userError
  if (!user) throw new Error('Sign in before submitting your account details.')

  const uploadedPaths: string[] = []

  try {
    let governmentIdPath: string | null = null
    let selfiePath: string | null = null
    let cacDocumentPath: string | null = null

    if (values.accountType !== 'customer') {
      if (!values.governmentIdDocument || !values.selfie) {
        throw new Error('Upload the required identity document and selfie.')
      }
      governmentIdPath = await uploadKycFile(user.id, values.governmentIdDocument)
      uploadedPaths.push(governmentIdPath)
      selfiePath = await uploadKycFile(user.id, values.selfie)
      uploadedPaths.push(selfiePath)
    }

    if (values.accountType === 'business' && values.cacRegistered) {
      if (!values.cacDocument) throw new Error('Upload the CAC registration document.')
      cacDocumentPath = await uploadKycFile(user.id, values.cacDocument)
      uploadedPaths.push(cacDocumentPath)
    }

    const { error } = await client.rpc('submit_account_application', {
      p_account_type: values.accountType,
      p_full_name: values.fullName.trim(),
      p_contact_phone: normalizeNigerianPhone(values.contactPhone),
      p_business_name: values.accountType === 'business' ? values.businessName?.trim() || null : null,
      p_business_address: values.accountType === 'business' ? values.businessAddress?.trim() || null : null,
      p_cac_registration_number: values.accountType === 'business' && values.cacRegistered
        ? values.cacRegistrationNumber?.trim() || null
        : null,
      p_cac_document_path: cacDocumentPath,
      p_owner_name: values.accountType === 'business' ? values.ownerName?.trim() || null : null,
      p_government_id_number: values.accountType !== 'customer' ? values.governmentIdNumber?.trim() || null : null,
      p_government_id_path: governmentIdPath,
      p_selfie_path: selfiePath,
      p_home_address: values.accountType === 'runner' ? values.homeAddress?.trim() || null : null,
    })

    if (error) throw error
  } catch (cause) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await client.storage.from(kycBucket).remove(uploadedPaths)
      if (cleanupError) {
        const causeMessage = cause instanceof Error ? cause.message : 'The application could not be submitted.'
        throw new Error(`${causeMessage} Uploaded documents could not be removed; contact OJAH support.`)
      }
    }
    throw cause
  }
}

export async function submitErrand(draft: ErrandDraft, acceptedTerms: boolean): Promise<{ reference: string }> {
  const { data, error } = await getSupabaseClient().rpc('submit_errand', {
    p_category: draft.category,
    p_description: draft.description.trim(),
    p_shop: draft.shop.trim() || null,
    p_budget: draft.budget.trim() || null,
    p_substitution: draft.substitution,
    p_address: draft.address.trim(),
    p_landmark: draft.landmark.trim(),
    p_when: draft.when,
    p_scheduled_for: draft.when === 'scheduled' ? draft.scheduledFor : null,
    p_whatsapp: null,
    p_terms_accepted: acceptedTerms,
  })

  if (error) throw new Error(error.message)

  const reference = data?.[0]?.reference
  if (typeof reference !== 'string' || reference.length === 0) {
    throw new Error('The server saved the request but did not return its reference. Contact OJAH support before submitting again.')
  }

  return { reference }
}

export async function listMarketplaceProducts(search: string, category: string, offset: number) {
  const { data, error } = await getSupabaseClient().rpc('marketplace_list_products', {
    p_search: search.trim() || null,
    p_category: category || null,
    p_limit: 24,
    p_offset: offset,
  })

  if (error) throw marketplaceApiError(error)
  return data
}

export async function listMarketplaceCategories() {
  const { data, error } = await getSupabaseClient().rpc('marketplace_list_categories')
  if (error) throw marketplaceApiError(error)
  return data.map(({ category }) => category)
}

export function getMarketplaceImageUrl(path: string | null) {
  if (!path) return null
  return getSupabaseClient().storage.from(marketplaceImageBucket).getPublicUrl(path).data.publicUrl
}

function parseMarketplaceOrderItems(items: Json): MarketplaceOrderItem[] {
  if (!Array.isArray(items)) {
    throw new Error('An order response contained invalid item details. Refresh the page or contact OJAH support.')
  }

  return items.map((item) => {
    if (
      typeof item !== 'object'
      || item === null
      || Array.isArray(item)
      || typeof item.product_name !== 'string'
      || typeof item.unit_label !== 'string'
      || typeof item.unit_price_ngn !== 'number'
      || typeof item.quantity !== 'number'
    ) {
      throw new Error('An order response contained invalid item details. Refresh the page or contact OJAH support.')
    }

    return {
      product_name: item.product_name,
      unit_label: item.unit_label,
      unit_price_ngn: item.unit_price_ngn,
      quantity: item.quantity,
    }
  })
}

export async function submitMarketplaceOrder(
  vendorId: string,
  items: { product_id: string; quantity: number }[],
  customerNote: string,
) {
  const { data, error } = await getSupabaseClient().rpc('marketplace_submit_order', {
    p_vendor_id: vendorId,
    p_items: items,
    p_customer_note: customerNote.trim(),
  })

  if (error) throw marketplaceApiError(error)
  const reference = data?.[0]?.reference
  if (!reference) {
    throw new Error('The server did not return an order reference. Contact OJAH support before submitting again.')
  }

  return { reference }
}

export async function getMyMarketplaceOrders(): Promise<MarketplaceOrder[]> {
  const { data, error } = await getSupabaseClient().rpc('marketplace_my_orders')
  if (error) throw marketplaceApiError(error)
  return data.map((order) => ({ ...order, items: parseMarketplaceOrderItems(order.items) }))
}
