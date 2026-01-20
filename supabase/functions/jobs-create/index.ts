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
    const { serviceId, cityId, addressId, scheduledAt, notes } = body

    // Validate required fields
    if (!serviceId || !cityId || !addressId) {
      return createErrorResponse('VALIDATION_ERROR', 'Missing required fields: serviceId, cityId, addressId', 400)
    }

    // Create Supabase client with service role (bypasses RLS for outbox)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Verify address belongs to user
    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', addressId)
      .eq('user_id', user.id)
      .single()

    if (addressError || !address) {
      return createErrorResponse('INVALID_ADDRESS', 'Address not found or does not belong to user', 400)
    }

    // Create job
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .insert({
        customer_id: user.id,
        service_id: serviceId,
        address_id: addressId,
        status: 'REQUESTED',
        scheduled_at: scheduledAt || null,
        notes: notes || null,
      })
      .select()
      .single()

    if (jobError) {
      console.error('Job creation error:', jobError)
      return createErrorResponse('JOB_CREATE_FAILED', jobError.message, 500)
    }

    // Create initial job event
    await supabase.from('job_events').insert({
      job_id: job.id,
      event_type: 'JOB_CREATED',
      actor_id: user.id,
      actor_role: 'customer',
      metadata: { service_id: serviceId, city_id: cityId },
    })

    // Queue outbox event for dispatch
    await supabase.from('outbox_events').insert({
      type: 'JOB_CREATED',
      payload: { job_id: job.id, customer_id: user.id, service_id: serviceId },
      status: 'PENDING',
    })

    return createSuccessResponse(job, 201)
  } catch (error) {
    console.error('Unexpected error:', error)
    return createErrorResponse(
      'INTERNAL_ERROR',
      error instanceof Error ? error.message : 'An unexpected error occurred',
      500
    )
  }
})
