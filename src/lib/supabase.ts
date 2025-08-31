import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for browser usage
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// Database types (will be generated from Supabase)
export interface Database {
  public: {
    Tables: {
      shops: {
        Row: {
          id: string
          shop_domain: string
          access_token: string
          created_at: string
          updated_at: string
          is_active: boolean
          plan: string
        }
        Insert: {
          id?: string
          shop_domain: string
          access_token: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          plan?: string
        }
        Update: {
          id?: string
          shop_domain?: string
          access_token?: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          plan?: string
        }
      }
      documents: {
        Row: {
          id: string
          shop_id: string
          content: string
          embedding: number[]
          metadata: any
          source: string
          created_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          content: string
          embedding: number[]
          metadata?: any
          source: string
          created_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          content?: string
          embedding?: number[]
          metadata?: any
          source?: string
          created_at?: string
        }
      }
      query_logs: {
        Row: {
          id: string
          shop_id: string
          query: string
          retrieved_context_ids: string[]
          llm_used: string
          token_usage: number
          response_latency: number
          final_response: string
          created_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          query: string
          retrieved_context_ids?: string[]
          llm_used: string
          token_usage: number
          response_latency: number
          final_response: string
          created_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          query?: string
          retrieved_context_ids?: string[]
          llm_used?: string
          token_usage?: number
          response_latency?: number
          final_response?: string
          created_at?: string
        }
      }
    }
  }
}
