import type { ErrandDraft } from './types'
import { getSupabaseClient } from '../../lib/supabase'

/**
 * Central API boundary for auth and errand requests.
 */
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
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
    p_whatsapp: draft.whatsapp.trim(),
    p_terms_accepted: acceptedTerms,
  })

  if (error) throw new Error(error.message)

  const reference = data?.[0]?.reference
  if (typeof reference !== 'string' || reference.length === 0) {
    throw new Error('The server saved the request but did not return its reference. Contact OJAH support before submitting again.')
  }

  return { reference }
}
