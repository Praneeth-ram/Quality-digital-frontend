import {
  Package,
  Pencil,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
} from 'lucide-react'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

import { Button } from '@/components/ui/button'

import InventoryStatusBadge from './InventoryStatusBadge'
import StockTransactionHistory from './StockTransactionHistory'

import {
  INVENTORY_CATEGORY_LABELS,
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import {
  formatStockQuantity,
} from '../utils/inventoryMetrics'

import { formatDateTime } from '@/lib/formatters'

import type {
  InventoryItem,
  StockTransaction,
  StockTransactionType,
} from '@/types/inventorytypes'

interface InventoryDetailsSheetProps {
  item: InventoryItem | null
  transactions: readonly StockTransaction[]
  onClose: () => void
  onEdit: (item: InventoryItem) => void

  onMovement: (
    item: InventoryItem,
    type: StockTransactionType,
  ) => void
}

export default function InventoryDetailsSheet({
  item,
  transactions,
  onClose,
  onEdit,
  onMovement,
}: InventoryDetailsSheetProps) {
  return (
    <Sheet
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        variant="modal"
        className="gap-0 overflow-y-auto"
      >
        {item && (
          <>
            <SheetHeader className="border-b p-5">
              <SheetTitle>Material details</SheetTitle>

              <SheetDescription>
                {item.sku} · Inventory record
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 p-5">
              <section className="rounded-xl bg-[#18211f] p-5 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-white/10">
                      <Package className="size-6 text-[#e96532]" />
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold">
                        {item.name}
                      </h2>

                      <p className="mt-1 text-xs text-white/60">
                        {INVENTORY_CATEGORY_LABELS[item.category]}
                      </p>
                    </div>
                  </div>

                  <InventoryStatusBadge item={item} />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white/5 p-4">
                    <p className="text-xs text-white/60">
                      Available stock
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                      {formatStockQuantity(item.currentStock)}
                    </p>

                    <p className="text-xs text-white/60">
                      {INVENTORY_UNIT_LABELS[item.unit]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-white/5 p-4">
                    <p className="text-xs text-white/60">
                      Minimum stock
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                      {formatStockQuantity(item.minimumStock)}
                    </p>

                    <p className="text-xs text-white/60">
                      {INVENTORY_UNIT_LABELS[item.unit]}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-white/50">
                  Last updated: {formatDateTime(item.updatedAt)}
                </p>
              </section>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Button
                  onClick={() => onMovement(item, 'stock_in')}
                >
                  <ArrowDownToLine className="size-4" />
                  Stock inward
                </Button>

                <Button
                  variant="outline"
                  disabled={item.currentStock === 0}
                  onClick={() => onMovement(item, 'stock_out')}
                >
                  <ArrowUpFromLine className="size-4" />
                  Stock outward
                </Button>

                <Button
                  variant="outline"
                  onClick={() =>
                    onMovement(item, 'adjustment')
                  }
                >
                  <SlidersHorizontal className="size-4" />
                  Adjustment
                </Button>

                <Button
                  variant="outline"
                  onClick={() => onEdit(item)}
                >
                  <Pencil className="size-4" />
                  Edit
                </Button>
              </div>

              <StockTransactionHistory
                compact
                items={[item]}
                transactions={transactions.filter(
                  (transaction) =>
                    transaction.inventoryItemId === item.id,
                )}
              />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
