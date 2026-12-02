import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'
import { useCustomersCatalogue } from '@/hooks/useCustomersCatalogue'

import {
  DEFAULT_DELIVERY_FILTERS,
  type DeliveryFilters,
} from '../types/deliverytypes'

import { getDeliveryMetrics } from '../utils/deliveryMetrics'
import { filterDeliveries } from '../utils/filterDeliveries'

export function useDeliveries() {
  const user = useAuthStore((state) => state.user)

  const jobs = useJobStore((state) => state.jobs)

  const machines = useMachineStore(
    (state) => state.machines,
  )

  const [now, setNow] = useState(() => new Date())

  const [filters, setFilters] =
    useState<DeliveryFilters>({
      ...DEFAULT_DELIVERY_FILTERS,
    })

  const [selectedJobId, setSelectedJobId] =
    useState<string | null>(null)

  const [confirmationJobId, setConfirmationJobId] =
    useState<string | null>(null)

  const [page, setPage] = useState(1)

  const pageSize = 10

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(new Date()),
      60_000,
    )

    return () => window.clearInterval(timer)
  }, [])

  const canManageDelivery =
    user?.isActive === true &&
    (
      user.role === 'super_admin' ||
      user.role === 'admin'
    )

  const visibleJobs = useMemo(
    () => canManageDelivery ? jobs : [],
    [jobs, canManageDelivery],
  )

  const customers = useCustomersCatalogue()

  const metrics = useMemo(
    () => getDeliveryMetrics(visibleJobs, now),
    [visibleJobs, now],
  )

  const filteredJobs = useMemo(
  () => filterDeliveries(
    visibleJobs,
    filters,
    now,
  ),
  [visibleJobs, filters, now, customers],
)

  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / pageSize),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  function updateFilter<K extends keyof DeliveryFilters>(
    key: K,
    value: DeliveryFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))

    setPage(1)
  }

  function resetFilters() {
    setFilters({
      ...DEFAULT_DELIVERY_FILTERS,
    })

    setPage(1)
  }

  const selectedJob =
    visibleJobs.find(
      (job) => job.id === selectedJobId,
    ) ?? null

  const confirmationJob =
    visibleJobs.find(
      (job) => job.id === confirmationJobId,
    ) ?? null

  return {
    user,
    now,
    machines,
    customers,
    canManageDelivery,

    filters,
    updateFilter,
    resetFilters,

    metrics,
    filteredJobs,
    paginatedJobs,

    page: currentPage,
    pageSize,
    totalPages,
    setPage,

    selectedJob,
    setSelectedJobId,

    confirmationJob,
    setConfirmationJobId,
  }
}