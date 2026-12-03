export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      account_applications: {
        Row: {
          user_id: string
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
        Insert: {
          user_id: string
          account_type: 'customer' | 'runner' | 'business'
          status?: 'pending_review' | 'approved' | 'rejected'
          full_name: string
          contact_phone: string
          business_name?: string | null
          business_address?: string | null
          cac_registration_number?: string | null
          cac_document_path?: string | null
          owner_name?: string | null
          government_id_number?: string | null
          government_id_path?: string | null
          selfie_path?: string | null
          home_address?: string | null
          rejection_reason?: string | null
          submitted_at?: string
          reviewed_at?: string | null
        }
        Update: {
          user_id?: string
          account_type?: 'customer' | 'runner' | 'business'
          status?: 'pending_review' | 'approved' | 'rejected'
          full_name?: string
          contact_phone?: string
          business_name?: string | null
          business_address?: string | null
          cac_registration_number?: string | null
          cac_document_path?: string | null
          owner_name?: string | null
          government_id_number?: string | null
          government_id_path?: string | null
          selfie_path?: string | null
          home_address?: string | null
          rejection_reason?: string | null
          submitted_at?: string
          reviewed_at?: string | null
        }
        Relationships: []
      }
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
          zone_review_reason: string | null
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
          zone_review_reason?: string | null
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
          zone_review_reason?: string | null
          terms_accepted_at?: string
          created_at?: string
        }
        Relationships: []
      }
      marketplace_products: {
        Row: {
          id: string
          vendor_id: string
          name: string
          description: string
          category: string
          price_ngn: number
          unit_label: string
          image_path: string | null
          publication_status: 'pending_review' | 'approved' | 'rejected'
          is_available: boolean
          moderation_note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          name: string
          description?: string
          category: string
          price_ngn: number
          unit_label?: string
          image_path?: string | null
          publication_status?: 'pending_review' | 'approved' | 'rejected'
          is_available?: boolean
          moderation_note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          name?: string
          description?: string
          category?: string
          price_ngn?: number
          unit_label?: string
          image_path?: string | null
          publication_status?: 'pending_review' | 'approved' | 'rejected'
          is_available?: boolean
          moderation_note?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketplace_orders: {
        Row: {
          id: string
          reference: string
          customer_id: string
          vendor_id: string
          status: 'submitted' | 'accepted' | 'declined' | 'completed'
          customer_note: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reference: string
          customer_id: string
          vendor_id: string
          status?: 'submitted' | 'accepted' | 'declined' | 'completed'
          customer_note?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reference?: string
          customer_id?: string
          vendor_id?: string
          status?: 'submitted' | 'accepted' | 'declined' | 'completed'
          customer_note?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketplace_order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          product_name_snapshot: string
          unit_label_snapshot: string
          unit_price_ngn_snapshot: number
          quantity: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          product_name_snapshot: string
          unit_label_snapshot: string
          unit_price_ngn_snapshot: number
          quantity: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          product_name_snapshot?: string
          unit_label_snapshot?: string
          unit_price_ngn_snapshot?: number
          quantity?: number
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      submit_account_application: {
        Args: {
          p_account_type: string
          p_full_name: string
          p_contact_phone: string
          p_business_name: string | null
          p_business_address: string | null
          p_cac_registration_number: string | null
          p_cac_document_path: string | null
          p_owner_name: string | null
          p_government_id_number: string | null
          p_government_id_path: string | null
          p_selfie_path: string | null
          p_home_address: string | null
        }
        Returns: undefined
      }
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
          p_whatsapp: string | null
          p_terms_accepted: boolean
        }
        Returns: { reference: string }[]
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      admin_list_applications: {
        Args: Record<PropertyKey, never>
        Returns: {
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
        }[]
      }
      admin_review_application: {
        Args: {
          p_user_id: string
          p_decision: string
          p_rejection_reason?: string | null
        }
        Returns: undefined
      }
      admin_list_errands: {
        Args: Record<PropertyKey, never>
        Returns: {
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
        }[]
      }
      admin_set_zone_review: {
        Args: {
          p_request_id: string
          p_zone_review_status: string
          p_reason?: string | null
        }
        Returns: undefined
      }
      admin_list_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
          email: string | null
          added_at: string
          added_by_email: string | null
        }[]
      }
      admin_add_user: {
        Args: { p_email: string }
        Returns: undefined
      }
      admin_remove_user: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      marketplace_is_approved_vendor: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      marketplace_list_products: {
        Args: {
          p_search: string | null
          p_category: string | null
          p_limit: number
          p_offset: number
        }
        Returns: {
          id: string
          vendor_id: string
          vendor_name: string
          name: string
          description: string
          category: string
          price_ngn: number
          unit_label: string
          image_path: string | null
          created_at: string
        }[]
      }
      marketplace_list_categories: {
        Args: Record<PropertyKey, never>
        Returns: { category: string }[]
      }
      marketplace_submit_order: {
        Args: {
          p_vendor_id: string
          p_items: Json
          p_customer_note?: string
        }
        Returns: { reference: string }[]
      }
      marketplace_my_orders: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          reference: string
          vendor_name: string
          status: string
          customer_note: string
          subtotal_ngn: number
          items: Json
          created_at: string
        }[]
      }
      admin_list_marketplace_products: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          vendor_id: string
          vendor_name: string
          name: string
          category: string
          price_ngn: number
          publication_status: string
          is_available: boolean
          moderation_note: string | null
          created_at: string
        }[]
      }
      admin_review_marketplace_product: {
        Args: {
          p_product_id: string
          p_decision: string
          p_reason?: string | null
        }
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
