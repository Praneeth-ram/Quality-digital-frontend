import {
  Package,
  Eye,
  Pencil,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Button } from '@/components/ui/button'

import EmptyState from '@/components/shared/EmptyState'

import InventoryStatusBadge from './InventoryStatusBadge'

import {
  INVENTORY_CATEGORY_LABELS,
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import {
  formatStockQuantity,
  getStockProgress,
  getStockStatus,
} from '../utils/inventoryMetrics'

import { formatDateTime } from '@/lib/formatters'
import { cn } from '@/lib/utils'

import type {
  InventoryItem,
  StockTransactionType,
} from '@/types/inventorytypes'

interface InventoryTableProps {
  items: readonly InventoryItem[]
  onView: (id: string) => void
  onEdit: (item: InventoryItem) => void

  onMovement: (
    item: InventoryItem,
    type: StockTransactionType,
  ) => void
}

export default function InventoryTable({
  items,
  onView,
  onEdit,
  onMovement,
}: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="p-8">
        <EmptyState
          icon={Package}
          title="No materials found"
          description="No inventory items match the selected filters."
        />
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="pl-4">
              Material
            </TableHead>

            <TableHead>Category</TableHead>
            <TableHead>Available stock</TableHead>
            <TableHead>Minimum stock</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last updated</TableHead>

            <TableHead className="pr-4 text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((item) => {
            const status = getStockStatus(item)

            return (
              <TableRow key={item.id}>
                <TableCell className="min-w-[220px] py-4 pl-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Package className="size-5" />
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onView(item.id)}
                        className="text-left text-sm font-semibold hover:text-primary"
                      >
                        {item.name}
                      </button>

                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {item.sku}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-xs">
                  {INVENTORY_CATEGORY_LABELS[item.category]}
                </TableCell>

                <TableCell className="min-w-[150px]">
                  <p className="font-semibold tabular-nums">
                    {formatStockQuantity(item.currentStock)}

                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      {INVENTORY_UNIT_LABELS[item.unit]}
                    </span>
                  </p>

                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="meter"
                    aria-label="Stock relative to twice the minimum threshold"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={getStockProgress(item)}
                  >
                    <div
                      className={cn(
                        'h-full rounded-full',
                        status === 'in_stock'
                          ? 'bg-[#267d68]'
                          : 'bg-[#b45309]',
                      )}
                      style={{
                        width: `${getStockProgress(item)}%`,
                      }}
                    />
                  </div>
                </TableCell>

                <TableCell className="text-sm tabular-nums">
                  {formatStockQuantity(item.minimumStock)}
                </TableCell>

                <TableCell>
                  <InventoryStatusBadge item={item} />
                </TableCell>

                <TableCell className="text-xs text-muted-foreground">
                  {formatDateTime(item.updatedAt)}
                </TableCell>

                <TableCell className="pr-4">
                  <div className="flex justify-end gap-1.5">
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={`Stock inward for ${item.name}`}
                      title="Stock inward"
                      onClick={() =>
                        onMovement(item, 'stock_in')
                      }
                    >
                      <ArrowDownToLine className="size-4 text-[#267d68]" />
                    </Button>

                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={`Stock outward for ${item.name}`}
                      title="Stock outward"
                      disabled={item.currentStock === 0}
                      onClick={() =>
                        onMovement(item, 'stock_out')
                      }
                    >
                      <ArrowUpFromLine className="size-4 text-primary" />
                    </Button>

                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={`View ${item.name}`}
                      onClick={() => onView(item.id)}
                    >
                      <Eye className="size-4" />
                    </Button>

                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => onEdit(item)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}