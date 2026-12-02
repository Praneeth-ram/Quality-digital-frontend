export type DeliveryFilter =
  | 'all'
  | 'ready'
  | 'due_today'
  | 'overdue'
  | 'delivered'
  | 'delivered_today'

export interface DeliveryFilters {
  search: string
  status: DeliveryFilter
  customerId: string
  dateFrom: string
  dateTo: string
}

export const DEFAULT_DELIVERY_FILTERS: DeliveryFilters = {
  search: '',
  status: 'ready',
  customerId: 'all',
  dateFrom: '',
  dateTo: '',
}