export type ProductCategory =
  | 'flex'
  | 'vinyl'
  | 'signage'
  | 'board'
  | 'other'

export type MeasurementUnit =
  | 'sqft'
  | 'piece'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  measurementUnit: MeasurementUnit
  description?: string
  isActive: boolean
}

export type FinishingType =
  | 'lamination'
  | 'cutting'
  | 'board_mounting'
  | 'eyelets'
  | 'other'

export interface FinishingOption {
  id: string
  type: FinishingType
  name: string
  details?: string
}