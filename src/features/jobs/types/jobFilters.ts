import type { JobStatus } from '@/types/jobtypes'

export type JobQuickFilter =
  | 'all'
  | 'active'
  | 'due_today'
  | 'overdue'
  | 'unassigned'
  | 'ready'
  | 'delivered'

export type JobSortOrder =
  | 'newest'
  | 'oldest'
  | 'due_date'
  | 'priority'

export interface JobFilters {
  search: string
  quickFilter: JobQuickFilter
  status: JobStatus | 'all'
  customerId: string
  productId: string
  machineId: string
  priority: 'all' | 'normal' | 'urgent'
  dateFrom: string
  dateTo: string
  sortBy: JobSortOrder
}

export const DEFAULT_JOB_FILTERS: JobFilters = {
  search: '',
  quickFilter: 'all',
  status: 'all',
  customerId: 'all',
  productId: 'all',
  machineId: 'all',
  priority: 'all',
  dateFrom: '',
  dateTo: '',
  sortBy: 'newest',
}