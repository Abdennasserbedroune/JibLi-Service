import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, createErrorResponse, createSuccessResponse, getUserFromRequest } from '../_shared/index.ts'

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Only allow POST
    if (req.method !== 'POST') {
      return createErrorResponse('METHOD_NOT_ALLOWED', 'Only POST requests are allowed', 405)
    }

    // Get authenticated user
    const user = await getUserFromRequest(req)

    // Parse request body
    const body = await req.json()
    const { offerId } = body

    if (!offerId) {
      return createErrorResponse('VALIDATION_ERROR', 'Missing required field: offerId', 400)
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Call privileged function (SECURITY DEFINER)
    const { data, error } = await supabase.rpc('accept_offer_atomic', {
      p_offer_id: offerId,
      p_provider_id: user.id,
    })

    if (error) {
      console.error('Accept offer error:', error)
      
      // Map DB errors to user-friendly messages
      let message = error.message
      let code = 'ACCEPT_OFFER_FAILED'
      
      if (message.includes('Offer not found')) {
        return createErrorResponse('OFFER_NOT_FOUND', 'Offer not found', 404)
      }
      if (message.includes('Unauthorized')) {
        return createErrorResponse('UNAUTHORIZED', 'You are not authorized to accept this offer', 403)
      }
      if (message.includes('already responded')) {
        return createErrorResponse('ALREADY_RESPONDED', 'This offer has already been responded to', 400)
      }
      if (message.includes('expired')) {
        return createErrorResponse('OFFER_EXPIRED', 'This offer has expired', 400)
      }
      if (message.includes('no longer available')) {
        return createErrorResponse('JOB_UNAVAILABLE', 'This job is no longer available', 400)
      }
      
      return createErrorResponse(code, message, 500)
    }

    // Fetch updated offer
    const { data: offer, error: offerError } = await supabase
      .from('job_offers')
      .select('*, jobs(*)')
      .eq('id', offerId)
      .single()

    if (offerError || !offer) {
      return createErrorResponse('OFFER_FETCH_FAILED', 'Failed to fetch updated offer', 500)
    }

    return createSuccessResponse(offer, 200)
  } catch (error) {
    console.error('Unexpected error:', error)
    return createErrorResponse(
      'INTERNAL_ERROR',
      error instanceof Error ? error.message : 'An unexpected error occurred',
      500
    )
  }
})
