import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'
import { useCustomerStore } from '@/stores/customerStore'

import {
  calculatePaymentMetrics,
  getOutstandingInvoices,
  getPaymentAllocationSummary,
} from '../utils/paymentMetrics'

import {
  PAYMENT_PAGE_SIZE,
} from '../config/payments'

import { getBusinessDateKey } from '@/lib/businessDates'

import type { Payment } from '@/types/financetypes'

export type PaymentView =
  | 'payments'
  | 'outstanding'

export type PaymentMethodFilter =
  | 'all'
  | Payment['method']

export function usePayments() {
  const user = useAuthStore((state) => state.user)

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const payments = useFinanceStore(
    (state) => state.payments,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const customers = useCustomerStore(
    (state) => state.customers,
  )

  const canAccess = Boolean(
    isAuthenticated &&
      user?.isActive &&
      user.role === 'super_admin',
  )

  const [now, setNow] = useState(() => new Date())

  const [view, setView] =
    useState<PaymentView>('payments')

  const [search, setSearch] = useState('')
  const [customerId, setCustomerId] = useState('all')

  const [method, setMethod] =
    useState<PaymentMethodFilter>('all')

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)

  const [selectedPaymentId, setSelectedPaymentId] =
    useState<string | null>(null)

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(new Date()),
      60_000,
    )

    return () => window.clearInterval(timer)
  }, [])

  const customerMap = useMemo(
    () =>
      new Map(
        customers.map((customer) => [
          customer.id,
          customer,
        ]),
      ),
    [customers],
  )

  const metrics = useMemo(
    () =>
      calculatePaymentMetrics(
        canAccess ? invoices : [],
        canAccess ? payments : [],
        canAccess ? allocations : [],
        now,
      ),
    [canAccess, invoices, payments, allocations, now],
  )

  const filteredPayments = useMemo(() => {
    if (!canAccess) return []

    const query = search.trim().toLowerCase()

    return payments
      .filter((payment) => {
        const customer = customerMap.get(
          payment.customerId,
        )

        const searchable = [
          payment.id,
          customer?.name,
          customer?.phone,
          payment.reference,
          payment.method,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        const date = getBusinessDateKey(
          payment.receivedAt,
        )

        return (
          (!query || searchable.includes(query)) &&
          (customerId === 'all' ||
            payment.customerId === customerId) &&
          (method === 'all' ||
            payment.method === method) &&
          (!dateFrom || date >= dateFrom) &&
          (!dateTo || date <= dateTo)
        )
      })
      .sort(
        (a, b) =>
          new Date(b.receivedAt).getTime() -
          new Date(a.receivedAt).getTime(),
      )
  }, [
    canAccess,
    payments,
    customerMap,
    search,
    customerId,
    method,
    dateFrom,
    dateTo,
  ])

  const outstandingInvoices = useMemo(() => {
    if (!canAccess) return []

    const query = search.trim().toLowerCase()

    return getOutstandingInvoices(
      invoices,
      allocations,
    ).filter(({ invoice }) => {
      const customer = customerMap.get(
        invoice.customerId,
      )

      const date = getBusinessDateKey(
        invoice.issuedAt ?? invoice.createdAt,
      )

      const searchable = [
        invoice.invoiceNumber,
        customer?.name,
        customer?.phone,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (
        (!query || searchable.includes(query)) &&
        (customerId === 'all' ||
          invoice.customerId === customerId) &&
        (!dateFrom || date >= dateFrom) &&
        (!dateTo || date <= dateTo)
      )
    })
  }, [
    canAccess,
    invoices,
    allocations,
    customerMap,
    customerId,
    search,
    dateFrom,
    dateTo,
  ])

  const totalRows =
    view === 'payments'
      ? filteredPayments.length
      : outstandingInvoices.length

  const totalPages = Math.max(
    1,
    Math.ceil(totalRows / PAYMENT_PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const start =
    (currentPage - 1) * PAYMENT_PAGE_SIZE

  const selectedPayment = canAccess
    ? payments.find(
        (payment) =>
          payment.id === selectedPaymentId,
      ) ?? null
    : null

  return {
    user,
    isAuthenticated,
    canAccess,

    customers,
    customerMap,

    invoices: canAccess ? invoices : [],
    payments: canAccess ? payments : [],
    allocations: canAccess ? allocations : [],

    metrics,

    view,
    setView: (value: PaymentView) => {
      setView(value)
      setPage(1)
    },

    search,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },

    customerId,
    setCustomerId: (value: string) => {
      setCustomerId(value)
      setPage(1)
    },

    method,
    setMethod: (value: PaymentMethodFilter) => {
      setMethod(value)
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

    resetFilters: () => {
      setSearch('')
      setCustomerId('all')
      setMethod('all')
      setDateFrom('')
      setDateTo('')
      setPage(1)
    },

    page: currentPage,
    totalPages,
    totalRows,
    setPage,

    filteredPayments: filteredPayments.slice(
      start,
      start + PAYMENT_PAGE_SIZE,
    ),

    outstandingInvoices: outstandingInvoices.slice(
      start,
      start + PAYMENT_PAGE_SIZE,
    ),

    selectedPayment,
    setSelectedPaymentId,

    getAllocationSummary: (payment: Payment) =>
      getPaymentAllocationSummary(
        payment,
        canAccess ? allocations : [],
      ),
  }
}