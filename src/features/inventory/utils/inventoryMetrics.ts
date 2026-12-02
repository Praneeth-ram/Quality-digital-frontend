import type {
  InventoryItem,
  StockStatus,
  StockTransaction,
} from '@/types/inventorytypes'

import { isToday } from '@/lib/businessDates'

export function getStockStatus(
  item: InventoryItem,
): StockStatus {
  if (item.currentStock === 0) {
    return 'out_of_stock'
  }

  if (item.currentStock <= item.minimumStock) {
    return 'low_stock'
  }

  return 'in_stock'
}

export function getInventoryMetrics(
  items: readonly InventoryItem[],
  transactions: readonly StockTransaction[],
  now = new Date(),
) {
  const activeItems = items.filter(
    (item) => item.isActive,
  )

  return {
    totalItems: activeItems.length,

    inStock: activeItems.filter(
      (item) => getStockStatus(item) === 'in_stock',
    ).length,

    lowStock: activeItems.filter(
      (item) => getStockStatus(item) === 'low_stock',
    ).length,

    outOfStock: activeItems.filter(
      (item) => getStockStatus(item) === 'out_of_stock',
    ).length,

    movementsToday: transactions.filter(
      (transaction) =>
        isToday(transaction.createdAt, now),
    ).length,
  }
}

export function formatStockQuantity(
  quantity: number,
) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 3,
  }).format(quantity)
}

export function getStockProgress(
  item: InventoryItem,
) {
  if (item.currentStock === 0) {
    return 0
  }

  if (item.minimumStock === 0) {
    return 100
  }

  return Math.min(
    100,
    item.currentStock / (item.minimumStock * 2) * 100,
  )
}