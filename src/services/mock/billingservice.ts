import { mockJobs } from '@/data/jobsmock'
import { mockCustomers } from '@/data/customersmock'
import { mockProducts } from '@/data/productsmock'

import {
  mockInvoices,
  mockJobPricing,
} from '@/data/financemock'

import type { User } from '@/types/authtypes'
import type { Job } from '@/types/jobtypes'
import type { Customer } from '@/types/customertypes'
import type { InvoiceType } from '@/types/financetypes'

import type {
  DetailedJobPricing,
} from '@/features/pricing/types/pricingtypes'

import type {
  DetailedInvoice,
  CreateInvoiceInput,
  InvoiceLine,
  BillingAuditEntry,
} from '@/features/billing/types/billingtypes'

import {
  BILLING_CONFIG,
  INVOICE_PREFIXES,
} from '@/features/billing/config/billing'

import {
  calculateInvoiceTotals,
  getEligibleBillingJobs,
  toPaise,
} from '@/features/billing/utils/billingCalculator'

import { getBusinessDateKey } from '@/lib/businessDates'

function requireOwner(user: User): void {
  if (
    !user.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error(
      'Billing is restricted to the shop owner.',
    )
  }
}

function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function createCustomerSnapshot(
  customer: Customer,
) {
  return {
    id: customer.id,
    name: customer.name,
    contactPerson: customer.contactPerson,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    gstin: customer.gstin,
  }
}

function getNextInvoiceNumber(
  invoices: readonly DetailedInvoice[],
  invoiceType: InvoiceType,
): string {
  const prefix = INVOICE_PREFIXES[invoiceType]

  const highest = invoices
    .filter(
      (invoice) =>
        invoice.invoiceType === invoiceType &&
        invoice.invoiceNumber.startsWith(
          `${prefix}-`,
        ),
    )
    .reduce((maximum, invoice) => {
      const sequence = Number(
        invoice.invoiceNumber.slice(
          prefix.length + 1,
        ),
      )

      return Number.isSafeInteger(sequence)
        ? Math.max(maximum, sequence)
        : maximum
    }, 0)

  return `${prefix}-${String(highest + 1).padStart(
    BILLING_CONFIG.invoiceNumberLength,
    '0',
  )}`
}

function createAuditEntry(
  action: BillingAuditEntry['action'],
  previousValue: DetailedInvoice | null,
  newValue: DetailedInvoice | null,
  user: User,
): BillingAuditEntry {
  return {
    id: crypto.randomUUID(),

    invoiceId:
      newValue?.id ??
      previousValue?.id ??
      '',

    action,
    performedBy: user.id,
    performedAt: new Date().toISOString(),

    previousValue: structuredClone(previousValue),
    newValue: structuredClone(newValue),
  }
}

function validateInput(
  input: CreateInvoiceInput,
  customer: Customer,
) {
  if (!customer.isActive) {
    throw new Error('Customer is inactive.')
  }

  if (customer.id !== input.customerId) {
    throw new Error('Invalid customer selection.')
  }

  if (
    !['gst', 'non_gst'].includes(input.invoiceType)
  ) {
    throw new Error('Invalid invoice type.')
  }

  if (
    !['individual', 'daily', 'periodic'].includes(
      input.billingType,
    )
  ) {
    throw new Error('Invalid billing type.')
  }

  if (
    input.jobIds.length === 0 ||
    input.jobIds.length >
      BILLING_CONFIG.maxJobsPerInvoice
  ) {
    throw new Error(
      'Select between 1 and 500 eligible jobs.',
    )
  }

  if (
    new Set(input.jobIds).size !==
    input.jobIds.length
  ) {
    throw new Error('Duplicate job selection.')
  }

  if (
    input.billingType === 'individual' &&
    input.jobIds.length !== 1
  ) {
    throw new Error(
      'Individual billing requires exactly one job.',
    )
  }

  if (
    input.billingType === 'periodic' &&
    (
      customer.type !== 'regular' ||
      !customer.periodicBilling
    )
  ) {
    throw new Error(
      'Periodic billing is not enabled for this customer.',
    )
  }

  if (
    !isValidDateKey(input.periodStart) ||
    !isValidDateKey(input.periodEnd)
  ) {
    throw new Error('Invalid billing period.')
  }

  if (input.periodStart > input.periodEnd) {
    throw new Error(
      'Period start cannot be after period end.',
    )
  }

  if (
    input.periodEnd > getBusinessDateKey()
  ) {
    throw new Error(
      'Billing period cannot end in the future.',
    )
  }

  if (
    input.billingType === 'daily' &&
    input.periodStart !== input.periodEnd
  ) {
    throw new Error(
      'Daily billing must cover a single date.',
    )
  }

  if (
    input.invoiceType === 'gst' &&
    !BILLING_CONFIG.availableTaxRates.some(
      (rate) => rate === input.taxRate,
    )
  ) {
    throw new Error('Unsupported demo tax rate.')
  }

  if (
    input.invoiceType === 'non_gst' &&
    input.taxRate !== 0
  ) {
    throw new Error(
      'Non-GST invoices cannot include GST.',
    )
  }

  if (
    (input.notes?.length ?? 0) >
    BILLING_CONFIG.maxNotesLength
  ) {
    throw new Error('Invoice notes are too long.')
  }
}

