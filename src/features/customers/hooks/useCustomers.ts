import { useMemo, useState } from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useJobStore } from '@/stores/jobStore'

import type { CustomerType } from '@/types/customertypes'

export type CustomerFilter =
  | 'all'
  | CustomerType
  | 'periodic'

export function useCustomers() {
  const user = useAuthStore((state) => state.user)

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const customers = useCustomerStore(
    (state) => state.customers,
  )

  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const [search, setSearch] = useState('')

  const [filter, setFilter] =
    useState<CustomerFilter>('all')

  const [page, setPage] = useState(1)

  const pageSize = 10

  const canManage =
    isAuthenticated &&
    user?.isActive === true &&
    ['super_admin', 'admin'].includes(user.role)

  const visibleCustomers = useMemo(
    () => canManage
      ? customers.filter((customer) => customer.isActive)
      : [],
    [customers, canManage],
  )

  const metrics = useMemo(
    () => ({
      total: visibleCustomers.length,

      regular: visibleCustomers.filter(
        (customer) => customer.type === 'regular',
      ).length,

      oneTime: visibleCustomers.filter(
        (customer) => customer.type === 'one_time',
      ).length,

      periodic: visibleCustomers.filter(
        (customer) => customer.periodicBilling,
      ).length,
    }),
    [visibleCustomers],
  )

  const jobCounts = useMemo(() => {
    const counts: Record<string, number> = {}

    if (!canManage) {
      return counts
    }

    jobs.forEach((job) => {
      counts[job.customerId] =
        (counts[job.customerId] ?? 0) + 1
    })

    return counts
  }, [jobs, canManage])

  const filteredCustomers = useMemo(() => {
    const words = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    return visibleCustomers
      .filter((customer) => {
        const text = [
          customer.id,
          customer.name,
          customer.contactPerson,
          customer.phone,
          customer.email,
          customer.address,
          customer.gstin,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        if (!words.every((word) => text.includes(word))) {
          return false
        }

        if (filter === 'periodic') {
          return customer.periodicBilling
        }

        if (filter !== 'all') {
          return customer.type === filter
        }

        return true
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [visibleCustomers, search, filter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  return {
    user,
    canManage,
    metrics,
    jobCounts,
    search,
    filter,

    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },

    setFilter: (value: CustomerFilter) => {
      setFilter(value)
      setPage(1)
    },

    resetFilters: () => {
      setSearch('')
      setFilter('all')
      setPage(1)
    },

    filteredCustomers,
    paginatedCustomers,
    page: currentPage,
    pageSize,
    totalPages,
    setPage,
  }
}