import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'

import {
  getInvoicePaidAmount,
  getInvoiceOutstanding,
  getInvoicePaymentStatus,
  sumAmounts,
} from '@/features/billing/utils/billingCalculator'

import type {
  Invoice,
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

interface FinancialData {
  invoices: readonly Invoice[]
  payments: readonly Payment[]
  allocations: readonly PaymentAllocation[]
}

function requireOwner() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error(
      'Only the shop owner can access customer financial information.',
    )
  }
}

export const customerAccountService = {
  getAccount(
    customerId: string,

    data: FinancialData =
      useFinanceStore.getState(),
  ) {
    requireOwner()

    const invoices = data.invoices.filter(
      (invoice) =>
        invoice.customerId === customerId &&
        invoice.status === 'issued',
    )

    const payments = data.payments.filter(
      (payment) =>
        payment.customerId === customerId,
    )

    const paymentIds = new Set(
      payments.map(
        (payment) => payment.id,
      ),
    )

    const allocations = data.allocations.filter(
      (allocation) =>
        paymentIds.has(allocation.paymentId),
    )

    const invoiceDetails = invoices.map(
      (invoice) => ({
        ...invoice,

        paidAmount: getInvoicePaidAmount(
          invoice,
          allocations,
        ),

        outstandingAmount: getInvoiceOutstanding(
          invoice,
          allocations,
        ),

        paymentStatus: getInvoicePaymentStatus(
          invoice,
          allocations,
        ),
      }),
    )

    return structuredClone({
      totalBilled: sumAmounts(
        invoices.map(
          (invoice) => invoice.totalAmount,
        ),
      ),

      totalPaid: sumAmounts(
        payments.map(
          (payment) => payment.amount,
        ),
      ),

      outstanding: sumAmounts(
        invoiceDetails.map(
          (invoice) =>
            invoice.outstandingAmount,
        ),
      ),

      invoices: invoiceDetails,
      payments,
    })
  },
}