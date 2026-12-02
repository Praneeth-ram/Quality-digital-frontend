import type {
  JobStatus,
} from '@/types/jobtypes'

export const JOB_STATUS_LABELS: Record<
  JobStatus,
  string
> = {
  entered: 'Job Entered',
  assigned: 'Assigned',
  accepted: 'Accepted',
  processing: 'Processing',
  finishing: 'Finishing',
  completed: 'Completed',
  delivered: 'Delivered',
}

export const JOB_STATUS_TRANSITIONS: Record<
  JobStatus,
  readonly JobStatus[]
> = {
  entered: ['assigned'],
  assigned: ['accepted'],
  accepted: ['processing'],
  processing: ['finishing', 'completed'],
  finishing: ['completed'],
  completed: ['delivered'],
  delivered: [],
}

export const ACTIVE_JOB_STATUSES: readonly JobStatus[] = [
  'entered',
  'assigned',
  'accepted',
  'processing',
  'finishing',
]

export const MACHINE_QUEUE_STATUSES: readonly JobStatus[] = [
  'assigned',
  'accepted',
]

export const MACHINE_ACTIVE_STATUSES: readonly JobStatus[] = [
  'processing',
  'finishing',
]

export const BUSINESS_CONFIG = {
  name: 'Quality Digital Signs',
  location: 'Triplicane',
  currency: 'INR',
  locale: 'en-IN',
  timezone: 'Asia/Kolkata',
  jobNumberPrefix: 'QD',
} as const