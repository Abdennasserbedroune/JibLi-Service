import type {
  Job,
  Offer,
  JobEvent,
  UserProfile,
  ProviderProfile,
  Payment,
  Review,
  CreateJobRequest,
  AcceptOfferRequest,
  TransitionJobRequest,
  JobStatus,
  OfferStatus,
  ApiResponse,
  ApiError,
} from './types';
import { getSupabase, invokeEdgeFunction, SdkError } from './client';

/**
 * JOBS API
 */
export const jobs = {
  /**
   * Create a new job request
   */
  create: async (payload: CreateJobRequest): Promise<Job> => {
    return invokeEdgeFunction<Job>('jobs-create', payload);
  },

  /**
   * List current user's jobs
   */
  listMine: async (params?: {
    status?: JobStatus;
    limit?: number;
    offset?: number;
  }): Promise<Job[]> => {
    const supabase = getSupabase();
    
    let query = supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (params?.status) {
      query = query.eq('status', params.status);
    }
    
    if (params?.limit) {
      query = query.limit(params.limit);
    }
    
    if (params?.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 50) - 1);
    }
    
    const { data, error } = await query;
    
    if (error) {
      throw new SdkError('QUERY_ERROR', error.message);
    }
    
    return data as Job[];
  },

  /**
   * Get a job by ID
   */
  getById: async (id: string): Promise<Job> => {
    const supabase = getSupabase();
    
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      throw new SdkError('QUERY_ERROR', error.message);
    }
    
    return data as Job;
  },

  /**
   * Get job events for a job
   */
  getEvents: async (jobId: string): Promise<JobEvent[]> => {
    const supabase = getSupabase();
    
    const { data, error } = await supabase
      .from('job_events')
      .select('*')
      .eq('job_id', jobId)
      .order('created_at', { ascending: true });
    
    if (error) {
      throw new SdkError('QUERY_ERROR', error.message);
    }
    
    return data as JobEvent[];
  },

  /**
   * Transition a job to a new status
   */
  transition: async (payload: TransitionJobRequest): Promise<Job> => {
    return invokeEdgeFunction<Job>('jobs-transition', {
      jobId: payload.jobId,
      toStatus: payload.toStatus,
      notes: payload.notes,
    });
  },

  /**
   * Cancel a job
   */
  cancel: async (jobId: string, reason?: string): Promise<Job> => {
    return invokeEdgeFunction<Job>('jobs-transition', {
      jobId,
      toStatus: 'CANCELLED',
      notes: reason,
    });
  },
};

/**
 * OFFERS API
 */
export const offers = {
  /**
   * List offers for the current provider
   */
  listMine: async (params?: {
    status?: OfferStatus;
    limit?: number;
    offset?: number;
  }): Promise<Offer[]> => {
    const supabase = getSupabase();
    
    let query = supabase
      .from('job_offers')
      .select('*, jobs(*)')
      .order('created_at', { ascending: false });
    
    if (params?.status) {
      query = query.eq('status', params.status);
    }
    
    if (params?.limit) {
      query = query.limit(params.limit);
    }
    
    if (params?.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 50) - 1);
    }
    
    const { data, error } = await query;
    
    if (error) {
      throw new SdkError('QUERY_ERROR', error.message);
    }
    
    return data as Offer[];
  },

  /**
   * Accept an offer
   */
  accept: async (offerId: string): Promise<Offer> => {
    return invokeEdgeFunction<Offer>('offers-accept', { offerId });
  },

  /**
   * Decline an offer
   */
  decline: async (offerId: string, reason?: string): Promise<Offer> => {
    const supabase = getSupabase();
    
    const { data, error } = await supabase
      .from('job_offers')
      .update({ status: 'DECLINED', responded_at: new Date().toISOString() })
      .eq('id', offerId)
      .select()
      .single();
    
    if (error) {
      throw new SdkError('UPDATE_ERROR', error.message);
    }
    
    return data as Offer;
  },

  /**
   * Get offers for a specific job
   */
  listForJob: async (jobId: string): Promise<Offer[]> => {
    const supabase = getSupabase();
    
    const { data, error } = await supabase
      .from('job_offers')
      .select('*')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false });
    
    if (error) {
      throw new SdkError('QUERY_ERROR', error.message);
    }
    
    return data as Offer[];
  },
};

/**
 * USERS API
 */
export const users = {
  /**
   * Get current user's profile
   */
  getProfile: async (): Promise<UserProfile> => {
    throw new Error('NotImplemented - User profile will be implemented in Milestone 1');
  },

  /**
   * Update current user's profile
   */
  updateProfile: async (updates: {
    fullName?: string;
    avatarUrl?: string;
  }): Promise<UserProfile> => {
    throw new Error('NotImplemented - Profile update will be implemented in Milestone 1');
  },
};

/**
 * PROVIDERS API
 */
export const providers = {
  /**
   * Get provider profile
   */
  getProfile: async (providerId: string): Promise<ProviderProfile> => {
    throw new Error('NotImplemented - Provider profile will be implemented in Milestone 1');
  },

  /**
   * Update provider profile
   */
  updateProfile: async (updates: {
    phone?: string;
    bio?: string;
    isOnline?: boolean;
  }): Promise<ProviderProfile> => {
    throw new Error('NotImplemented - Provider profile update will be implemented in Milestone 1');
  },

  /**
   * Toggle online status
   */
  toggleOnline: async (isOnline: boolean): Promise<ProviderProfile> => {
    throw new Error('NotImplemented - Online status toggle will be implemented in Milestone 1');
  },
};

/**
 * PAYMENTS API
 */
export const payments = {
  /**
   * Get payment for a job
   */
  getByJobId: async (jobId: string): Promise<Payment> => {
    throw new Error('NotImplemented - Payment retrieval will be implemented in Milestone 2');
  },

  /**
   * Create payment intent for a job
   */
  createPaymentIntent: async (jobId: string): Promise<Payment> => {
    throw new Error('NotImplemented - Payment intent creation will be implemented in Milestone 2');
  },
};

/**
 * REVIEWS API
 */
export const reviews = {
  /**
   * Get reviews for a provider
   */
  listForProvider: async (providerId: string): Promise<Review[]> => {
    throw new Error('NotImplemented - Review listing will be implemented in Milestone 2');
  },

  /**
   * Create a review for a completed job
   */
  create: async (payload: {
    jobId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> => {
    throw new Error('NotImplemented - Review creation will be implemented in Milestone 2');
  },
};

/**
 * SERVICES API
 */
export const services = {
  /**
   * List all active services
   */
  list: async (): Promise<any[]> => {
    throw new Error('NotImplemented - Services listing will be implemented in Milestone 1');
  },

  /**
   * Get service by ID
   */
  getById: async (id: string): Promise<any> => {
    throw new Error('NotImplemented - Service retrieval will be implemented in Milestone 1');
  },
};

/**
 * CITIES API
 */
export const cities = {
  /**
   * List all active cities
   */
  list: async (): Promise<any[]> => {
    throw new Error('NotImplemented - Cities listing will be implemented in Milestone 1');
  },

  /**
   * Get city by ID
   */
  getById: async (id: string): Promise<any> => {
    throw new Error('NotImplemented - City retrieval will be implemented in Milestone 1');
  },
};
