/**
 * SDK Client Initialization for Web App
 * 
 * This file initializes the @jibli/sdk with the Supabase client
 */

import { initializeSdk } from '@jibli/sdk'

// Initialize SDK with environment variables
export function getInitializedSdk() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  return initializeSdk(supabaseUrl, supabaseAnonKey)
}

// Initialize on import (client-side only)
if (typeof window !== 'undefined') {
  getInitializedSdk()
}
