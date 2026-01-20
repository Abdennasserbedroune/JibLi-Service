/**
 * @jibli/sdk - Typed API Client for JibLi-Service
 *
 * This package provides a type-safe client for interacting with the JibLi-Service API.
 * It includes:
 * - Typed API methods for all domains (jobs, offers, users, providers, payments, reviews)
 * - Zod schemas for type validation
 * - Realtime subscription helpers (Milestone 2+)
 *
 * @example
 * import { jobs, offers } from '@jibli/sdk';
 *
 * // Create a job
 * const job = await jobs.create({
 *   serviceId: '...',
 *   cityId: '...',
 *   addressId: '...',
 * });
 *
 * // Accept an offer
 * const offer = await offers.accept('offer-id');
 */

// Client initialization
export * from './client';

// API Methods
export * from './sdk';

// Types and Schemas
export * from './types';

// Realtime Subscriptions
export * from './realtime';
