import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { usePricingStore } from '@/stores/pricingStore'
import { useFinanceStore } from '@/stores/financeStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import { sumMoney } from '../utils/pricingCalculator'

import type {
  PricingFilter,
  PricingView,
} from '../types/pricingtypes'

export function usePricing() {
  const user = useAuthStore(
    (state) => state.user,
  )

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const initialized = usePricingStore(
    (state) => state.initialized,
  )

  const initialize = usePricingStore(
    (state) => state.initialize,
  )

  const jobPricing = usePricingStore(
    (state) => state.jobPricing,
  )

  const productRates = usePricingStore(
    (state) => state.productRates,
  )

  const finishingRates = usePricingStore(
    (state) => state.finishingRates,
  )

  const auditHistory = usePricingStore(
    (state) => state.auditHistory,
  )

  const canAccess = Boolean(
    isAuthenticated &&
    user?.isActive &&
    user.role === 'super_admin',
  )

  const [view, setView] =
    useState<PricingView>('jobs')

  const [filter, setFilter] =
    useState<PricingFilter>('all')

  const [search, setSearch] = useState('')

  const [page, setPage] = useState(1)

  const pageSize = 10

  useEffect(() => {
    if (canAccess) {
      initialize()
    }
  }, [canAccess, initialize])

  const pricingMap = useMemo(
    () =>
      new Map(
        canAccess
          ? jobPricing.map(
              (pricing) =>
                [pricing.jobId, pricing] as const,
            )
          : [],
      ),
    [jobPricing, canAccess],
  )

  const invoicedJobIds = useMemo(
    () =>
      new Set(
        invoices
          .filter(
            (invoice) =>
              invoice.status === 'issued',
          )
          .flatMap(
            (invoice) => invoice.jobIds,
          ),
      ),
    [invoices],
  )

  const rows = useMemo(() => {
    if (!canAccess) return []

    return jobs.map((job) => ({
      job,

      pricing: pricingMap.get(job.id),

      customer:
        catalogueService.getCustomerById(
          job.customerId,
        ),

      product:
        catalogueService.getProductById(
          job.productId,
        ),

      invoiced: invoicedJobIds.has(job.id),
    }))
  }, [
    jobs,
    pricingMap,
    invoicedJobIds,
    canAccess,
  ])

  const metrics = useMemo(() => {
    const priced = rows.filter(
      (row) => row.pricing !== undefined,
    )

    return {
      totalJobs: rows.length,

      pricedJobs: priced.length,

      unpricedJobs:
        rows.length - priced.length,

      invoicedJobs: rows.filter(
        (row) => row.invoiced,
      ).length,

      unbilledValue: sumMoney(
        priced
          .filter((row) => !row.invoiced)
          .map(
            (row) =>
              row.pricing?.finalAmount ?? 0,
          ),
      ),
    }
  }, [rows])

  const filteredRows = useMemo(() => {
    const words = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    return rows
      .filter((row) => {
        if (
          filter === 'priced' &&
          !row.pricing
        ) {
          return false
        }

        if (
          filter === 'unpriced' &&
          row.pricing
        ) {
          return false
        }

        if (
          filter === 'invoiced' &&
          !row.invoiced
        ) {
          return false
        }

        const searchable = [
          row.job.jobNumber,
          row.job.title,
          row.customer?.name,
          row.product?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return words.every(
          (word) =>
            searchable.includes(word),
        )
      })
      .sort((a, b) => {
        if (
          Boolean(a.pricing) !==
          Boolean(b.pricing)
        ) {
          return a.pricing ? 1 : -1
        }

        return (
          new Date(b.job.createdAt).getTime() -
          new Date(a.job.createdAt).getTime()
        )
      })
  }, [rows, search, filter])

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredRows.length / pageSize,
    ),
  )

  const currentPage = Math.min(
    page,
    totalPages,
  )

  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  function changeFilter(value: PricingFilter) {
    setFilter(value)
    setPage(1)
  }

  function changeSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  return {
    user,
    isAuthenticated,
    canAccess,
    initialized,

    view,
    setView,

    filter,
    changeFilter,

    search,
    changeSearch,

    metrics,
    rows,
    filteredRows,
    paginatedRows,

    page: currentPage,
    totalPages,
    setPage,

    productRates:
      canAccess ? productRates : [],

    finishingRates:
      canAccess ? finishingRates : [],

    auditHistory:
      canAccess ? auditHistory : [],
  }
}

export type PricingRow =
  ReturnType<typeof usePricing>['rows'][number]