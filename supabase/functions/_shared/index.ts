/**
 * SHARED TYPES AND UTILITIES FOR SUPABASE EDGE FUNCTIONS
 *
 * This file contains common types and utilities used across edge functions.
 */

import { createClient } from '@supabase/supabase-js'
import { Database } from '@jibli/sdk/types'

/**
 * Create a Supabase client for edge functions
 */
export function createEdgeClient() {
  return createClient<Database>(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
}

/**
 * Standard error response format
 */
export function createErrorResponse(
  code: string,
  message: string,
  status: number = 400
): Response {
  return new Response(
    JSON.stringify({
      error: {
        code,
        message,
      },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  )
}

/**
 * Standard success response format
 */
export function createSuccessResponse<T>(data: T, status: number = 200): Response {
  return new Response(
    JSON.stringify({
      data,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  )
}

/**
 * CORS headers for edge functions
 */
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

/**
 * Handle OPTIONS requests for CORS
 */
export function handleCors(): Response {
  return new Response('ok', { headers: corsHeaders })
}
