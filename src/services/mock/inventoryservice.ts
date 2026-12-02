import {
  inventoryItemSchema,
  stockMovementSchema,
} from '@/features/inventory/schemas/inventory.schema'

import type { User } from '@/types/authtypes'
import type { Job } from '@/types/jobtypes'

import type {
  InventoryItem,
  CreateInventoryInput,
  UpdateInventoryInput,
  StockMovementInput,
  StockTransaction,
} from '@/types/inventorytypes'

function requireOwner(user: User) {
  if (!user.isActive || user.role !== 'super_admin') {
    throw new Error(
      'Only the shop owner can manage inventory.',
    )
  }
}

function validateSku(
  items: readonly InventoryItem[],
  sku: string,
  excludedId?: string,
) {
  const exists = items.some(
    (item) =>
      item.id !== excludedId &&
      item.sku.trim().toUpperCase() === sku,
  )

  if (exists) {
    throw new Error(`SKU ${sku} already exists.`)
  }
}

function roundStock(value: number) {
  return Math.round(value * 1000) / 1000
}

export const inventoryService = {
  createItem(
    items: readonly InventoryItem[],
    input: CreateInventoryInput,
    user: User,
  ) {
    requireOwner(user)

    const parsed = inventoryItemSchema.parse(input)

    validateSku(items, parsed.sku)

    const item: InventoryItem = {
      ...parsed,
      id: crypto.randomUUID(),
      isActive: true,
      updatedAt: new Date().toISOString(),
    }

    const transaction: StockTransaction | null =
      item.currentStock > 0
        ? {
            id: crypto.randomUUID(),
            inventoryItemId: item.id,
            type: 'stock_in',
            quantity: item.currentStock,
            previousStock: 0,
            newStock: item.currentStock,
            notes: 'Opening stock',
            performedBy: user.id,
            createdAt: item.updatedAt,
          }
        : null

    return { item, transaction }
  },

  updateItem(
    items: readonly InventoryItem[],
    item: InventoryItem,
    input: UpdateInventoryInput,
    user: User,
  ): InventoryItem {
    requireOwner(user)

    const parsed = inventoryItemSchema.parse({
      ...item,
      ...input,
      currentStock: item.currentStock,
    })

    validateSku(items, parsed.sku, item.id)

    if (parsed.unit !== item.unit) {
      throw new Error(
        'The measurement unit cannot be changed for an existing material.',
      )
    }

    return {
      ...item,
      ...parsed,
      updatedAt: new Date().toISOString(),
    }
  },

  recordMovement(
    item: InventoryItem,
    input: StockMovementInput,
    jobs: readonly Job[],
    user: User,
  ) {
    requireOwner(user)

    if (!item.isActive) {
      throw new Error('Material is inactive.')
    }

    const parsed = stockMovementSchema.parse(input)

    if (parsed.inventoryItemId !== item.id) {
      throw new Error('Invalid inventory item.')
    }

    if (parsed.jobId) {
      const job = jobs.find(
        (entry) => entry.id === parsed.jobId,
      )

      if (!job) {
        throw new Error('Selected job does not exist.')
      }
    }

    const previousStock = item.currentStock

    let newStock: number

    switch (parsed.type) {
      case 'stock_in':
        newStock = previousStock + parsed.quantity
        break

      case 'stock_out':
        newStock = previousStock - parsed.quantity
        break

      case 'adjustment':
        newStock = parsed.quantity
        break
    }

    newStock = roundStock(newStock)

    if (newStock < 0) {
      throw new Error(
        'Insufficient stock. Stock cannot become negative.',
      )
    }

    if (newStock > 1_000_000_000) {
      throw new Error('Maximum stock limit exceeded.')
    }

    if (newStock === previousStock) {
      throw new Error('Stock balance has not changed.')
    }

    const timestamp = new Date().toISOString()

    const updatedItem: InventoryItem = {
      ...item,
      currentStock: newStock,
      updatedAt: timestamp,
    }

    const transaction: StockTransaction = {
      id: crypto.randomUUID(),
      inventoryItemId: item.id,
      type: parsed.type,

      quantity:
        parsed.type === 'adjustment'
          ? roundStock(newStock - previousStock)
          : parsed.quantity,

      previousStock,
      newStock,

      jobId: parsed.jobId || undefined,
      reference: parsed.reference || undefined,
      notes: parsed.notes || undefined,

      performedBy: user.id,
      createdAt: timestamp,
    }

    return {
      item: updatedItem,
      transaction,
    }
  },
}