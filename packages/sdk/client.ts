/**
 * JIBLI SDK CLIENT
 * 
 * Centralized HTTP client for making requests to Supabase Edge Functions
 * and direct Supabase queries with RLS.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { ApiError } from './types'

export class SdkError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'SdkError'
  }
}

let supabaseInstance: SupabaseClient | null = null

/**
 * Initialize the SDK with Supabase credentials
 */
export function initializeSdk(supabaseUrl: string, supabaseAnonKey: string) {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  })
  return supabaseInstance
}

/**
 * Get the current Supabase instance
 */
export function getSupabase(): SupabaseClient {
  if (!supabaseInstance) {
    throw new Error('SDK not initialized. Call initializeSdk() first.')
  }
  return supabaseInstance
}

/**
 * Make a request to a Supabase Edge Function
 */
export async function invokeEdgeFunction<T = unknown>(
  functionName: string,
  payload?: Record<string, unknown>
): Promise<T> {
  const supabase = getSupabase()
  
  const { data, error } = await supabase.functions.invoke(functionName, {
    body: payload,
  })

  if (error) {
    throw new SdkError('EDGE_FUNCTION_ERROR', error.message)
  }

  // Handle API error responses
  if (data?.error) {
    const apiError = data.error as ApiError
    throw new SdkError(apiError.code, apiError.message, apiError.details)
  }

  return data?.data as T
}

/**
 * Get current authenticated session
 */
export async function getSession() {
  const supabase = getSupabase()
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    throw new SdkError('SESSION_ERROR', error.message)
  }
  
  return session
}

/**
 * Get current user
 */
export async function getUser() {
  const supabase = getSupabase()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    throw new SdkError('USER_ERROR', error.message)
  }
  
  return user
}
