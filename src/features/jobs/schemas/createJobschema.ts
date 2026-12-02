import { z } from 'zod'

import { getBusinessDateKey } from '@/lib/businessDates'

export const createJobSchema = z
  .object({
    customerId: z.string().min(1, 'Select a customer'),

    productId: z.string().min(1, 'Select a product'),

    title: z
      .string()
      .trim()
      .min(3, 'Enter at least 3 characters')
      .max(150, 'Maximum 150 characters'),

    description: z.string().trim().max(1000),

    quantity: z
      .number()
      .int('Quantity must be a whole number')
      .min(1, 'Quantity must be at least 1')
      .max(100000),

    width: z.number().finite().min(0).max(100000),

    height: z.number().finite().min(0).max(100000),

    unit: z.enum(['ft', 'in', 'mm']),

    requiresDimensions: z.boolean(),

    finishingOptionIds: z.array(z.string()),

    priority: z.enum(['normal', 'urgent']),

    dueDate: z
      .string()
      .refine((value) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return false
        }

        const date = new Date(`${value}T00:00:00Z`)

        return (
          Number.isFinite(date.getTime()) &&
          date.toISOString().slice(0, 10) === value
        )
      }, 'Select a valid delivery date')
      .refine(
        (value) => value >= getBusinessDateKey(),
        'Delivery date cannot be in the past',
      ),

    machineId: z.string(),

    operatorId: z.string(),

    notes: z.string().trim().max(1000),
  })
  .superRefine((data, context) => {
    if (data.requiresDimensions || data.width > 0 || data.height > 0) {
      if (data.width <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['width'],
          message: 'Enter a valid width',
        })
      }

      if (data.height <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['height'],
          message: 'Enter a valid height',
        })
      }
    }

    if (!data.machineId && data.operatorId) {
      context.addIssue({
        code: 'custom',
        path: ['operatorId'],
        message: 'Select a machine first',
      })
    }
  })

export type CreateJobFormValues = z.infer<
  typeof createJobSchema
>

export function getCreateJobDefaults(): CreateJobFormValues {
  return {
    customerId: '',
    productId: '',
    title: '',
    description: '',
    quantity: 1,
    width: 0,
    height: 0,
    unit: 'ft',
    requiresDimensions: false,
    finishingOptionIds: [],
    priority: 'normal',
    dueDate: getBusinessDateKey(),
    machineId: '',
    operatorId: '',
    notes: '',
  }
}