function buildInvoiceLines(
  input: CreateInvoiceInput,
  jobs: readonly Job[],
  pricing: readonly DetailedJobPricing[],
  invoices: readonly DetailedInvoice[],
  excludedInvoiceId?: string,
): InvoiceLine[] {
  const eligibleJobs = getEligibleBillingJobs(
    jobs,
    pricing,
    invoices,
    input.customerId,
    input.periodStart,
    input.periodEnd,
    excludedInvoiceId,
  )

  return input.jobIds.map((jobId) => {
    const job = eligibleJobs.find(
      (item) => item.id === jobId,
    )

    if (!job) {
      throw new Error(
        `Job ${jobId} is no longer eligible for billing.`,
      )
    }

    const jobPricing = pricing.find(
      (item) => item.jobId === jobId,
    )

    if (!jobPricing) {
      throw new Error(
        `Pricing is missing for ${job.jobNumber}.`,
      )
    }

    const product = mockProducts.find(
      (item) => item.id === job.productId,
    )

    return {
      jobId: job.id,
      jobNumber: job.jobNumber,
      description: job.title,
      productName: product?.name ?? 'Unknown product',
      quantity: job.quantity,

      baseAmount: jobPricing.baseAmount,
      additionalAmount: jobPricing.additionalAmount,
      discountAmount: jobPricing.discountAmount,
      amount: jobPricing.finalAmount,
    }
  })
}

