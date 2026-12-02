import type { JobPricing } from '@/types/financetypes'
import type { MeasurementUnit } from '@/types/producttypes'

export type PricingUnit =
  | 'sqft'
  | 'piece'
  | 'flat'

export interface ProductRate {
  productId: string
  rate: number
  unit: MeasurementUnit
  updatedBy: string
  updatedAt: string
}

export interface FinishingRate {
  finishingOptionId: string
  rate: number
  unit: PricingUnit
  updatedBy: string
  updatedAt: string
}

export interface PricingLine {
  id: string
  label: string
  quantity: number
  unit: PricingUnit
  rate: number
  amount: number
}

export interface AdditionalCharge {
  id: string
  description: string
  amount: number
}

export interface DetailedJobPricing extends JobPricing {
  baseLine: PricingLine
  finishingLines: PricingLine[]
  additionalCharges: AdditionalCharge[]
  notes?: string
}

export interface JobPricingInput {
  jobId: string
  baseRate: number
  finishingRates: {
    finishingOptionId: string
    rate: number
    unit: PricingUnit
  }[]
  additionalCharges: AdditionalCharge[]
  discountAmount: number
  notes?: string
}

export interface PricingAuditEntry {
  id: string
  entityType: 'job' | 'product' | 'finishing'
  entityId: string
  action: 'created' | 'updated'
  previousValue:
    | DetailedJobPricing
    | ProductRate
    | FinishingRate
    | null
  newValue:
    | DetailedJobPricing
    | ProductRate
    | FinishingRate
  performedBy: string
  performedAt: string
}

export type PricingFilter =
  | 'all'
  | 'priced'
  | 'unpriced'
  | 'invoiced'

export type PricingView =
  | 'jobs'
  | 'products'
  | 'finishing'
  | 'history'