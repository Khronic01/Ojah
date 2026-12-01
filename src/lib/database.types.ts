export type Database = {
  public: {
    Tables: {
      errand_requests: {
        Row: {
          id: string
          reference: string
          customer_id: string | null
          category: 'shopping' | 'pickup' | 'personal' | 'business' | 'other'
          description: string
          shop: string
          budget_ngn: number | null
          substitution: 'ask' | 'similar' | 'skip'
          address: string
          landmark: string
          requested_when: 'asap' | 'scheduled'
          scheduled_for: string | null
          whatsapp: string
          status: string
          zone_review_status: 'pending' | 'approved' | 'rejected'
          terms_accepted_at: string
          created_at: string
        }
        Insert: {
          id?: string
          reference?: string
          customer_id?: string | null
          category: 'shopping' | 'pickup' | 'personal' | 'business' | 'other'
          description: string
          shop?: string
          budget_ngn?: number | null
          substitution: 'ask' | 'similar' | 'skip'
          address: string
          landmark: string
          requested_when: 'asap' | 'scheduled'
          scheduled_for?: string | null
          whatsapp: string
          status?: string
          zone_review_status?: 'pending' | 'approved' | 'rejected'
          terms_accepted_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          reference?: string
          customer_id?: string | null
          category?: 'shopping' | 'pickup' | 'personal' | 'business' | 'other'
          description?: string
          shop?: string
          budget_ngn?: number | null
          substitution?: 'ask' | 'similar' | 'skip'
          address?: string
          landmark?: string
          requested_when?: 'asap' | 'scheduled'
          scheduled_for?: string | null
          whatsapp?: string
          status?: string
          zone_review_status?: 'pending' | 'approved' | 'rejected'
          terms_accepted_at?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      submit_errand: {
        Args: {
          p_category: string
          p_description: string
          p_shop: string | null
          p_budget: string | null
          p_substitution: string
          p_address: string
          p_landmark: string
          p_when: string
          p_scheduled_for: string | null
          p_whatsapp: string
          p_terms_accepted: boolean
        }
        Returns: { reference: string }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
