import { jobService } from '@/services/mock/jobservice'
import { catalogueService } from '@/services/mock/catalogueservice'
import { getBusinessDateKey } from '@/lib/businessDates'

import type { Job } from '@/types/jobtypes'
import type { InventoryItem } from '@/types/inventorytypes'

export function calculateDashboardMetrics(
  jobs: readonly Job[],
  now = new Date(),
  inventory: readonly InventoryItem[] =
    catalogueService.getInventory(),
) {
  const activeJobs = jobService.getActiveJobs(jobs)

  const dueTodayJobs = jobService.getDueTodayJobs(
    jobs,
    now,
  )

  const overdueJobs = jobService.getOverdueJobs(
    jobs,
    now,
  )

  const readyForDeliveryJobs =
    jobService.getReadyForDeliveryJobs(jobs)

  const completedTodayJobs =
    jobService.getCompletedTodayJobs(jobs, now)

  const unassignedJobs =
    jobService.getUnassignedJobs(jobs)

  const lowStockItems = inventory.filter(
    (item) =>
      item.isActive &&
      item.currentStock <= item.minimumStock,
  )

  const recentJobs = [...jobs]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .slice(0, 6)

  return {
    totalJobs: jobs.length,

    activeJobs: activeJobs.length,
    dueToday: dueTodayJobs.length,
    overdueJobs: overdueJobs.length,

    readyForDelivery: readyForDeliveryJobs.length,
    completedToday: completedTodayJobs.length,

    unassignedJobs: unassignedJobs.length,
    lowStockItems: lowStockItems.length,

    recentJobs,

    attention: {
      overdueJobs,
      unassignedJobs,
      lowStockItems,
    },
  }
}

export function getDashboardGreeting(
  now = new Date(),
): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now),
  )

  if (hour < 12) {
    return 'Good morning'
  }

  if (hour < 17) {
    return 'Good afternoon'
  }

  return 'Good evening'
}

export function getCurrentMonthLabel(
  now = new Date(),
): string {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(now)
}

export function formatChartDate(
  date: string,
): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(
    new Date(`${date}T00:00:00+05:30`),
  )
}

export function isOverdue(
  job: Job,
  now = new Date(),
): boolean {
  return (
    job.status !== 'delivered' &&
    getBusinessDateKey(job.dueDate) <
      getBusinessDateKey(now)
  )
}

export type DashboardMetrics = ReturnType<
  typeof calculateDashboardMetrics
>