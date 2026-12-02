import type {
  Invoice,
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

import {
  isCurrentMonth,
  isToday,
} from '@/lib/businessDates'

export type InvoicePaymentStatus =
  | 'paid'
  | 'partial'
  | 'unpaid'

export interface InvoiceBalance {
  invoice: Invoice
  paidAmount: number
  outstandingAmount: number
  paymentStatus: InvoicePaymentStatus
}

export function toPaise(amount: number): number {
  return Math.round(amount * 100)
}

export function sumMoney(
  amounts: readonly number[],
): number {
  return (
    amounts.reduce(
      (total, amount) => total + toPaise(amount),
      0,
    ) / 100
  )
}

export function getInvoiceBalance(
  invoice: Invoice,
  allocations: readonly PaymentAllocation[],
): InvoiceBalance {
  const paidPaise = allocations
    .filter(
      (allocation) =>
        allocation.invoiceId === invoice.id,
    )
    .reduce(
      (total, allocation) =>
        total + toPaise(allocation.amount),
      0,
    )

  const outstandingPaise = Math.max(
    0,
    toPaise(invoice.totalAmount) - paidPaise,
  )

  return {
    invoice,
    paidAmount: paidPaise / 100,
    outstandingAmount: outstandingPaise / 100,

    paymentStatus:
      outstandingPaise === 0
        ? 'paid'
        : paidPaise > 0
          ? 'partial'
          : 'unpaid',
  }
}

export function getOutstandingInvoices(
  invoices: readonly Invoice[],
  allocations: readonly PaymentAllocation[],
): InvoiceBalance[] {
  return invoices
    .filter((invoice) => invoice.status === 'issued')
    .map((invoice) =>
      getInvoiceBalance(invoice, allocations),
    )
    .filter((item) => item.outstandingAmount > 0)
    .sort(
      (a, b) =>
        new Date(
          a.invoice.issuedAt ?? a.invoice.createdAt,
        ).getTime() -
        new Date(
          b.invoice.issuedAt ?? b.invoice.createdAt,
        ).getTime(),
    )
}

export function getPaymentAllocationSummary(
  payment: Payment,
  allocations: readonly PaymentAllocation[],
) {
  const allocatedAmount = sumMoney(
    allocations
      .filter(
        (allocation) =>
          allocation.paymentId === payment.id,
      )
      .map((allocation) => allocation.amount),
  )

  return {
    allocatedAmount,

    unallocatedAmount:
      Math.max(
        0,
        toPaise(payment.amount) -
          toPaise(allocatedAmount),
      ) / 100,
  }
}

export function calculatePaymentMetrics(
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  allocations: readonly PaymentAllocation[],
  now = new Date(),
) {
  const outstandingInvoices =
    getOutstandingInvoices(invoices, allocations)

  return {
    totalReceived: sumMoney(
      payments.map((payment) => payment.amount),
    ),

    receivedToday: sumMoney(
      payments
        .filter((payment) =>
          isToday(payment.receivedAt, now),
        )
        .map((payment) => payment.amount),
    ),

    receivedThisMonth: sumMoney(
      payments
        .filter((payment) =>
          isCurrentMonth(payment.receivedAt, now),
        )
        .map((payment) => payment.amount),
    ),

    outstanding: sumMoney(
      outstandingInvoices.map(
        (item) => item.outstandingAmount,
      ),
    ),

    unallocated: sumMoney(
      payments.map(
        (payment) =>
          getPaymentAllocationSummary(
            payment,
            allocations,
          ).unallocatedAmount,
      ),
    ),

    outstandingInvoiceCount:
      outstandingInvoices.length,

    totalPayments: payments.length,
  }
}

export type PaymentMetrics = ReturnType<
  typeof calculatePaymentMetrics
>