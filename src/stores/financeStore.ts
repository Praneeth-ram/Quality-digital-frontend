import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'

import {
  mockPayments,
  mockPaymentAllocations,
} from '@/data/financemock'

import { billingService } from '@/services/mock/billingservice'
import { paymentService } from '@/services/mock/paymentservice'

import type {
  RecordPaymentInput,
} from '@/features/payments/schemas/payment.schema'

import type {
  Payment,
  PaymentAllocation,
} from '@/types/financetypes'

import type { Customer } from '@/types/customertypes'
import type { Job } from '@/types/jobtypes'

import type {
  DetailedJobPricing,
} from '@/features/pricing/types/pricingtypes'

import type {
  DetailedInvoice,
  CreateInvoiceInput,
  BillingAuditEntry,
} from '@/features/billing/types/billingtypes'

interface BillingContext {
  customer: Customer
  jobs: readonly Job[]
  pricing: readonly DetailedJobPricing[]
}

interface PaymentAllocationInput {
  invoiceId: string
  amount: number
}

interface FinanceState {
  invoices: DetailedInvoice[]
  payments: Payment[]
  allocations: PaymentAllocation[]

  billingAuditHistory: BillingAuditEntry[]

  createDraft: (
    input: CreateInvoiceInput,
    context: BillingContext,
  ) => DetailedInvoice

  updateDraft: (
    invoiceId: string,
    input: CreateInvoiceInput,
    context: BillingContext,
  ) => DetailedInvoice

  issueInvoice: (
    invoiceId: string,
    context: BillingContext,
  ) => DetailedInvoice

  deleteDraft: (invoiceId: string) => void

  recordPayment: (
    input: RecordPaymentInput,
  ) => Payment

  allocatePayment: (
    paymentId: string,
    allocations: PaymentAllocationInput[],
  ) => void
}

function getOwner() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error('Owner access required.')
  }

  return user
}

export const useFinanceStore =
  create<FinanceState>()(
    persist(
      (set, get) => ({
        invoices: billingService.getInitialInvoices(),

        payments: structuredClone(mockPayments),

        allocations: structuredClone(
          mockPaymentAllocations,
        ),

        billingAuditHistory: [],

        createDraft: (input, context) => {
          const user = getOwner()

          const result = billingService.createDraft(
            input,
            context.customer,
            context.jobs,
            context.pricing,
            get().invoices,
            user,
          )

          set((state) => ({
            invoices: [
              result.invoice,
              ...state.invoices,
            ],

            billingAuditHistory: [
              result.audit,
              ...state.billingAuditHistory,
            ],
          }))

          return structuredClone(result.invoice)
        },

        updateDraft: (
          invoiceId,
          input,
          context,
        ) => {
          const user = getOwner()

          const existing = get().invoices.find(
            (invoice) =>
              invoice.id === invoiceId,
          )

          if (!existing) {
            throw new Error('Invoice not found.')
          }

          const result = billingService.createDraft(
            input,
            context.customer,
            context.jobs,
            context.pricing,
            get().invoices,
            user,
            existing,
          )

          set((state) => ({
            invoices: state.invoices.map(
              (invoice) =>
                invoice.id === invoiceId
                  ? result.invoice
                  : invoice,
            ),

            billingAuditHistory: [
              result.audit,
              ...state.billingAuditHistory,
            ],
          }))

          return structuredClone(result.invoice)
        },

        issueInvoice: (
          invoiceId,
          context,
        ) => {
          const user = getOwner()

          const existing = get().invoices.find(
            (invoice) =>
              invoice.id === invoiceId,
          )

          if (!existing) {
            throw new Error('Invoice not found.')
          }

          const result = billingService.issueInvoice(
            existing,
            context.customer,
            context.jobs,
            context.pricing,
            get().invoices,
            user,
          )

          set((state) => ({
            invoices: state.invoices.map(
              (invoice) =>
                invoice.id === invoiceId
                  ? result.invoice
                  : invoice,
            ),

            billingAuditHistory: [
              result.audit,
              ...state.billingAuditHistory,
            ],
          }))

          return structuredClone(result.invoice)
        },

        deleteDraft: (invoiceId) => {
          const user = getOwner()

          const invoice = get().invoices.find(
            (item) => item.id === invoiceId,
          )

          if (!invoice) {
            throw new Error('Invoice not found.')
          }

          const audit = billingService.deleteDraft(
            invoice,
            user,
          )

          set((state) => ({
            invoices: state.invoices.filter(
              (item) => item.id !== invoiceId,
            ),

            billingAuditHistory: [
              audit,
              ...state.billingAuditHistory,
            ],
          }))
        },

        recordPayment: (input) => {
          getOwner()

          const state = get()

          const result = paymentService.recordPayment(
            input,
            state.invoices,
            state.allocations,
          )

          set((current) => ({
            payments: [
              result.payment,
              ...current.payments,
            ],

            allocations: [
              ...current.allocations,
              ...result.allocations,
            ],
          }))

          return structuredClone(result.payment)
        },

        allocatePayment: (
          paymentId,
          requested,
        ) => {
          getOwner()

          const state = get()

          const newAllocations =
            paymentService.allocatePayment(
              paymentId,
              requested,
              state.invoices,
              state.payments,
              state.allocations,
            )

          set((current) => ({
            allocations: [
              ...current.allocations,
              ...newAllocations,
            ],
          }))
        },
      }),

      {
        name: 'quality-digital-finance',
        version: 1,

        partialize: (state) => ({
          invoices: state.invoices,

          payments: state.payments,

          allocations: state.allocations,

          billingAuditHistory:
            state.billingAuditHistory,
        }),
      },
    ),
  )

// Existing billing operations and persistence preserved.
// Payment recording and allocation integrated.
// Payment-specific audit history is not yet implemented.
// Authorization remains frontend-only.
// Build and runtime verification pending.