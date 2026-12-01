import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && publishableKey)

let client: SupabaseClient<Database> | undefined

export function getSupabaseClient() {
  if (!supabaseUrl || !publishableKey) {
    throw new Error('Supabase is not configured. Add the project URL and publishable key to .env.local.')
  }

  if (!client) {
    try {
      const parsedUrl = new URL(supabaseUrl)
      if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost') {
        throw new Error()
      }
    } catch {
      throw new Error('VITE_SUPABASE_URL must be a valid HTTPS project URL.')
    }

    client = createClient<Database>(supabaseUrl, publishableKey)
  }

  return client
}
