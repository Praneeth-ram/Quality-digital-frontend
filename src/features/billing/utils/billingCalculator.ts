import type {
  Invoice,
  PaymentAllocation,
} from '@/types/financetypes'

import type { Job } from '@/types/jobtypes'

import type {
  DetailedJobPricing,
} from '@/features/pricing/types/pricingtypes'

import { getBusinessDateKey } from '@/lib/businessDates'

import type {
  InvoiceLine,
  InvoiceTotals,
  InvoicePaymentStatus,
} from '../types/billingtypes'

export function toPaise(amount: number): number {
  if (
    !Number.isFinite(amount) ||
    !Number.isSafeInteger(Math.round(amount * 100))
  ) {
    throw new Error('Invalid monetary amount.')
  }

  return Math.round(amount * 100)
}

export function fromPaise(amount: number): number {
  return amount / 100
}

export function sumAmounts(
  amounts: readonly number[],
): number {
  return fromPaise(
    amounts.reduce(
      (total, amount) => total + toPaise(amount),
      0,
    ),
  )
}

export function calculateInvoiceTotals(
  lines: readonly InvoiceLine[],
  taxRate: number,
): InvoiceTotals {
  if (
    !Number.isFinite(taxRate) ||
    taxRate < 0 ||
    taxRate > 100
  ) {
    throw new Error('Invalid tax rate.')
  }

  for (const line of lines) {
    const values = [
      line.baseAmount,
      line.additionalAmount,
      line.discountAmount,
      line.amount,
    ]

    if (
      values.some(
        (value) =>
          !Number.isFinite(value) || value < 0,
      )
    ) {
      throw new Error('Invalid invoice line amount.')
    }

    const expected =
      toPaise(line.baseAmount) +
      toPaise(line.additionalAmount) -
      toPaise(line.discountAmount)

    if (expected !== toPaise(line.amount)) {
      throw new Error(
        `Invalid pricing for ${line.jobNumber}.`,
      )
    }
  }

  const baseAmount = sumAmounts(
    lines.map((line) => line.baseAmount),
  )

  const additionalAmount = sumAmounts(
    lines.map((line) => line.additionalAmount),
  )

  const discountAmount = sumAmounts(
    lines.map((line) => line.discountAmount),
  )

  const subtotal = sumAmounts(
    lines.map((line) => line.amount),
  )

  const taxAmount = fromPaise(
    Math.round(
      toPaise(subtotal) * taxRate / 100,
    ),
  )

  const totalAmount = sumAmounts([
    subtotal,
    taxAmount,
  ])

  return {
    baseAmount,
    additionalAmount,
    discountAmount,
    subtotal,
    taxAmount,
    totalAmount,
  }
}

export function getInvoicePaidAmount(
  invoice: Invoice,
  allocations: readonly PaymentAllocation[],
): number {
  if (invoice.status !== 'issued') {
    return 0
  }

  return sumAmounts(
    allocations
      .filter(
        (allocation) =>
          allocation.invoiceId === invoice.id,
      )
      .map((allocation) => allocation.amount),
  )
}

export function getInvoiceOutstanding(
  invoice: Invoice,
  allocations: readonly PaymentAllocation[],
): number {
  if (invoice.status !== 'issued') {
    return 0
  }

  return fromPaise(
    Math.max(
      0,
      toPaise(invoice.totalAmount) -
        toPaise(
          getInvoicePaidAmount(
            invoice,
            allocations,
          ),
        ),
    ),
  )
}

export function getInvoicePaymentStatus(
  invoice: Invoice,
  allocations: readonly PaymentAllocation[],
): InvoicePaymentStatus {
  if (invoice.status !== 'issued') {
    return 'not_applicable'
  }

  const paid = getInvoicePaidAmount(
    invoice,
    allocations,
  )

  const outstanding = getInvoiceOutstanding(
    invoice,
    allocations,
  )

  if (outstanding === 0) {
    return 'paid'
  }

  return paid > 0 ? 'partial' : 'unpaid'
}

export function getReservedJobIds(
  invoices: readonly Invoice[],
  excludedInvoiceId?: string,
): Set<string> {
  return new Set(
    invoices
      .filter(
        (invoice) =>
          invoice.id !== excludedInvoiceId &&
          invoice.status !== 'cancelled',
      )
      .flatMap((invoice) => invoice.jobIds),
  )
}

export function getEligibleBillingJobs(
  jobs: readonly Job[],
  pricing: readonly DetailedJobPricing[],
  invoices: readonly Invoice[],
  customerId: string,
  periodStart?: string,
  periodEnd?: string,
  excludedInvoiceId?: string,
): Job[] {
  const reserved = getReservedJobIds(
    invoices,
    excludedInvoiceId,
  )

  const pricedJobs = new Set(
    pricing.map((item) => item.jobId),
  )

  return jobs
    .filter((job) => {
      if (job.customerId !== customerId) {
        return false
      }

      if (
        job.status !== 'completed' &&
        job.status !== 'delivered'
      ) {
        return false
      }

      if (
        reserved.has(job.id) ||
        !pricedJobs.has(job.id) ||
        !job.completedAt
      ) {
        return false
      }

      const completedDate = getBusinessDateKey(
        job.completedAt,
      )

      if (
        periodStart &&
        completedDate < periodStart
      ) {
        return false
      }

      if (
        periodEnd &&
        completedDate > periodEnd
      ) {
        return false
      }

      return true
    })
    .sort(
      (a, b) =>
        new Date(a.completedAt!).getTime() -
        new Date(b.completedAt!).getTime(),
    )
}