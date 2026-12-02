export type LedgerEntryType =
  | 'invoice'
  | 'payment'
  | 'manual_debit'
  | 'manual_credit'

export interface LedgerEntry {
  id: string
  sourceId: string
  customerId: string
  type: LedgerEntryType
  amount: number
  description: string
  entryDate: string
  createdBy: string
  isAutomatic: boolean
}
