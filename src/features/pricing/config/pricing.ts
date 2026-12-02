import type { PricingUnit } from '../types/pricingtypes'

export const MAX_RATE = 1_000_000

export const MAX_JOB_AMOUNT = 100_000_000

export const MAX_ADDITIONAL_CHARGES = 20

export const PRICING_UNIT_LABELS: Record<
  PricingUnit,
  string
> = {
  sqft: 'Per sq ft',
  piece: 'Per piece',
  flat: 'Flat charge',
}

export const PRICING_UNIT_SUFFIXES: Record<
  PricingUnit,
  string
> = {
  sqft: '/ sq ft',
  piece: '/ piece',
  flat: '/ job',
}

// Demonstration rates inherited from financemock.ts.
// Actual rates require client approval.

export const DEFAULT_PRODUCT_RATES: Record<
  string,
  number
> = {
  'PRD-001': 25,
  'PRD-002': 45,
  'PRD-003': 55,
  'PRD-004': 85,
  'PRD-005': 120,
  'PRD-006': 10,
}

export const DEFAULT_FINISHING_RATE = 250