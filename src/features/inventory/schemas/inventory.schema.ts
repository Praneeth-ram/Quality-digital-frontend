import { z } from 'zod'

import {
  INVENTORY_CATEGORIES,
  INVENTORY_UNITS,
} from '../config/inventory'

const stockQuantity = z.number()
  .finite()
  .min(0, 'Stock cannot be negative.')
  .max(1_000_000_000)
  .refine(
    (value) =>
      Math.abs(
        value * 1000 - Math.round(value * 1000),
      ) < 0.0001,
    'Use a maximum of three decimal places.',
  )

export const inventoryItemSchema = z.object({
  sku: z.string()
    .trim()
    .min(2, 'SKU is required.')
    .max(50)
    .toUpperCase()
    .regex(
      /^[A-Z0-9_-]+$/,
      'Use letters, numbers, hyphens or underscores.',
    ),

  name: z.string()
    .trim()
    .min(2, 'Material name is required.')
    .max(150),

  category: z.enum(INVENTORY_CATEGORIES),

  unit: z.enum(INVENTORY_UNITS),

  currentStock: stockQuantity,

  minimumStock: stockQuantity,
})

export const stockMovementSchema = z.object({
  inventoryItemId: z.string().min(1),

  type: z.enum([
    'stock_in',
    'stock_out',
    'adjustment',
  ]),

  quantity: stockQuantity,

  jobId: z.string().optional(),

  reference: z.string()
    .trim()
    .max(100)
    .optional(),

  notes: z.string()
    .trim()
    .max(1000)
    .optional(),
}).superRefine((value, context) => {
  if (
    value.type !== 'adjustment' &&
    value.quantity <= 0
  ) {
    context.addIssue({
      code: 'custom',
      path: ['quantity'],
      message: 'Quantity must be greater than zero.',
    })
  }

  if (
    value.type === 'adjustment' &&
    !value.notes?.trim()
  ) {
    context.addIssue({
      code: 'custom',
      path: ['notes'],
      message: 'An adjustment reason is required.',
    })
  }

  if (
    value.jobId &&
    value.type !== 'stock_out'
  ) {
    context.addIssue({
      code: 'custom',
      path: ['jobId'],
      message: 'Only stock outward can be linked to a job.',
    })
  }
})

export type InventoryFormValues = z.infer<
  typeof inventoryItemSchema
>

export type StockMovementFormValues = z.infer<
  typeof stockMovementSchema
>

export const INVENTORY_DEFAULT_VALUES: InventoryFormValues = {
  sku: '',
  name: '',
  category: 'print_media',
  unit: 'sqft',
  currentStock: 0,
  minimumStock: 0,
}