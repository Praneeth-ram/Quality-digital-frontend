import { useEffect, useMemo, useState } from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'
import { useCustomersCatalogue } from '@/hooks/useCustomersCatalogue'
import { catalogueService } from '@/services/mock/catalogueservice'

import {
  DEFAULT_JOB_FILTERS,
  type JobFilters,
} from '../types/jobFilters'

import {
  calculateJobCounts,
  filterJobs,
} from '../utils/jobFilters'

export function useJobs() {
  const user = useAuthStore((state) => state.user)
  const jobs = useJobStore((state) => state.jobs)
  const machines = useMachineStore((state) => state.machines)

  const [filters, setFilters] = useState<JobFilters>({
    ...DEFAULT_JOB_FILTERS,
  })

  const [now, setNow] = useState(() => new Date())
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [selectedJobId, setSelectedJobId] =
    useState<string | null>(null)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => window.clearInterval(interval)
  }, [])

  const customers = useCustomersCatalogue()

  const products = useMemo(
    () => catalogueService.getProducts(),
    [],
  )

  const visibleJobs = useMemo(() => {
    if (!user || !user.isActive) {
      return []
    }

    if (user.role === 'operator') {
      return jobs.filter(
        (job) => job.operatorId === user.id,
      )
    }

    if (
      user.role === 'super_admin' ||
      user.role === 'admin'
    ) {
      return jobs
    }

    return []
  }, [jobs, user])

  const counts = useMemo(
    () => calculateJobCounts(visibleJobs, now),
    [visibleJobs, now],
  )

  const filteredJobs = useMemo(
    () => filterJobs(visibleJobs, machines, filters, now),
    [visibleJobs, machines, filters, now],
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

  const selectedJob =
    visibleJobs.find((job) => job.id === selectedJobId) ??
    null

  function updateFilter<K extends keyof JobFilters>(
    key: K,
    value: JobFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))

    setPage(1)
  }

  function resetFilters() {
    setFilters({ ...DEFAULT_JOB_FILTERS })
    setPage(1)
  }

  function changePageSize(size: number) {
    setPageSize(size)
    setPage(1)
  }

  function changePage(nextPage: number) {
    setPage(Math.max(1, Math.min(nextPage, totalPages)))
  }

  const activeFilterCount = [
    filters.status !== 'all',
    filters.customerId !== 'all',
    filters.productId !== 'all',
    filters.machineId !== 'all',
    filters.priority !== 'all',
    Boolean(filters.dateFrom),
    Boolean(filters.dateTo),
  ].filter(Boolean).length

  return {
    user,
    now,

    customers,
    products,
    machines,

    counts,
    filters,
    updateFilter,
    resetFilters,
    activeFilterCount,

    filteredJobs,
    paginatedJobs,

    page: currentPage,
    pageSize,
    totalPages,
    changePage,
    changePageSize,

    selectedJob,
    setSelectedJobId,
  }
}