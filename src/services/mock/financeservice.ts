import {
  mockInvoices,
  mockPayments,
  mockPaymentAllocations,
} from '@/data/financemock'

import {
  isCurrentMonth,
  getBusinessDateKey,
} from '@/lib/businessDates'

import type {
  Invoice,
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

import type { User } from '@/types/authtypes'

function requireOwner(user: User): void {
  if (
    !user.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error(
      'Financial information is restricted to the shop owner.',
    )
  }
}

function toMinorUnits(amount: number): number {
  return Math.round(amount * 100)
}

function getInvoiceOutstanding(
  invoice: Invoice,
  allocations: readonly PaymentAllocation[],
): number {
  if (invoice.status !== 'issued') {
    return 0
  }

  const allocatedAmount = allocations
    .filter(
      (allocation) =>
        allocation.invoiceId === invoice.id,
    )
    .reduce(
      (total, allocation) =>
        total + toMinorUnits(allocation.amount),
      0,
    )

  return (
    Math.max(
      0,
      toMinorUnits(invoice.totalAmount) -
        allocatedAmount,
    ) / 100
  )
}

export const financeService = {
  getInitialFinancialData(user: User) {
    requireOwner(user)

    return structuredClone({
      invoices: mockInvoices,
      payments: mockPayments,
      allocations: mockPaymentAllocations,
    })
  },

  getFinancialSummary(
    user: User,
    invoices: readonly Invoice[],
    payments: readonly Payment[],
    allocations: readonly PaymentAllocation[],
    now = new Date(),
  ) {
    requireOwner(user)

    const issuedInvoices = invoices.filter(
      (invoice) => invoice.status === 'issued',
    )

    const monthlyInvoices = issuedInvoices.filter(
      (invoice) =>
        invoice.issuedAt !== null &&
        isCurrentMonth(invoice.issuedAt, now),
    )

    const monthlyPayments = payments.filter(
      (payment) =>
        isCurrentMonth(payment.receivedAt, now),
    )

    const invoicedRevenue =
      monthlyInvoices.reduce(
        (total, invoice) =>
          total + toMinorUnits(invoice.subtotal),
        0,
      ) / 100

    const invoicedTotal =
      monthlyInvoices.reduce(
        (total, invoice) =>
          total + toMinorUnits(invoice.totalAmount),
        0,
      ) / 100

    const paymentsReceived =
      monthlyPayments.reduce(
        (total, payment) =>
          total + toMinorUnits(payment.amount),
        0,
      ) / 100

    const outstanding =
      issuedInvoices.reduce(
        (total, invoice) =>
          total +
          toMinorUnits(
            getInvoiceOutstanding(
              invoice,
              allocations,
            ),
          ),
        0,
      ) / 100

    return {
      invoicedRevenue,
      invoicedTotal,
      paymentsReceived,
      outstanding,
      invoicesIssued: monthlyInvoices.length,
    }
  },

  getRevenueTrend(
    user: User,
    invoices: readonly Invoice[],
    days = 7,
    now = new Date(),
  ) {
    requireOwner(user)

    if (!Number.isInteger(days) || days < 1) {
      throw new Error('Invalid reporting period.')
    }

    const totals = new Map<string, number>()

    for (let offset = days - 1; offset >= 0; offset--) {
      const date = new Date(
        now.getTime() - offset * 86_400_000,
      )

      totals.set(
        getBusinessDateKey(date),
        0,
      )
    }

    for (const invoice of invoices) {
      if (
        invoice.status !== 'issued' ||
        !invoice.issuedAt
      ) {
        continue
      }

      const key = getBusinessDateKey(
        invoice.issuedAt,
      )

      if (totals.has(key)) {
        totals.set(
          key,
          (totals.get(key) ?? 0) +
            toMinorUnits(invoice.subtotal),
        )
      }
    }

    return Array.from(totals.entries()).map(
      ([date, amount]) => ({
        date,
        revenue: amount / 100,
      }),
    )
  },
}