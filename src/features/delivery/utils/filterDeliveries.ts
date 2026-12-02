import {
  getBusinessDateKey,
  isToday,
  isPastBusinessDate,
} from '@/lib/businessDates'

import { catalogueService } from '@/services/mock/catalogueservice'

import type { Job } from '@/types/jobtypes'
import type { DeliveryFilters } from '../types/deliverytypes'

export function filterDeliveries(
  jobs: readonly Job[],
  filters: DeliveryFilters,
  now = new Date(),
): Job[] {
  const search = filters.search.trim().toLowerCase()

  return jobs
    .filter((job) => {
      if (
        job.status !== 'completed' &&
        job.status !== 'delivered'
      ) {
        return false
      }

      const customer =
        catalogueService.getCustomerById(job.customerId)

      const product =
        catalogueService.getProductById(job.productId)

      const searchableText = [
        job.jobNumber,
        job.title,
        customer?.name,
        customer?.contactPerson,
        customer?.phone,
        product?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      if (
        search &&
        !search
          .split(/\s+/)
          .every((word) => searchableText.includes(word))
      ) {
        return false
      }

      if (
        filters.customerId !== 'all' &&
        job.customerId !== filters.customerId
      ) {
        return false
      }

      const dueDate = getBusinessDateKey(job.dueDate)

      if (
        filters.dateFrom &&
        dueDate < filters.dateFrom
      ) {
        return false
      }

      if (
        filters.dateTo &&
        dueDate > filters.dateTo
      ) {
        return false
      }

      switch (filters.status) {
        case 'ready':
          return job.status === 'completed'

        case 'due_today':
          return (
            job.status === 'completed' &&
            isToday(job.dueDate, now)
          )

        case 'overdue':
          return (
            job.status === 'completed' &&
            isPastBusinessDate(job.dueDate, now)
          )

        case 'delivered':
          return job.status === 'delivered'

        case 'delivered_today':
          return (
            job.status === 'delivered' &&
            job.deliveredAt !== null &&
            isToday(job.deliveredAt, now)
          )

        default:
          return true
      }
    })
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'completed' ? -1 : 1
      }

      if (
        a.status === 'delivered' &&
        b.status === 'delivered'
      ) {
        return (
          new Date(b.deliveredAt ?? b.updatedAt).getTime() -
          new Date(a.deliveredAt ?? a.updatedAt).getTime()
        )
      }

      return (
        new Date(a.dueDate).getTime() -
        new Date(b.dueDate).getTime()
      )
    })
}