export const billingService = {
  getInitialInvoices(): DetailedInvoice[] {
    return mockInvoices.map((invoice) => {
      const customer = mockCustomers.find(
        (item) => item.id === invoice.customerId,
      )

      if (!customer) {
        throw new Error(
          'Historical invoice customer is missing.',
        )
      }

      const lines: InvoiceLine[] =
        invoice.jobIds.map((jobId) => {
          const job = mockJobs.find(
            (item) => item.id === jobId,
          )

          const pricing = mockJobPricing.find(
            (item) => item.jobId === jobId,
          )

          if (!job || !pricing) {
            throw new Error(
              'Historical invoice data is incomplete.',
            )
          }

          const product = mockProducts.find(
            (item) => item.id === job.productId,
          )

          return {
            jobId,
            jobNumber: job.jobNumber,
            description: job.title,
            productName:
              product?.name ?? 'Unknown product',
            quantity: job.quantity,

            baseAmount: pricing.baseAmount,
            additionalAmount: pricing.additionalAmount,
            discountAmount: pricing.discountAmount,
            amount: pricing.finalAmount,
          }
        })

      const date = getBusinessDateKey(
        invoice.issuedAt ?? invoice.createdAt,
      )

      return {
        ...structuredClone(invoice),

        lines,
        customerSnapshot:
          createCustomerSnapshot(customer),

        taxRate:
          invoice.invoiceType === 'gst'
            ? 18
            : 0,

        periodStart: date,
        periodEnd: date,

        createdBy: 'system',
        updatedAt:
          invoice.issuedAt ?? invoice.createdAt,

        notes: 'Imported demonstration invoice.',
      }
    })
  },

  createDraft(
    input: CreateInvoiceInput,
    customer: Customer,
    jobs: readonly Job[],
    pricing: readonly DetailedJobPricing[],
    invoices: readonly DetailedInvoice[],
    user: User,
    existing?: DetailedInvoice,
  ) {
    requireOwner(user)

    if (
      existing &&
      existing.status !== 'draft'
    ) {
      throw new Error(
        'Only draft invoices can be modified.',
      )
    }

    validateInput(input, customer)

    const lines = buildInvoiceLines(
      input,
      jobs,
      pricing,
      invoices,
      existing?.id,
    )

    const totals = calculateInvoiceTotals(
      lines,
      input.taxRate,
    )

    const now = new Date().toISOString()

    const invoice: DetailedInvoice = {
      id: existing?.id ?? crypto.randomUUID(),

      invoiceNumber: '',

      customerId: customer.id,
      customerSnapshot:
        createCustomerSnapshot(customer),

      jobIds: [...input.jobIds],
      lines,

      invoiceType: input.invoiceType,
      billingType: input.billingType,

      periodStart: input.periodStart,
      periodEnd: input.periodEnd,

      taxRate: input.taxRate,

      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,

      notes: input.notes?.trim() || undefined,

      status: 'draft',
      issuedAt: null,

      createdBy: existing?.createdBy ?? user.id,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    return {
      invoice,

      audit: createAuditEntry(
        existing
          ? 'draft_updated'
          : 'draft_created',

        existing ?? null,
        invoice,
        user,
      ),
    }
  },

  issueInvoice(
    invoice: DetailedInvoice,
    customer: Customer,
    jobs: readonly Job[],
    pricing: readonly DetailedJobPricing[],
    invoices: readonly DetailedInvoice[],
    user: User,
  ) {
    requireOwner(user)

    if (invoice.status !== 'draft') {
      throw new Error(
        'Only draft invoices can be issued.',
      )
    }

    const input: CreateInvoiceInput = {
      customerId: invoice.customerId,
      jobIds: invoice.jobIds,
      invoiceType: invoice.invoiceType,
      billingType: invoice.billingType,
      periodStart: invoice.periodStart,
      periodEnd: invoice.periodEnd,
      taxRate: invoice.taxRate,
      notes: invoice.notes,
    }

    validateInput(input, customer)

    const currentLines = buildInvoiceLines(
      input,
      jobs,
      pricing,
      invoices,
      invoice.id,
    )

    const hasChanged = currentLines.some(
      (line) => {
        const saved = invoice.lines.find(
          (item) => item.jobId === line.jobId,
        )

        return (
          !saved ||
          toPaise(saved.baseAmount) !==
            toPaise(line.baseAmount) ||
          toPaise(saved.additionalAmount) !==
            toPaise(line.additionalAmount) ||
          toPaise(saved.discountAmount) !==
            toPaise(line.discountAmount) ||
          toPaise(saved.amount) !==
            toPaise(line.amount)
        )
      },
    )

    if (hasChanged) {
      throw new Error(
        'Job pricing has changed. Edit and save the draft before issuing.',
      )
    }

    const totals = calculateInvoiceTotals(
      currentLines,
      invoice.taxRate,
    )

    const now = new Date().toISOString()

    const issued: DetailedInvoice = {
      ...structuredClone(invoice),

      invoiceNumber: getNextInvoiceNumber(
        invoices,
        invoice.invoiceType,
      ),

      customerSnapshot:
        createCustomerSnapshot(customer),

      lines: currentLines,

      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,

      status: 'issued',

      issuedBy: user.id,
      issuedAt: now,
      updatedAt: now,
    }

    return {
      invoice: issued,

      audit: createAuditEntry(
        'invoice_issued',
        invoice,
        issued,
        user,
      ),
    }
  },

  deleteDraft(
    invoice: DetailedInvoice,
    user: User,
  ): BillingAuditEntry {
    requireOwner(user)

    if (invoice.status !== 'draft') {
      throw new Error(
        'Issued invoices cannot be deleted.',
      )
    }

    return createAuditEntry(
      'draft_deleted',
      invoice,
      null,
      user,
    )
  },
}