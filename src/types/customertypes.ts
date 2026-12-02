export type CustomerType =
  | 'one_time'
  | 'regular'

export interface Customer {
  id: string
  name: string
  contactPerson: string
  phone: string
  email?: string
  address: string
  gstin?: string
  type: CustomerType
  periodicBilling: boolean
  isActive: boolean
  createdAt: string
}

export type CreateCustomerInput = Omit<
  Customer,
  'id' | 'createdAt' | 'isActive'
>

export type UpdateCustomerInput = Partial<CreateCustomerInput>