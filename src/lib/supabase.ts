import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client-side Supabase client (uses anon key - safe for browser)
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client (uses service role key - full admin access)
// Use this ONLY in server-side code (API routes, server components, etc.)
export const supabaseAdmin: SupabaseClient = createClient(supabaseUrl, supabaseServiceKey)

// Helper to get the Supabase URL
export function getSupabaseUrl(): string {
  return supabaseUrl
}

// Helper to get the publishable key
export function getSupabasePublishableKey(): string {
  return process.env.SUPABASE_PUBLISHABLE_KEY || ''
}

// Helper to get the access token
export function getSupabaseAccessToken(): string {
  return process.env.SUPABASE_ACCESS_TOKEN || ''
}
