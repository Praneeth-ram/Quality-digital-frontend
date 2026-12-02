import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'

import { customerService } from '@/services/mock/customerservice'

import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
} from '@/types/customertypes'

interface CustomerState {
  customers: Customer[]

  createCustomer: (
    input: CreateCustomerInput,
  ) => Customer

  updateCustomer: (
    customerId: string,
    input: UpdateCustomerInput,
  ) => Customer
}

function getAuthenticatedUser() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user ||
    !user.isActive
  ) {
    throw new Error('Authentication required.')
  }

  return user
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      customers: customerService.getInitialCustomers(),

      createCustomer: (input) => {
        const user = getAuthenticatedUser()

        const customer = customerService.createCustomer(
          get().customers,
          input,
          user,
        )

        set((state) => ({
          customers: [
            customer,
            ...state.customers,
          ],
        }))

        return structuredClone(customer)
      },

      updateCustomer: (customerId, input) => {
        const user = getAuthenticatedUser()

        const customer = get().customers.find(
          (item) => item.id === customerId,
        )

        if (!customer) {
          throw new Error('Customer not found.')
        }

        const updated = customerService.updateCustomer(
          customer,
          input,
          user,
        )

        set((state) => ({
          customers: state.customers.map((item) =>
            item.id === customerId
              ? updated
              : item,
          ),
        }))

        return structuredClone(updated)
      },
    }),

    {
      name: 'quality-digital-customers',
      version: 1,

      partialize: (state) => ({
        customers: state.customers,
      }),
    },
  ),
)