import { jobService } from '@/services/mock/jobservice'
import { catalogueService } from '@/services/mock/catalogueservice'

import type { Job } from '@/types/jobtypes'

import {
  MAX_RATE,
  MAX_JOB_AMOUNT,
  MAX_ADDITIONAL_CHARGES,
} from '../config/pricing'

import type {
  PricingUnit,
  PricingLine,
  JobPricingInput,
} from '../types/pricingtypes'

export function toPaise(amount: number): number {
  return Math.round(amount * 100)
}

export function fromPaise(amount: number): number {
  return amount / 100
}

export function roundMoney(amount: number): number {
  return fromPaise(toPaise(amount))
}

export function sumMoney(
  amounts: readonly number[],
): number {
  return fromPaise(
    amounts.reduce(
      (total, amount) => total + toPaise(amount),
      0,
    ),
  )
}

export function validateMoney(
  amount: number,
  label: string,
  maximum = MAX_JOB_AMOUNT,
): void {
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > maximum ||
    Math.abs(amount * 100 - Math.round(amount * 100)) >
      0.000001
  ) {
    throw new Error(
      `${label} must be a valid non-negative amount with at most two decimal places.`,
    )
  }
}

export function getBillableQuantity(
  job: Job,
  unit: PricingUnit,
): number {
  if (unit === 'flat') {
    return 1
  }

  if (
    !Number.isInteger(job.quantity) ||
    job.quantity <= 0
  ) {
    throw new Error('Invalid job quantity.')
  }

  if (unit === 'piece') {
    return job.quantity
  }

  if (unit !== 'sqft') {
    throw new Error('Invalid pricing unit.')
  }

  if (
    !job.dimensions ||
    !Number.isFinite(job.dimensions.width) ||
    !Number.isFinite(job.dimensions.height) ||
    job.dimensions.width <= 0 ||
    job.dimensions.height <= 0
  ) {
    throw new Error(
      'Valid print dimensions are required for area-based pricing.',
    )
  }

  const area = jobService.calculateArea(
    job.dimensions,
    job.quantity,
  )

  if (!Number.isFinite(area) || area <= 0) {
    throw new Error('Invalid billable print area.')
  }

  return area
}

export function createPricingLine(
  id: string,
  label: string,
  job: Job,
  rate: number,
  unit: PricingUnit,
): PricingLine {
  validateMoney(rate, label, MAX_RATE)

  const quantity = getBillableQuantity(job, unit)

  const amount = roundMoney(quantity * rate)

  validateMoney(amount, label)

  return {
    id,
    label,
    quantity,
    unit,
    rate,
    amount,
  }
}

export function calculateJobPricing(
  job: Job,
  input: JobPricingInput,
) {
  if (input.jobId !== job.id) {
    throw new Error('Pricing does not match the selected job.')
  }

  const product = catalogueService.getProductById(
    job.productId,
  )

  if (!product) {
    throw new Error('Product not found.')
  }

  const baseLine = createPricingLine(
    product.id,
    product.name,
    job,
    input.baseRate,
    product.measurementUnit,
  )

  const finishingIds = new Set(
    input.finishingRates.map(
      (item) => item.finishingOptionId,
    ),
  )

  if (
    finishingIds.size !== input.finishingRates.length ||
    finishingIds.size !== job.finishingOptions.length
  ) {
    throw new Error(
      'Each selected finishing option must have exactly one price.',
    )
  }

  const finishingLines = job.finishingOptions.map(
    (option) => {
      const rate = input.finishingRates.find(
        (item) =>
          item.finishingOptionId === option.id,
      )

      if (!rate) {
        throw new Error(
          `Pricing is missing for ${option.name}.`,
        )
      }

      return createPricingLine(
        option.id,
        option.name,
        job,
        rate.rate,
        rate.unit,
      )
    },
  )

  if (
    input.additionalCharges.length >
    MAX_ADDITIONAL_CHARGES
  ) {
    throw new Error('Too many additional charges.')
  }

  const chargeIds = new Set<string>()

  const additionalCharges =
    input.additionalCharges.map((charge) => {
      const description = charge.description.trim()

      if (
        !charge.id ||
        chargeIds.has(charge.id) ||
        !description ||
        description.length > 150
      ) {
        throw new Error(
          'Each additional charge requires a unique ID and a valid description.',
        )
      }

      chargeIds.add(charge.id)

      validateMoney(charge.amount, description)

      return {
        ...charge,
        description,
      }
    })

  validateMoney(
    input.discountAmount,
    'Discount',
  )

  const baseAmount = baseLine.amount

  const finishingAmount = sumMoney(
    finishingLines.map((line) => line.amount),
  )

  const extraAmount = sumMoney(
    additionalCharges.map((charge) => charge.amount),
  )

  const additionalAmount = sumMoney([
    finishingAmount,
    extraAmount,
  ])

  const subtotal = sumMoney([
    baseAmount,
    additionalAmount,
  ])

  validateMoney(subtotal, 'Subtotal')

  if (
    toPaise(input.discountAmount) >
    toPaise(subtotal)
  ) {
    throw new Error(
      'Discount cannot exceed the subtotal.',
    )
  }

  const finalAmount = fromPaise(
    toPaise(subtotal) -
      toPaise(input.discountAmount),
  )

  const notes = input.notes?.trim() || undefined

  if (notes && notes.length > 1000) {
    throw new Error(
      'Pricing notes cannot exceed 1000 characters.',
    )
  }

  return {
    baseLine,
    finishingLines,
    additionalCharges,
    baseAmount,
    finishingAmount,
    extraAmount,
    additionalAmount,
    subtotal,
    discountAmount: input.discountAmount,
    finalAmount,
    notes,
  }
}