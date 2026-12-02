export type InvoiceType =
  | 'gst'
  | 'non_gst'

export type InvoiceStatus =
  | 'draft'
  | 'issued'
  | 'cancelled'

export type BillingType =
  | 'individual'
  | 'daily'
  | 'periodic'

export interface Invoice {
  id: string
  invoiceNumber: string

  customerId: string
  jobIds: string[]

  invoiceType: InvoiceType
  billingType: BillingType

  subtotal: number
  taxAmount: number
  totalAmount: number

  status: InvoiceStatus

  issuedAt: string | null
  createdAt: string
}

export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'bank_transfer'
  | 'card'
  | 'cheque'
  | 'other'

export interface Payment {
  id: string
  customerId: string

  amount: number
  method: PaymentMethod

  reference?: string
  receivedAt: string
}

export interface PaymentAllocation {
  id: string
  paymentId: string
  invoiceId: string
  amount: number
}

export interface JobPricing {
  id: string
  jobId: string

  baseAmount: number
  additionalAmount: number
  discountAmount: number
  finalAmount: number

  updatedBy: string
  updatedAt: string
}