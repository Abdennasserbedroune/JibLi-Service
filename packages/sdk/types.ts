import { z } from 'zod';

/**
 * USER ROLE ENUMS
 */
export const UserRoleEnum = z.enum(['customer', 'provider', 'admin']);
export type UserRole = z.infer<typeof UserRoleEnum>;

/**
 * JOB STATUS ENUMS
 */
export const JobStatusEnum = z.enum([
  'REQUESTED',
  'OFFERED',
  'ACCEPTED',
  'EN_ROUTE',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'EXPIRED',
  'DISPUTED',
]);
export type JobStatus = z.infer<typeof JobStatusEnum>;

/**
 * OFFER STATUS ENUMS
 */
export const OfferStatusEnum = z.enum(['PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED']);
export type OfferStatus = z.infer<typeof OfferStatusEnum>;

/**
 * USER SCHEMAS
 */
export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().nullable(),
  avatarUrl: z.string().url().nullable(),
  role: UserRoleEnum,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * PROVIDER PROFILE SCHEMAS
 */
export const ProviderProfileSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  phone: z.string().nullable(),
  bio: z.string().nullable(),
  rating: z.number().min(0).max(5).nullable(),
  totalJobs: z.number().int().min(0).default(0),
  isVerified: z.boolean().default(false),
  isOnline: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ProviderProfile = z.infer<typeof ProviderProfileSchema>;

/**
 * CITY SCHEMAS
 */
export const CitySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  nameEn: z.string().nullable(),
  isActive: z.boolean().default(true),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type City = z.infer<typeof CitySchema>;

/**
 * SERVICE SCHEMAS
 */
export const ServiceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  icon: z.string().nullable(),
  isActive: z.boolean().default(true),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Service = z.infer<typeof ServiceSchema>;

/**
 * ADDRESS SCHEMAS
 */
export const AddressSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  street: z.string().nullable(),
  cityId: z.string().uuid(),
  postalCode: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  isDefault: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Address = z.infer<typeof AddressSchema>;

/**
 * JOB SCHEMAS
 */
export const JobSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid(),
  providerId: z.string().uuid().nullable(),
  serviceId: z.string().uuid(),
  cityId: z.string().uuid(),
  addressId: z.string().uuid(),
  status: JobStatusEnum,
  scheduledAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
  cancelledAt: z.string().datetime().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Job = z.infer<typeof JobSchema>;

/**
 * JOB EVENT SCHEMAS
 */
export const JobEventSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  fromStatus: JobStatusEnum.nullable(),
  toStatus: JobStatusEnum,
  actorId: z.string().uuid(),
  actorRole: UserRoleEnum,
  notes: z.string().nullable(),
  createdAt: z.string().datetime(),
});

export type JobEvent = z.infer<typeof JobEventSchema>;

/**
 * OFFER SCHEMAS
 */
export const OfferSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  providerId: z.string().uuid(),
  status: OfferStatusEnum,
  estimatedDuration: z.number().int().positive().nullable(), // in minutes
  priceQuote: z.number().positive().nullable(), // in MAD
  notes: z.string().nullable(),
  expiresAt: z.string().datetime().nullable(),
  respondedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Offer = z.infer<typeof OfferSchema>;

/**
 * PAYMENT SCHEMAS
 */
export const PaymentSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().default('MAD'),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED']),
  stripePaymentIntentId: z.string().nullable(),
  stripeCustomerId: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Payment = z.infer<typeof PaymentSchema>;

/**
 * REVIEW SCHEMAS
 */
export const ReviewSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  customerId: z.string().uuid(),
  providerId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Review = z.infer<typeof ReviewSchema>;

/**
 * OUTBOX EVENT SCHEMAS
 */
export const OutboxEventSchema = z.object({
  id: z.string().uuid(),
  type: z.enum([
    'JOB_CREATED',
    'OFFER_SENT',
    'OFFER_ACCEPTED',
    'JOB_ACCEPTED',
    'JOB_EN_ROUTE',
    'JOB_STARTED',
    'JOB_COMPLETED',
    'PAYMENT_CAPTURE_REQUESTED',
    'PUSH_SEND',
    'SMS_SEND',
  ]),
  payload: z.record(z.any()),
  status: z.enum(['PENDING', 'PROCESSING', 'DONE', 'FAILED']),
  error: z.string().nullable(),
  retries: z.number().int().min(0).default(0),
  nextAttemptAt: z.string().datetime().nullable(),
  processedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type OutboxEvent = z.infer<typeof OutboxEventSchema>;

/**
 * API REQUEST SCHEMAS
 */
export const CreateJobRequestSchema = z.object({
  serviceId: z.string().uuid(),
  cityId: z.string().uuid(),
  addressId: z.string().uuid(),
  scheduledAt: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
});

export type CreateJobRequest = z.infer<typeof CreateJobRequestSchema>;

export const AcceptOfferRequestSchema = z.object({
  offerId: z.string().uuid(),
});

export type AcceptOfferRequest = z.infer<typeof AcceptOfferRequestSchema>;

export const TransitionJobRequestSchema = z.object({
  jobId: z.string().uuid(),
  toStatus: JobStatusEnum,
  notes: z.string().max(1000).optional(),
});

export type TransitionJobRequest = z.infer<typeof TransitionJobRequestSchema>;

/**
 * API RESPONSE SCHEMAS
 */
export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.any()).optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

export const ApiResponseSchema = z.object({
  data: z.any(),
  error: ApiErrorSchema.optional(),
});

export type ApiResponse<T = unknown> = z.infer<typeof ApiResponseSchema> & {
  data?: T;
  error?: ApiError;
};
