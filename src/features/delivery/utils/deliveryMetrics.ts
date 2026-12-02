import {
  isToday,
  isPastBusinessDate,
} from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'

export function getDeliveryMetrics(
  jobs: readonly Job[],
  now = new Date(),
) {
  const ready = jobs.filter(
    (job) => job.status === 'completed',
  )

  const delivered = jobs.filter(
    (job) => job.status === 'delivered',
  )

  const deliveredToday = delivered.filter(
    (job) =>
      job.deliveredAt !== null &&
      isToday(job.deliveredAt, now),
  )

  const overdue = ready.filter(
    (job) => isPastBusinessDate(job.dueDate, now),
  )

  const dueToday = ready.filter(
    (job) => isToday(job.dueDate, now),
  )

  return {
    ready: ready.length,
    delivered: delivered.length,
    deliveredToday: deliveredToday.length,
    overdue: overdue.length,
    dueToday: dueToday.length,
  }
}

export function getDeliveryHistory(job: Job) {
  return [...job.statusHistory]
    .reverse()
    .find(
      (entry) => entry.newStatus === 'delivered',
    )
}