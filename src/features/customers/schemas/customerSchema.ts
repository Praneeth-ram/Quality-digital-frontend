import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Customer name is required.')
    .max(150),

  contactPerson: z.string()
    .trim()
    .min(2, 'Contact person is required.')
    .max(100),

  phone: z.string()
    .trim()
    .regex(
      /^\+?[0-9]{10,15}$/,
      'Enter a valid phone number.',
    ),

  email: z.string()
    .trim()
    .refine(
      (value) =>
        !value || z.email().safeParse(value).success,
      'Enter a valid email address.',
    ),

  address: z.string()
    .trim()
    .min(3, 'Address is required.')
    .max(500),

  gstin: z.string()
    .trim()
    .toUpperCase()
    .refine(
      (value) =>
        !value ||
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
      'Enter a valid GSTIN format.',
    ),

  type: z.enum(['one_time', 'regular']),

  periodicBilling: z.boolean(),
}).superRefine((value, context) => {
  if (
    value.type === 'one_time' &&
    value.periodicBilling
  ) {
    context.addIssue({
      code: 'custom',
      path: ['periodicBilling'],
      message: 'Periodic billing requires a regular customer.',
    })
  }
})

export type CustomerFormValues = z.infer<
  typeof customerSchema
>

export const CUSTOMER_DEFAULT_VALUES: CustomerFormValues = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  gstin: '',
  type: 'one_time',
  periodicBilling: false,
}