import { catalogueService } from '@/services/mock/catalogueservice'

import type { Job } from '@/types/jobtypes'

import type {
  MachineOverview,
} from '@/services/mock/productionservice'

import type {
  ProductionFilters,
} from '../types/productionFilters'

export function sortProductionJobs(
  jobs: readonly Job[],
): Job[] {
  return [...jobs].sort(
    (first, second) =>
      Number(second.priority === 'urgent') -
        Number(first.priority === 'urgent') ||
      new Date(first.dueDate).getTime() -
        new Date(second.dueDate).getTime() ||
      new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime(),
  )
}

export function matchesProductionJob(
  job: Job,
  filters: ProductionFilters,
  overview: readonly MachineOverview[],
): boolean {
  if (
    filters.machineId !== 'all' &&
    job.machineId !== filters.machineId
  ) {
    return false
  }

  if (
    filters.operatorId !== 'all' &&
    job.operatorId !== filters.operatorId
  ) {
    return false
  }

  if (
    filters.jobStatus !== 'all' &&
    job.status !== filters.jobStatus
  ) {
    return false
  }

  if (
    filters.priority !== 'all' &&
    job.priority !== filters.priority
  ) {
    return false
  }

  const machine = overview.find(
    (item) => item.machine.id === job.machineId,
  )

  if (
    filters.machineStatus !== 'all' &&
    machine?.status !== filters.machineStatus
  ) {
    return false
  }

  const search = filters.search.trim().toLowerCase()

  if (!search) {
    return true
  }

  const customer =
    catalogueService.getCustomerById(job.customerId)

  const product =
    catalogueService.getProductById(job.productId)

  const operator = job.operatorId
    ? catalogueService.getUserById(job.operatorId)
    : null

  const searchableText = [
    job.jobNumber,
    job.title,
    job.description,
    customer?.name,
    product?.name,
    machine?.machine.name,
    machine?.machine.machineNumber,
    operator?.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return search
    .split(/\s+/)
    .every((word) => searchableText.includes(word))
}

export function filterMachineOverview(
  overview: readonly MachineOverview[],
  filters: ProductionFilters,
): MachineOverview[] {
  return overview.filter((item) => {
    if (
      filters.machineId !== 'all' &&
      item.machine.id !== filters.machineId
    ) {
      return false
    }

    if (
      filters.machineStatus !== 'all' &&
      item.status !== filters.machineStatus
    ) {
      return false
    }

    const machineJobs = [
      ...(item.currentJob ? [item.currentJob] : []),
      ...item.queuedJobs,
    ]

    const hasJobFilters =
      filters.jobStatus !== 'all' ||
      filters.priority !== 'all'

    const operatorMatches =
      filters.operatorId === 'all' ||
      item.machine.assignedOperatorId ===
        filters.operatorId ||
      machineJobs.some(
        (job) => job.operatorId === filters.operatorId,
      )

    if (!operatorMatches) {
      return false
    }

    const matchingJobs = machineJobs.some((job) =>
      matchesProductionJob(job, filters, overview),
    )

    if (hasJobFilters) {
      return matchingJobs
    }

    const search = filters.search.trim().toLowerCase()

    if (!search) {
      return true
    }

    const operator = item.machine.assignedOperatorId
      ? catalogueService.getUserById(
          item.machine.assignedOperatorId,
        )
      : null

    const machineText = [
      item.machine.name,
      item.machine.machineNumber,
      item.machine.type,
      operator?.name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return (
      search
        .split(/\s+/)
        .every((word) => machineText.includes(word)) ||
      matchingJobs
    )
  })
}