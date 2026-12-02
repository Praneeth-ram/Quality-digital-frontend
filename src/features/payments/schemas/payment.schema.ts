import { z } from 'zod'

import { PAYMENT_METHODS } from '../config/payments'
import { getBusinessDateKey } from '@/lib/businessDates'

const moneySchema = z
  .number()
  .finite()
  .positive('Amount must be greater than zero.')
  .max(100_000_000)
  .refine(
    (value) =>
      Math.abs(
        value * 100 - Math.round(value * 100),
      ) < 0.00001,
    'Amount cannot have more than two decimal places.',
  )

export const paymentSchema = z
  .object({
    customerId: z
      .string()
      .min(1, 'Select a customer.'),

    amount: moneySchema,

    method: z.enum(PAYMENT_METHODS),

    reference: z.string().trim().max(150),

    receivedDate: z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        'Select a valid payment date.',
      )
      .refine((value) => {
        const date = new Date(
          `${value}T00:00:00.000Z`,
        )

        return (
          Number.isFinite(date.getTime()) &&
          date.toISOString().slice(0, 10) === value &&
          value <= getBusinessDateKey()
        )
      }, 'Payment date must be valid and cannot be in the future.'),

    allocations: z.array(
      z.object({
        invoiceId: z.string().min(1),
        amount: moneySchema,
      }),
    ),
  })
  .superRefine((value, context) => {
    const ids = value.allocations.map(
      (allocation) => allocation.invoiceId,
    )

    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: 'custom',
        path: ['allocations'],
        message: 'Duplicate invoice allocations are not allowed.',
      })
    }

    const allocated = value.allocations.reduce(
      (total, allocation) =>
        total + Math.round(allocation.amount * 100),
      0,
    )

    if (allocated > Math.round(value.amount * 100)) {
      context.addIssue({
        code: 'custom',
        path: ['allocations'],
        message:
          'Allocated amount cannot exceed the payment amount.',
      })
    }
  })

export type RecordPaymentInput = z.infer<
  typeof paymentSchema
>

export function getPaymentDefaults(): RecordPaymentInput {
  return {
    customerId: '',
    amount: 0,
    method: 'cash',
    reference: '',
    receivedDate: getBusinessDateKey(),
    allocations: [],
  }
}