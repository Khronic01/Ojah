import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, getSupabaseClient } from '../../lib/supabase'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [configuration] = useState(() => {
    if (!isSupabaseConfigured) return { client: null, error: '' }

    try {
      return { client: getSupabaseClient(), error: '' }
    } catch (cause) {
      return {
        client: null,
        error: cause instanceof Error ? cause.message : 'Supabase configuration is invalid.',
      }
    }
  })
  const [session, setSession] = useState<Session | null>(null)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [loading, setLoading] = useState(Boolean(configuration.client))

  useEffect(() => {
    if (!configuration.client) return

    const { data: { subscription } } = configuration.client.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      if (event === 'SIGNED_OUT') setPasswordRecovery(false)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [configuration])

  return (
    <AuthContext value={{
      configured: isSupabaseConfigured,
      configurationError: configuration.error,
      loading,
      session,
      passwordRecovery,
      clearPasswordRecovery: () => setPasswordRecovery(false),
    }}>
      {children}
    </AuthContext>
  )
}
