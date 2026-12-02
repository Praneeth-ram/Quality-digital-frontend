import type {
  Invoice,
  Payment,
  PaymentAllocation,
  JobPricing,
} from '@/types/financetypes'

import { mockJobs } from '@/data/jobsmock'
import { mockUsers } from '@/data/usersmock'
import { mockPastDate } from '@/lib/mockDates'

const owner = mockUsers.find(
  (user) => user.role === 'super_admin' && user.isActive,
)

if (!owner) {
  throw new Error('Mock finance requires an active owner.')
}

// Fictional pricing values for demonstration only.
const demoRates: Record<string, number> = {
  'PRD-001': 25,
  'PRD-002': 45,
  'PRD-003': 55,
  'PRD-004': 85,
  'PRD-005': 120,
  'PRD-006': 10,
}

export const mockJobPricing: JobPricing[] = mockJobs.map(
  (job, index) => {
    const area =
      (job.dimensions?.width ?? 1) *
      (job.dimensions?.height ?? 1)

    const billableQuantity =
      job.productId === 'PRD-006'
        ? job.quantity
        : area * job.quantity

    const baseAmount = Math.round(
      billableQuantity * (demoRates[job.productId] ?? 0),
    )

    const additionalAmount =
      job.finishingOptions.length * 250

    return {
      id: `PRICE-${index + 1}`,
      jobId: job.id,

      baseAmount,
      additionalAmount,
      discountAmount: 0,

      finalAmount: baseAmount + additionalAmount,

      updatedBy: owner.id,
      updatedAt: job.createdAt,
    }
  },
)

const billableJobs = mockJobs.filter(
  (job) =>
    job.status === 'completed' ||
    job.status === 'delivered',
)

export const mockInvoices: Invoice[] = billableJobs.map(
  (job, index) => {
    const pricing = mockJobPricing.find(
      (item) => item.jobId === job.id,
    )

    const subtotal = pricing?.finalAmount ?? 0

    // Illustrative tax scenario, not actual GST advice.
    const isGst = index % 2 === 0

    const taxAmount = isGst
      ? Math.round(subtotal * 18) / 100
      : 0

    return {
      id: `INVOICE-${index + 1}`,

      invoiceNumber: `${
        isGst ? 'GST' : 'NG'
      }-${String(index + 1).padStart(4, '0')}`,

      customerId: job.customerId,
      jobIds: [job.id],

      invoiceType: isGst ? 'gst' : 'non_gst',
      billingType: 'individual',

      subtotal,
      taxAmount,

      totalAmount:
        Math.round((subtotal + taxAmount) * 100) / 100,

      status: 'issued',

      issuedAt: job.completedAt,
      createdAt: job.completedAt ?? job.createdAt,
    }
  },
)

export const mockPayments: Payment[] = []

export const mockPaymentAllocations: PaymentAllocation[] = []

mockInvoices.forEach((invoice, index) => {
  // Create a mix of paid, partially paid and unpaid invoices.
  const paymentRatio =
    index % 3 === 0
      ? 1
      : index % 3 === 1
        ? 0.5
        : 0

  if (paymentRatio === 0) {
    return
  }

  const amount =
    Math.round(
      invoice.totalAmount * paymentRatio * 100,
    ) / 100

  const paymentId = `PAY-${index + 1}`

  const receivedAt = new Date(
    Math.max(
      new Date(invoice.createdAt).getTime(),
      new Date(mockPastDate(-1, 15)).getTime(),
    ),
  ).toISOString()

  mockPayments.push({
    id: paymentId,
    customerId: invoice.customerId,
    amount,
    method: index % 2 === 0 ? 'upi' : 'bank_transfer',
    reference: `DEMO-PAY-${index + 1}`,
    receivedAt,
  })

  mockPaymentAllocations.push({
    id: `ALLOC-${index + 1}`,
    paymentId,
    invoiceId: invoice.id,
    amount,
  })
})