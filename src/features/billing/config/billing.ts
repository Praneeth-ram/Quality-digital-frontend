import type {
  InvoiceType,
  BillingType,
  InvoiceStatus,
} from '@/types/financetypes'

import type {
  InvoicePaymentStatus,
} from '../types/billingtypes'

export const INVOICE_TYPE_LABELS: Record<
  InvoiceType,
  string
> = {
  gst: 'GST invoice',
  non_gst: 'Non-GST invoice',
}

export const BILLING_TYPE_LABELS: Record<
  BillingType,
  string
> = {
  individual: 'Individual billing',
  daily: 'Daily consolidated billing',
  periodic: 'Periodic billing',
}

export const BILLING_TYPE_DESCRIPTIONS: Record<
  BillingType,
  string
> = {
  individual: 'Generate an invoice for a single job.',

  daily:
    'Combine eligible jobs completed on the selected date.',

  periodic:
    'Combine unbilled jobs within a custom billing period.',
}

export const INVOICE_STATUS_LABELS: Record<
  InvoiceStatus,
  string
> = {
  draft: 'Draft',
  issued: 'Issued',
  cancelled: 'Cancelled',
}

export const INVOICE_STATUS_STYLES: Record<
  InvoiceStatus,
  string
> = {
  draft: 'bg-[#fff3db] text-[#b45309]',
  issued: 'bg-[#e4f2ec] text-[#267d68]',
  cancelled: 'bg-[#feecec] text-[#b91c1c]',
}

export const PAYMENT_STATUS_LABELS: Record<
  InvoicePaymentStatus,
  string
> = {
  not_applicable: '—',
  paid: 'Paid',
  partial: 'Partially paid',
  unpaid: 'Unpaid',
}

export const PAYMENT_STATUS_STYLES: Record<
  InvoicePaymentStatus,
  string
> = {
  not_applicable: 'bg-muted text-muted-foreground',
  paid: 'bg-[#e4f2ec] text-[#267d68]',
  partial: 'bg-[#fff3db] text-[#b45309]',
  unpaid: 'bg-[#feecec] text-[#b91c1c]',
}

export const INVOICE_PREFIXES: Record<
  InvoiceType,
  string
> = {
  gst: 'GST',
  non_gst: 'NG',
}

export const BILLING_CONFIG = {
  invoiceNumberLength: 4,
  maxJobsPerInvoice: 500,
  maxNotesLength: 1000,

  // Demonstration values only.
  // Actual tax rates require client confirmation.
  availableTaxRates: [0, 5, 12, 18, 28],
  defaultTaxRate: 18,

  pageSize: 10,
} as const