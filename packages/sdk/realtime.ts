import type { Job, Offer } from './types';

/**
 * REALTIME SUBSCRIPTION HELPER
 *
 * This module provides helper functions for subscribing to realtime updates
 * from Supabase. The actual implementation will be added in Milestone 2+.
 */

/**
 * Subscription cleanup function type
 */
export type SubscriptionCleanup = () => void;

/**
 * Subscribe to job status changes
 *
 * @param jobId - The job ID to subscribe to
 * @param callback - Function called when job changes
 * @returns Cleanup function to unsubscribe
 *
 * @example
 * const unsubscribe = subscribeToJobChanges(jobId, (job) => {
 *   console.log('Job updated:', job.status);
 * });
 *
 * // Later, when you want to unsubscribe:
 * unsubscribe();
 */
export function subscribeToJobChanges(
  jobId: string,
  callback: (job: Job) => void
): SubscriptionCleanup {
  // Placeholder: will subscribe to realtime changes on jobs table filtered by job_id
  // Implementation in Milestone 2+
  throw new Error('NotImplemented - realtime subscriptions in Milestone 2');
}

/**
 * Subscribe to offers for a job
 *
 * @param jobId - The job ID to subscribe to
 * @param callback - Function called when offers change
 * @returns Cleanup function to unsubscribe
 */
export function subscribeToJobOffers(
  jobId: string,
  callback: (offers: Offer[]) => void
): SubscriptionCleanup {
  // Placeholder: will subscribe to realtime changes on offers table filtered by job_id
  // Implementation in Milestone 2+
  throw new Error('NotImplemented - realtime subscriptions in Milestone 2');
}

/**
 * Subscribe to provider's new offers
 *
 * @param providerId - The provider ID to subscribe to
 * @param callback - Function called when new offers arrive
 * @returns Cleanup function to unsubscribe
 */
export function subscribeToProviderOffers(
  providerId: string,
  callback: (offer: Offer) => void
): SubscriptionCleanup {
  // Placeholder: will subscribe to realtime changes on offers table filtered by provider_id
  // Implementation in Milestone 2+
  throw new Error('NotImplemented - realtime subscriptions in Milestone 2');
}

/**
 * Subscribe to customer's jobs
 *
 * @param customerId - The customer ID to subscribe to
 * @param callback - Function called when jobs change
 * @returns Cleanup function to unsubscribe
 */
export function subscribeToCustomerJobs(
  customerId: string,
  callback: (job: Job) => void
): SubscriptionCleanup {
  // Placeholder: will subscribe to realtime changes on jobs table filtered by customer_id
  // Implementation in Milestone 2+
  throw new Error('NotImplemented - realtime subscriptions in Milestone 2');
}
