import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'

import {
  paymentSchema,
  type RecordPaymentInput,
} from '@/features/payments/schemas/payment.schema'

import {
  getInvoiceBalance,
  getPaymentAllocationSummary,
  toPaise,
} from '@/features/payments/utils/paymentMetrics'

import type {
  Invoice,
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

function requireOwner() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error(
      'Only the shop owner can manage payments.',
    )
  }

  return user
}

function validateAllocations(
  customerId: string,
  paymentId: string,
  availableAmount: number,
  requested: readonly {
    invoiceId: string
    amount: number
  }[],
  invoices: readonly Invoice[],
  allocations: readonly PaymentAllocation[],
): PaymentAllocation[] {
  const seen = new Set<string>()
  let allocatedPaise = 0

  const result: PaymentAllocation[] = []

  for (const item of requested) {
    if (seen.has(item.invoiceId)) {
      throw new Error('Duplicate invoice allocation.')
    }

    seen.add(item.invoiceId)

    if (
      !Number.isFinite(item.amount) ||
      item.amount <= 0 ||
      Math.abs(
        item.amount * 100 - toPaise(item.amount),
      ) > 0.00001
    ) {
      throw new Error('Invalid allocation amount.')
    }

    const invoice = invoices.find(
      (entry) => entry.id === item.invoiceId,
    )

    if (!invoice || invoice.status !== 'issued') {
      throw new Error(
        'Payments can only be allocated to issued invoices.',
      )
    }

    if (invoice.customerId !== customerId) {
      throw new Error(
        'Invoice belongs to a different customer.',
      )
    }

    const balance = getInvoiceBalance(
      invoice,
      allocations,
    )

    if (
      toPaise(item.amount) >
      toPaise(balance.outstandingAmount)
    ) {
      throw new Error(
        `Allocation exceeds the outstanding amount of ${invoice.invoiceNumber}.`,
      )
    }

    allocatedPaise += toPaise(item.amount)

    result.push({
      id: crypto.randomUUID(),
      paymentId,
      invoiceId: invoice.id,
      amount: toPaise(item.amount) / 100,
    })
  }

  if (allocatedPaise > toPaise(availableAmount)) {
    throw new Error(
      'Allocation exceeds the available payment amount.',
    )
  }

  return result
}

export const paymentService = {
  recordPayment(
    input: RecordPaymentInput,
    invoices: readonly Invoice[],
    allocations: readonly PaymentAllocation[],
  ) {
    requireOwner()

    const values = paymentSchema.parse(input)

    const customer = useCustomerStore
      .getState()
      .customers.find(
        (item) => item.id === values.customerId,
      )

    if (!customer || !customer.isActive) {
      throw new Error('Select a valid active customer.')
    }

    const payment: Payment = {
      id: `PAY-${crypto.randomUUID()}`,
      customerId: customer.id,
      amount: toPaise(values.amount) / 100,
      method: values.method,
      reference: values.reference || undefined,

      receivedAt: new Date(
        `${values.receivedDate}T00:00:00+05:30`,
      ).toISOString(),
    }

    const newAllocations = validateAllocations(
      customer.id,
      payment.id,
      payment.amount,
      values.allocations,
      invoices,
      allocations,
    )

    return {
      payment,
      allocations: newAllocations,
    }
  },

  allocatePayment(
    paymentId: string,
    requested: readonly {
      invoiceId: string
      amount: number
    }[],
    invoices: readonly Invoice[],
    payments: readonly Payment[],
    allocations: readonly PaymentAllocation[],
  ): PaymentAllocation[] {
    requireOwner()

    const payment = payments.find(
      (item) => item.id === paymentId,
    )

    if (!payment) {
      throw new Error('Payment not found.')
    }

    if (requested.length === 0) {
      throw new Error('Select at least one invoice.')
    }

    const summary = getPaymentAllocationSummary(
      payment,
      allocations,
    )

    return validateAllocations(
      payment.customerId,
      payment.id,
      summary.unallocatedAmount,
      requested,
      invoices,
      allocations,
    )
  },
}