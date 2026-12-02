import type {
  DimensionUnit,
  JobDimensions,
} from '@/types/jobtypes'

const conversionFactors: Record<DimensionUnit, number> = {
  ft: 1,
  in: 1 / 12,
  mm: 1 / 304.8,
}

export function convertToFeet(
  value: number,
  unit: DimensionUnit,
): number {
  return value * conversionFactors[unit]
}

export function calculatePrintArea(
  dimensions: JobDimensions,
  quantity = 1,
): number {
  if (
    !Number.isFinite(dimensions.width) ||
    !Number.isFinite(dimensions.height) ||
    !Number.isFinite(quantity) ||
    dimensions.width <= 0 ||
    dimensions.height <= 0 ||
    quantity <= 0
  ) {
    return 0
  }

  return (
    convertToFeet(dimensions.width, dimensions.unit) *
    convertToFeet(dimensions.height, dimensions.unit) *
    quantity
  )
}

export function formatPrintArea(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(value)
}