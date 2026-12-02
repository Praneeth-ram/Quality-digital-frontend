import {
  Package,
  PackageCheck,
  TriangleAlert,
  PackageX,
  ArrowLeftRight,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { InventoryFilter } from '../hooks/useInventory'

import type {
  getInventoryMetrics,
} from '../utils/inventoryMetrics'

interface InventoryOverviewProps {
  metrics: ReturnType<typeof getInventoryMetrics>
  selected: InventoryFilter
  onSelect: (value: InventoryFilter) => void
  onViewTransactions: () => void
}

export default function InventoryOverview({
  metrics,
  selected,
  onSelect,
  onViewTransactions,
}: InventoryOverviewProps) {
  const cards = [
    {
      label: 'Total materials',
      value: metrics.totalItems,
      description: 'Active inventory items',
      icon: Package,
      filter: 'all',
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      label: 'In stock',
      value: metrics.inStock,
      description: 'Above minimum stock',
      icon: PackageCheck,
      filter: 'in_stock',
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      label: 'Low stock',
      value: metrics.lowStock,
      description: 'Replenishment required',
      icon: TriangleAlert,
      filter: 'low_stock',
      color: 'bg-[#fff3db] text-[#b45309]',
    },
    {
      label: 'Out of stock',
      value: metrics.outOfStock,
      description: 'No available material',
      icon: PackageX,
      filter: 'out_of_stock',
      color: 'bg-[#feecec] text-[#b91c1c]',
    },
    {
      label: 'Movements today',
      value: metrics.movementsToday,
      description: 'Recorded stock transactions',
      icon: ArrowLeftRight,
      filter: 'transactions',
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <button
            key={card.filter}
            type="button"
            aria-pressed={selected === card.filter}
            onClick={() => {
              if (card.filter === 'transactions') {
                onViewTransactions()
              } else {
                onSelect(card.filter)
              }
            }}
            className={cn(
              'rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50',
              selected === card.filter &&
                'border-primary ring-1 ring-primary/20',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                {card.label}
              </p>

              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg',
                  card.color,
                )}
              >
                <Icon className="size-5" />
              </div>
            </div>

            <p className="mt-3 text-3xl font-bold tabular-nums">
              {card.value}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {card.description}
            </p>
          </button>
        )
      })}
    </div>
  )
}