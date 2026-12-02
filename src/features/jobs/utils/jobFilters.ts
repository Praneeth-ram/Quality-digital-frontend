import { ACTIVE_JOB_STATUSES } from '@/config/business'

import { catalogueService } from '@/services/mock/catalogueservice'
import { jobService } from '@/services/mock/jobservice'

import { getBusinessDateKey } from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'
import type { Machine } from '@/types/machinetypes'

import type { JobFilters } from '../types/jobFilters'

export function filterJobs(
  jobs: readonly Job[],
  machines: readonly Machine[],
  filters: JobFilters,
  now = new Date(),
): Job[] {
  let result = [...jobs]

  switch (filters.quickFilter) {
    case 'active':
      result = jobService.getActiveJobs(result)
      break

    case 'due_today':
      result = jobService.getDueTodayJobs(result, now)
      break

    case 'overdue':
      result = jobService.getOverdueJobs(result, now)
      break

    case 'unassigned':
      result = jobService.getUnassignedJobs(result)
      break

    case 'ready':
      result = jobService.getReadyForDeliveryJobs(result)
      break

    case 'delivered':
      result = result.filter(
        (job) => job.status === 'delivered',
      )
      break
  }

  const search = filters.search.trim().toLowerCase()

  if (search) {
    result = result.filter((job) => {
      const customer =
        catalogueService.getCustomerById(job.customerId)

      const product =
        catalogueService.getProductById(job.productId)

      const machine = machines.find(
        (item) => item.id === job.machineId,
      )

      const operator = job.operatorId
        ? catalogueService.getUserById(job.operatorId)
        : null

      const searchableText = [
        job.jobNumber,
        job.title,
        job.description,
        customer?.name,
        product?.name,
        machine?.name,
        operator?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return search
        .split(/\s+/)
        .every((word) => searchableText.includes(word))
    })
  }

  if (filters.status !== 'all') {
    result = result.filter(
      (job) => job.status === filters.status,
    )
  }

  if (filters.customerId !== 'all') {
    result = result.filter(
      (job) => job.customerId === filters.customerId,
    )
  }

  if (filters.productId !== 'all') {
    result = result.filter(
      (job) => job.productId === filters.productId,
    )
  }

  if (filters.machineId !== 'all') {
    result = result.filter((job) =>
      filters.machineId === 'unassigned'
        ? job.machineId === null
        : job.machineId === filters.machineId,
    )
  }

  if (filters.priority !== 'all') {
    result = result.filter(
      (job) => job.priority === filters.priority,
    )
  }

  if (filters.dateFrom) {
    result = result.filter(
      (job) =>
        getBusinessDateKey(job.dueDate) >= filters.dateFrom,
    )
  }

  if (filters.dateTo) {
    result = result.filter(
      (job) =>
        getBusinessDateKey(job.dueDate) <= filters.dateTo,
    )
  }

  return result.sort((first, second) => {
    switch (filters.sortBy) {
      case 'oldest':
        return (
          new Date(first.createdAt).getTime() -
          new Date(second.createdAt).getTime()
        )

      case 'due_date':
        return first.dueDate.localeCompare(second.dueDate)

      case 'priority':
        return (
          Number(second.priority === 'urgent') -
            Number(first.priority === 'urgent') ||
          first.dueDate.localeCompare(second.dueDate)
        )

      default:
        return (
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
        )
    }
  })
}

export function calculateJobCounts(
  jobs: readonly Job[],
  now = new Date(),
) {
  return {
    all: jobs.length,

    active: jobs.filter((job) =>
      ACTIVE_JOB_STATUSES.includes(job.status),
    ).length,

    due_today: jobService.getDueTodayJobs(jobs, now).length,

    overdue: jobService.getOverdueJobs(jobs, now).length,

    unassigned: jobService.getUnassignedJobs(jobs).length,

    ready: jobService.getReadyForDeliveryJobs(jobs).length,

    delivered: jobs.filter(
      (job) => job.status === 'delivered',
    ).length,
  }
}

export type JobCounts = ReturnType<typeof calculateJobCounts>