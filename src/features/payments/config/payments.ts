import type { Payment } from '@/types/financetypes'

export const PAYMENT_METHODS = [
  'cash',
  'upi',
  'bank_transfer',
  'card',
  'cheque',
  'other',
] as const

export const PAYMENT_METHOD_LABELS: Record<
  Payment['method'],
  string
> = {
  cash: 'Cash',
  upi: 'UPI',
  bank_transfer: 'Bank transfer',
  card: 'Card',
  cheque: 'Cheque',
  other: 'Other',
}

export const PAYMENT_STATUS_STYLES = {
  paid: 'bg-[#e4f2ec] text-[#267d68]',
  partial: 'bg-[#fff3db] text-[#b45309]',
  unpaid: 'bg-[#feecec] text-[#b91c1c]',
}

export const PAYMENT_PAGE_SIZE = 10