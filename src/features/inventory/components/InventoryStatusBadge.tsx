import { cn } from '@/lib/utils'

import {
  STOCK_STATUS_LABELS,
  STOCK_STATUS_STYLES,
} from '../config/inventory'

import { getStockStatus } from '../utils/inventoryMetrics'

import type { InventoryItem } from '@/types/inventorytypes'

export default function InventoryStatusBadge({
  item,
}: {
  item: InventoryItem
}) {
  const status = getStockStatus(item)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium',
        STOCK_STATUS_STYLES[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />

      {STOCK_STATUS_LABELS[status]}
    </span>
  )
}