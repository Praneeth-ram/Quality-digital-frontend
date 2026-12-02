import type {
  Invoice,
  InvoiceType,
  BillingType,
} from '@/types/financetypes'

export interface InvoiceLine {
  jobId: string
  jobNumber: string
  description: string
  productName: string
  quantity: number

  baseAmount: number
  additionalAmount: number
  discountAmount: number
  amount: number
}

export interface InvoiceCustomerSnapshot {
  id: string
  name: string
  contactPerson: string
  phone: string
  email?: string
  address: string
  gstin?: string
}

export interface DetailedInvoice extends Invoice {
  lines: InvoiceLine[]
  customerSnapshot: InvoiceCustomerSnapshot

  taxRate: number

  periodStart: string
  periodEnd: string

  notes?: string

  createdBy: string
  issuedBy?: string

  updatedAt: string
}

export interface CreateInvoiceInput {
  customerId: string
  jobIds: string[]

  invoiceType: InvoiceType
  billingType: BillingType

  periodStart: string
  periodEnd: string

  taxRate: number
  notes?: string
}

export interface InvoiceTotals {
  baseAmount: number
  additionalAmount: number
  discountAmount: number
  subtotal: number
  taxAmount: number
  totalAmount: number
}

export interface BillingAuditEntry {
  id: string
  invoiceId: string

  action:
    | 'draft_created'
    | 'draft_updated'
    | 'draft_deleted'
    | 'invoice_issued'

  performedBy: string
  performedAt: string

  previousValue: DetailedInvoice | null
  newValue: DetailedInvoice | null
}

export type InvoiceFilter =
  | 'all'
  | 'draft'
  | 'issued'
  | 'paid'
  | 'partial'
  | 'unpaid'
  | 'cancelled'

export type InvoicePaymentStatus =
  | 'not_applicable'
  | 'paid'
  | 'partial'
  | 'unpaid'