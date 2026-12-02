import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { usePricingStore } from '@/stores/pricingStore'
import { useFinanceStore } from '@/stores/financeStore'
import { useCustomerStore } from '@/stores/customerStore'

import {
  getInvoiceOutstanding,
  getInvoicePaidAmount,
  getInvoicePaymentStatus,
  getReservedJobIds,
  sumAmounts,
} from '../utils/billingCalculator'

import { BILLING_CONFIG } from '../config/billing'

import type {
  InvoiceFilter,
} from '../types/billingtypes'

import type {
  InvoiceType,
  BillingType,
} from '@/types/financetypes'

import { getBusinessDateKey } from '@/lib/businessDates'

export function useBilling() {
  const user = useAuthStore(
    (state) => state.user,
  )

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const customers = useCustomerStore(
    (state) => state.customers,
  )

  const jobPricing = usePricingStore(
    (state) => state.jobPricing,
  )

  const initializePricing = usePricingStore(
    (state) => state.initialize,
  )

  const initialized = usePricingStore(
    (state) => state.initialized,
  )

  const canAccess = Boolean(
    isAuthenticated &&
    user?.isActive &&
    user.role === 'super_admin',
  )

  const [search, setSearch] = useState('')

  const [filter, setFilter] =
    useState<InvoiceFilter>('all')

  const [invoiceType, setInvoiceType] =
    useState<InvoiceType | 'all'>('all')

  const [billingType, setBillingType] =
    useState<BillingType | 'all'>('all')

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const [page, setPage] = useState(1)

  useEffect(() => {
    if (canAccess) {
      initializePricing()
    }
  }, [canAccess, initializePricing])

  const rows = useMemo(() => {
    if (!canAccess) return []

    return invoices
      .map((invoice) => ({
        invoice,

        paidAmount: getInvoicePaidAmount(
          invoice,
          allocations,
        ),

        outstanding: getInvoiceOutstanding(
          invoice,
          allocations,
        ),

        paymentStatus: getInvoicePaymentStatus(
          invoice,
          allocations,
        ),
      }))
      .sort(
        (a, b) =>
          new Date(b.invoice.createdAt).getTime() -
          new Date(a.invoice.createdAt).getTime(),
      )
  }, [invoices, allocations, canAccess])

  const metrics = useMemo(() => {
    const issued = rows.filter(
      (row) => row.invoice.status === 'issued',
    )

    const reserved = getReservedJobIds(
      canAccess ? invoices : [],
    )

    const pricingMap = new Map(
      jobPricing.map(
        (item) => [item.jobId, item] as const,
      ),
    )

    const unbilledJobs = canAccess
      ? jobs.filter(
          (job) =>
            (
              job.status === 'completed' ||
              job.status === 'delivered'
            ) &&
            !reserved.has(job.id) &&
            pricingMap.has(job.id),
        )
      : []

    return {
      totalInvoices: rows.length,

      draftInvoices: rows.filter(
        (row) => row.invoice.status === 'draft',
      ).length,

      issuedInvoices: issued.length,

      totalInvoiced: sumAmounts(
        issued.map(
          (row) => row.invoice.totalAmount,
        ),
      ),

      totalOutstanding: sumAmounts(
        issued.map(
          (row) => row.outstanding,
        ),
      ),

      unbilledJobs: unbilledJobs.length,

      unbilledValue: sumAmounts(
        unbilledJobs.map(
          (job) =>
            pricingMap.get(job.id)?.finalAmount ?? 0,
        ),
      ),
    }
  }, [
    rows,
    invoices,
    jobs,
    jobPricing,
    canAccess,
  ])

  const filteredRows = useMemo(() => {
    const words = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    return rows.filter((row) => {
      const { invoice } = row

      if (filter !== 'all') {
        if (
          filter === 'draft' ||
          filter === 'issued' ||
          filter === 'cancelled'
        ) {
          if (invoice.status !== filter) {
            return false
          }
        } else if (
          row.paymentStatus !== filter
        ) {
          return false
        }
      }

      if (
        invoiceType !== 'all' &&
        invoice.invoiceType !== invoiceType
      ) {
        return false
      }

      if (
        billingType !== 'all' &&
        invoice.billingType !== billingType
      ) {
        return false
      }

      const date = getBusinessDateKey(
        invoice.issuedAt ?? invoice.createdAt,
      )

      if (dateFrom && date < dateFrom) {
        return false
      }

      if (dateTo && date > dateTo) {
        return false
      }

      const searchable = [
        invoice.invoiceNumber,
        invoice.customerSnapshot.name,
        invoice.customerSnapshot.phone,
        ...invoice.lines.map(
          (line) =>
            `${line.jobNumber} ${line.description}`,
        ),
      ]
        .join(' ')
        .toLowerCase()

      return words.every(
        (word) => searchable.includes(word),
      )
    })
  }, [
    rows,
    search,
    filter,
    invoiceType,
    billingType,
    dateFrom,
    dateTo,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredRows.length /
      BILLING_CONFIG.pageSize,
    ),
  )

  const currentPage = Math.min(
    page,
    totalPages,
  )

  const paginatedRows = filteredRows.slice(
    (currentPage - 1) *
      BILLING_CONFIG.pageSize,

    currentPage *
      BILLING_CONFIG.pageSize,
  )

  function resetFilters() {
    setSearch('')
    setFilter('all')
    setInvoiceType('all')
    setBillingType('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  return {
    user,
    isAuthenticated,
    canAccess,
    initialized,

    invoices: canAccess ? invoices : [],
    customers: canAccess ? customers : [],

    rows,
    metrics,
    filteredRows,
    paginatedRows,

    search,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },

    filter,
    setFilter: (value: InvoiceFilter) => {
      setFilter(value)
      setPage(1)
    },

    invoiceType,
    setInvoiceType: (
      value: InvoiceType | 'all',
    ) => {
      setInvoiceType(value)
      setPage(1)
    },

    billingType,
    setBillingType: (
      value: BillingType | 'all',
    ) => {
      setBillingType(value)
      setPage(1)
    },

    dateFrom,
    setDateFrom: (value: string) => {
      setDateFrom(value)
      setPage(1)
    },

    dateTo,
    setDateTo: (value: string) => {
      setDateTo(value)
      setPage(1)
    },

    page: currentPage,
    totalPages,
    setPage,
    resetFilters,
  }
}

export type InvoiceRow =
  ReturnType<typeof useBilling>['rows'][number]