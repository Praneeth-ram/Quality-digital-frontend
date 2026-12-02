import { useMemo } from 'react'

import { useCustomerStore } from '@/stores/customerStore'

export function useCustomersCatalogue() {
  const customers = useCustomerStore(
    (state) => state.customers,
  )

  return useMemo(
    () => customers.filter(
      (customer) => customer.isActive,
    ),
    [customers],
  )
}