import type { Job } from '@/types/jobtypes'

import type {
  DetailedJobPricing,
  ProductRate,
  FinishingRate,
  JobPricingInput,
} from '../types/pricingtypes'

export function getPricingDefaults(
  job: Job,
  productRates: readonly ProductRate[],
  finishingRates: readonly FinishingRate[],
  existing?: DetailedJobPricing,
): JobPricingInput {
  const productRate = productRates.find(
    (item) => item.productId === job.productId,
  )

  return {
    jobId: job.id,

    baseRate:
      existing?.baseLine.rate ??
      productRate?.rate ??
      0,

    finishingRates: job.finishingOptions.map(
      (option) => {
        const saved = existing?.finishingLines.find(
          (line) => line.id === option.id,
        )

        const defaultRate = finishingRates.find(
          (item) =>
            item.finishingOptionId === option.id,
        )

        return {
          finishingOptionId: option.id,

          rate:
            saved?.rate ??
            defaultRate?.rate ??
            0,

          unit:
            saved?.unit ??
            defaultRate?.unit ??
            'flat',
        }
      },
    ),

    additionalCharges: structuredClone(
      existing?.additionalCharges ?? [],
    ),

    discountAmount: existing?.discountAmount ?? 0,

    notes: existing?.notes ?? '',
  }
}