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
    const { jobId, toStatus, notes } = body

    if (!jobId || !toStatus) {
      return createErrorResponse('VALIDATION_ERROR', 'Missing required fields: jobId, toStatus', 400)
    }

    // Validate status enum
    const validStatuses = [
      'REQUESTED',
      'OFFERED',
      'ACCEPTED',
      'EN_ROUTE',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED',
      'EXPIRED',
      'DISPUTED',
    ]
    if (!validStatuses.includes(toStatus)) {
      return createErrorResponse('INVALID_STATUS', `Invalid status: ${toStatus}`, 400)
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Verify user has access to this job
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      return createErrorResponse('JOB_NOT_FOUND', 'Job not found', 404)
    }

    // Check authorization
    const isCustomer = job.customer_id === user.id
    const isProvider = job.assigned_provider_id === user.id
    
    if (!isCustomer && !isProvider) {
      return createErrorResponse('UNAUTHORIZED', 'You are not authorized to transition this job', 403)
    }

    // Call privileged function
    const { data, error } = await supabase.rpc('transition_job', {
      p_job_id: jobId,
      p_next_status: toStatus,
      p_actor_id: user.id,
      p_notes: notes || null,
    })

    if (error) {
      console.error('Transition error:', error)
      
      // Map DB errors to user-friendly messages
      if (error.message.includes('Invalid status transition')) {
        return createErrorResponse('INVALID_TRANSITION', error.message, 400)
      }
      
      return createErrorResponse('TRANSITION_FAILED', error.message, 500)
    }

    // Fetch updated job
    const { data: updatedJob, error: fetchError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (fetchError || !updatedJob) {
      return createErrorResponse('JOB_FETCH_FAILED', 'Failed to fetch updated job', 500)
    }

    return createSuccessResponse(updatedJob, 200)
  } catch (error) {
    console.error('Unexpected error:', error)
    return createErrorResponse(
      'INTERNAL_ERROR',
      error instanceof Error ? error.message : 'An unexpected error occurred',
      500
    )
  }
})
