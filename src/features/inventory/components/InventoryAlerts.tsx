import {
  TriangleAlert,
  ArrowRight,
  PackageCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import InventoryStatusBadge from './InventoryStatusBadge'

import {
  getStockStatus,
  formatStockQuantity,
} from '../utils/inventoryMetrics'

import {
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import type {
  InventoryItem,
} from '@/types/inventorytypes'

interface InventoryAlertsProps {
  items: readonly InventoryItem[]
  onView: (id: string) => void
}

export default function InventoryAlerts({
  items,
  onView,
}: InventoryAlertsProps) {
  const alerts = items
    .filter(
      (item) => getStockStatus(item) !== 'in_stock',
    )
    .sort(
      (a, b) =>
        Number(a.currentStock !== 0) -
        Number(b.currentStock !== 0),
    )

  if (alerts.length === 0) {
    return (
      <section className="flex items-center gap-3 rounded-xl border bg-card p-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#e4f2ec] text-[#267d68]">
          <PackageCheck className="size-5" />
        </div>

        <div>
          <p className="text-sm font-semibold">
            All materials adequately stocked
          </p>

          <p className="text-xs text-muted-foreground">
            No materials require replenishment.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-3 border-b bg-[#fff3db]/50 p-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#fff3db] text-[#b45309]">
          <TriangleAlert className="size-5" />
        </div>

        <div>
          <h2 className="text-sm font-semibold">
            Materials requiring attention
          </h2>

          <p className="text-xs text-muted-foreground">
            {alerts.length} materials at or below their minimum stock threshold.
          </p>
        </div>
      </div>

      <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
        {alerts.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold">
                {item.name}
              </p>

              <InventoryStatusBadge item={item} />
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              Available: {formatStockQuantity(item.currentStock)}
              {' '}
              {INVENTORY_UNIT_LABELS[item.unit]}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Minimum: {formatStockQuantity(item.minimumStock)}
              {' '}
              {INVENTORY_UNIT_LABELS[item.unit]}
            </p>

            <Button
              variant="ghost"
              size="sm"
              className="mt-2 -ml-2 text-primary"
              onClick={() => onView(item.id)}
            >
              View material
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}