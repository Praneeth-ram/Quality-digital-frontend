import { useCustomerStore } from '@/stores/customerStore'
import { useInventoryStore } from '@/stores/inventoryStore'

import {
  mockProducts,
  mockFinishingOptions,
} from '@/data/productsmock'

import { mockUsers } from '@/data/usersmock'

import type { User } from '@/types/authtypes'

export const catalogueService = {
  getCustomers() {
    return structuredClone(
      useCustomerStore
        .getState()
        .customers.filter(
          (customer) => customer.isActive,
        ),
    )
  },

  getCustomerById(id: string) {
    const customer = useCustomerStore
      .getState()
      .customers.find(
        (item) => item.id === id,
      )

    return customer
      ? structuredClone(customer)
      : null
  },

  getProducts() {
    return structuredClone(
      mockProducts.filter(
        (product) => product.isActive,
      ),
    )
  },

  getProductById(id: string) {
    const product = mockProducts.find(
      (item) => item.id === id,
    )

    return product
      ? structuredClone(product)
      : null
  },

  getFinishingOptions() {
    return structuredClone(mockFinishingOptions)
  },

  getInventory() {
    return structuredClone(
      useInventoryStore.getState().items,
    )
  },

  getLowStockItems() {
    return structuredClone(
      useInventoryStore
        .getState()
        .items.filter(
          (item) =>
            item.isActive &&
            item.currentStock <= item.minimumStock,
        ),
    )
  },

  getOperators(): User[] {
    return mockUsers
      .filter(
        (user) =>
          user.role === 'operator' &&
          user.isActive,
      )
      .map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      }))
  },

  getUserById(id: string): User | null {
    const user = mockUsers.find(
      (item) => item.id === id,
    )

    if (!user) {
      return null
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    }
  },
}