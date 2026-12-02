import type {
  FinishingOption,
} from '@/types/producttypes'

export const JOB_STATUSES = [
  'entered',
  'assigned',
  'accepted',
  'processing',
  'finishing',
  'completed',
  'delivered',
] as const

export type JobStatus =
  (typeof JOB_STATUSES)[number]

export type JobPriority =
  | 'normal'
  | 'urgent'

export type DimensionUnit =
  | 'ft'
  | 'in'
  | 'mm'

export interface JobDimensions {
  width: number
  height: number
  unit: DimensionUnit
}

export interface JobStatusHistory {
  id: string
  previousStatus: JobStatus | null
  newStatus: JobStatus
  changedBy: string
  changedAt: string
  notes?: string
}

export interface Job {
  id: string
  jobNumber: string

  customerId: string
  productId: string

  title: string
  description?: string

  quantity: number
  dimensions?: JobDimensions

  finishingOptions: FinishingOption[]

  priority: JobPriority
  status: JobStatus

  machineId: string | null
  operatorId: string | null

  dueDate: string
  notes?: string

  createdBy: string
  createdAt: string
  updatedAt: string

  completedAt: string | null
  deliveredAt: string | null

  statusHistory: JobStatusHistory[]
}

export interface CreateJobInput {
  customerId: string
  productId: string

  title: string
  description?: string

  quantity: number
  dimensions?: JobDimensions

  finishingOptions: FinishingOption[]

  priority: JobPriority

  machineId: string | null
  operatorId: string | null

  dueDate: string
  notes?: string

  createdBy: string
}