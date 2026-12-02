import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { mockInventory } from '@/data/inventorymock'

import { useAuthStore } from '@/stores/authStore'

import { inventoryService } from '@/services/mock/inventoryservice'

import {
  MAX_IMPORT_ROWS,
} from '@/features/inventory/config/inventory'

import type { Job } from '@/types/jobtypes'

import type {
  InventoryItem,
  StockTransaction,
  CreateInventoryInput,
  UpdateInventoryInput,
  StockMovementInput,
} from '@/types/inventorytypes'

interface InventoryState {
  items: InventoryItem[]
  transactions: StockTransaction[]

  createItem: (
    input: CreateInventoryInput,
  ) => InventoryItem

  updateItem: (
    id: string,
    input: UpdateInventoryInput,
  ) => InventoryItem

  recordMovement: (
    input: StockMovementInput,
    jobs: readonly Job[],
  ) => StockTransaction

  importItems: (
    inputs: CreateInventoryInput[],
  ) => number
}

function getOwner() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user?.isActive ||
    user.role !== 'super_admin'
  ) {
    throw new Error('Owner access required.')
  }

  return user
}

export const useInventoryStore =
  create<InventoryState>()(
    persist(
      (set, get) => ({
        items: structuredClone(mockInventory),

        transactions: [],

        createItem: (input) => {
          const user = getOwner()

          const { item, transaction } =
            inventoryService.createItem(
              get().items,
              input,
              user,
            )

          set((state) => ({
            items: [item, ...state.items],

            transactions: transaction
              ? [transaction, ...state.transactions]
              : state.transactions,
          }))

          return structuredClone(item)
        },

        updateItem: (id, input) => {
          const user = getOwner()

          const item = get().items.find(
            (entry) => entry.id === id,
          )

          if (!item) {
            throw new Error('Material not found.')
          }

          const updated = inventoryService.updateItem(
            get().items,
            item,
            input,
            user,
          )

          set((state) => ({
            items: state.items.map((entry) =>
              entry.id === id ? updated : entry,
            ),
          }))

          return structuredClone(updated)
        },

        recordMovement: (input, jobs) => {
          const user = getOwner()

          const item = get().items.find(
            (entry) =>
              entry.id === input.inventoryItemId,
          )

          if (!item) {
            throw new Error('Material not found.')
          }

          const result =
            inventoryService.recordMovement(
              item,
              input,
              jobs,
              user,
            )

          set((state) => ({
            items: state.items.map((entry) =>
              entry.id === item.id
                ? result.item
                : entry,
            ),

            transactions: [
              result.transaction,
              ...state.transactions,
            ],
          }))

          return structuredClone(result.transaction)
        },

        importItems: (inputs) => {
          const user = getOwner()

          if (
            inputs.length === 0 ||
            inputs.length > MAX_IMPORT_ROWS
          ) {
            throw new Error(
              `Import must contain 1–${MAX_IMPORT_ROWS} materials.`,
            )
          }

          const existing = [...get().items]

          const created: InventoryItem[] = []

          const transactions: StockTransaction[] = []

          for (const input of inputs) {
            const result =
              inventoryService.createItem(
                existing,
                input,
                user,
              )

            existing.push(result.item)
            created.push(result.item)

            if (result.transaction) {
              transactions.push(result.transaction)
            }
          }

          set((state) => ({
            items: [
              ...created,
              ...state.items,
            ],

            transactions: [
              ...transactions,
              ...state.transactions,
            ],
          }))

          return created.length
        },
      }),

      {
        name: 'quality-digital-inventory',

        version: 1,

        partialize: (state) => ({
          items: state.items,
          transactions: state.transactions,
        }),
      },
    ),
  )

// Circular dependency prevention:
// recordMovement receives jobs from its caller.
// Do not import useJobStore into this file.
//
// Authorization remains frontend-only.
// Compilation and runtime verification pending.