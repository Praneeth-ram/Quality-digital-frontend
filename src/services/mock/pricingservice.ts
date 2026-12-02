import {
  mockProducts,
  mockFinishingOptions,
} from '@/data/productsmock'

import { mockJobPricing } from '@/data/financemock'

import { useFinanceStore } from '@/stores/financeStore'

import { mockJobs } from '@/data/jobsmock'

import type { User } from '@/types/authtypes'
import type { Job } from '@/types/jobtypes'

import {
  DEFAULT_PRODUCT_RATES,
  DEFAULT_FINISHING_RATE,
  MAX_RATE,
} from '@/features/pricing/config/pricing'

import {
  calculateJobPricing,
  getBillableQuantity,
  validateMoney,
  roundMoney,
} from '@/features/pricing/utils/pricingCalculator'

import type {
  ProductRate,
  FinishingRate,
  DetailedJobPricing,
  JobPricingInput,
  PricingAuditEntry,
  PricingUnit,
} from '@/features/pricing/types/pricingtypes'

function requireOwner(user: User): void {
  if (
    !user.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error(
      'Pricing is restricted to the shop owner.',
    )
  }
}

function isJobInvoiced(jobId: string): boolean {
  return useFinanceStore
    .getState()
    .invoices.some(
      (invoice) =>
        invoice.status === 'issued' &&
        invoice.jobIds.includes(jobId),
    )
}

function getInitialPricing(
  user: User,
): DetailedJobPricing[] {
  requireOwner(user)

  return mockJobPricing.flatMap((pricing) => {
    const job = mockJobs.find(
      (item) => item.id === pricing.jobId,
    )

    if (!job) return []

    const product = mockProducts.find(
      (item) => item.id === job.productId,
    )

    if (!product) return []

    const quantity = getBillableQuantity(
      job,
      product.measurementUnit,
    )

    return [{
      ...pricing,

      baseLine: {
        id: product.id,
        label: product.name,
        quantity,
        unit: product.measurementUnit,
        rate: roundMoney(
          pricing.baseAmount / quantity,
        ),
        amount: pricing.baseAmount,
      },

      finishingLines: job.finishingOptions.map(
        (option) => ({
          id: option.id,
          label: option.name,
          quantity: 1,
          unit: 'flat' as const,
          rate: DEFAULT_FINISHING_RATE,
          amount: DEFAULT_FINISHING_RATE,
        }),
      ),

      additionalCharges: [],

      notes: 'Imported demonstration pricing.',
    }]
  })
}

function createAuditEntry(
  entityType: PricingAuditEntry['entityType'],
  entityId: string,
  previousValue: PricingAuditEntry['previousValue'],
  newValue: PricingAuditEntry['newValue'],
  user: User,
): PricingAuditEntry {
  return {
    id: crypto.randomUUID(),
    entityType,
    entityId,
    action: previousValue ? 'updated' : 'created',
    previousValue: structuredClone(previousValue),
    newValue: structuredClone(newValue),
    performedBy: user.id,
    performedAt: new Date().toISOString(),
  }
}

export const pricingService = {
  getInitialData(user: User) {
    requireOwner(user)

    const now = new Date().toISOString()

    const productRates: ProductRate[] =
      mockProducts.map((product) => ({
        productId: product.id,
        rate: DEFAULT_PRODUCT_RATES[product.id] ?? 0,
        unit: product.measurementUnit,
        updatedBy: user.id,
        updatedAt: now,
      }))

    const finishingRates: FinishingRate[] =
      mockFinishingOptions.map((option) => ({
        finishingOptionId: option.id,
        rate: DEFAULT_FINISHING_RATE,
        unit: 'flat',
        updatedBy: user.id,
        updatedAt: now,
      }))

    return {
      productRates,
      finishingRates,
      jobPricing: getInitialPricing(user),
      auditHistory: [] as PricingAuditEntry[],
    }
  },

  isJobInvoiced,

  saveJobPricing(
    job: Job,
    input: JobPricingInput,
    existing: DetailedJobPricing | undefined,
    user: User,
  ) {
    requireOwner(user)

    if (isJobInvoiced(job.id)) {
      throw new Error(
        'Pricing cannot be modified after an invoice has been issued.',
      )
    }

    if (existing && existing.jobId !== job.id) {
      throw new Error('Invalid existing pricing record.')
    }

    const result = calculateJobPricing(job, input)

    const pricing: DetailedJobPricing = {
      id: existing?.id ?? crypto.randomUUID(),
      jobId: job.id,

      baseLine: result.baseLine,
      finishingLines: result.finishingLines,
      additionalCharges: result.additionalCharges,

      baseAmount: result.baseAmount,
      additionalAmount: result.additionalAmount,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,

      notes: result.notes,

      updatedBy: user.id,
      updatedAt: new Date().toISOString(),
    }

    return {
      pricing,
      audit: createAuditEntry(
        'job',
        job.id,
        existing ?? null,
        pricing,
        user,
      ),
    }
  },

  updateProductRate(
    productId: string,
    rate: number,
    existing: ProductRate | undefined,
    user: User,
  ) {
    requireOwner(user)

    validateMoney(rate, 'Product rate', MAX_RATE)

    const product = mockProducts.find(
      (item) =>
        item.id === productId && item.isActive,
    )

    if (!product) {
      throw new Error('Active product not found.')
    }

    const updated: ProductRate = {
      productId,
      rate,
      unit: product.measurementUnit,
      updatedBy: user.id,
      updatedAt: new Date().toISOString(),
    }

    return {
      rate: updated,
      audit: createAuditEntry(
        'product',
        productId,
        existing ?? null,
        updated,
        user,
      ),
    }
  },

  updateFinishingRate(
    finishingOptionId: string,
    rate: number,
    unit: PricingUnit,
    existing: FinishingRate | undefined,
    user: User,
  ) {
    requireOwner(user)

    validateMoney(rate, 'Finishing rate', MAX_RATE)

    if (!['sqft', 'piece', 'flat'].includes(unit)) {
      throw new Error('Invalid finishing pricing unit.')
    }

    if (
      !mockFinishingOptions.some(
        (option) => option.id === finishingOptionId,
      )
    ) {
      throw new Error('Finishing option not found.')
    }

    const updated: FinishingRate = {
      finishingOptionId,
      rate,
      unit,
      updatedBy: user.id,
      updatedAt: new Date().toISOString(),
    }

    return {
      rate: updated,
      audit: createAuditEntry(
        'finishing',
        finishingOptionId,
        existing ?? null,
        updated,
        user,
      ),
    }
  },
}

// Existing issued invoices are used for pricing locks.
// Replace mockInvoices with the authoritative invoice
// repository when Billing & Invoicing is implemented.