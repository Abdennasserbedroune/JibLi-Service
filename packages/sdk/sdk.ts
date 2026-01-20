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

/**
 * API ERROR CLASS
 */
export class SdkError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'SdkError';
  }
}

/**
 * JOBS API
 */
export const jobs = {
  /**
   * Create a new job request
   */
  create: async (payload: CreateJobRequest): Promise<Job> => {
    throw new Error('NotImplemented - Job creation will be implemented in Milestone 1 with Edge Function');
  },

  /**
   * List current user's jobs
   */
  listMine: async (params?: {
    status?: JobStatus;
    limit?: number;
    offset?: number;
  }): Promise<Job[]> => {
    throw new Error('NotImplemented - Job listing will be implemented in Milestone 1');
  },

  /**
   * Get a job by ID
   */
  getById: async (id: string): Promise<Job> => {
    throw new Error('NotImplemented - Job retrieval will be implemented in Milestone 1');
  },

  /**
   * Get job events for a job
   */
  getEvents: async (jobId: string): Promise<JobEvent[]> => {
    throw new Error('NotImplemented - Job events will be implemented in Milestone 1');
  },

  /**
   * Transition a job to a new status
   */
  transition: async (payload: TransitionJobRequest): Promise<Job> => {
    throw new Error('NotImplemented - Job transitions will be implemented in Milestone 1');
  },

  /**
   * Cancel a job
   */
  cancel: async (jobId: string, reason?: string): Promise<Job> => {
    throw new Error('NotImplemented - Job cancellation will be implemented in Milestone 1');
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
    throw new Error('NotImplemented - Offer listing will be implemented in Milestone 1');
  },

  /**
   * Accept an offer
   */
  accept: async (offerId: string): Promise<Offer> => {
    throw new Error('NotImplemented - Offer acceptance will be implemented in Milestone 1');
  },

  /**
   * Decline an offer
   */
  decline: async (offerId: string, reason?: string): Promise<Offer> => {
    throw new Error('NotImplemented - Offer decline will be implemented in Milestone 1');
  },

  /**
   * Get offers for a specific job
   */
  listForJob: async (jobId: string): Promise<Offer[]> => {
    throw new Error('NotImplemented - Offer listing will be implemented in Milestone 1');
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
