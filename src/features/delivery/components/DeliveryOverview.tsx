import {
  PackageCheck,
  CalendarClock,
  ClockAlert,
  Truck,
  CheckCheck,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { DeliveryFilter } from '../types/deliverytypes'
import type { getDeliveryMetrics } from '../utils/deliveryMetrics'

interface DeliveryOverviewProps {
  metrics: ReturnType<typeof getDeliveryMetrics>
  selected: DeliveryFilter
  onSelect: (filter: DeliveryFilter) => void
}

export default function DeliveryOverview({
  metrics,
  selected,
  onSelect,
}: DeliveryOverviewProps) {
  const cards = [
    {
      label: 'Ready for delivery',
      value: metrics.ready,
      description: 'Production completed',
      icon: PackageCheck,
      filter: 'ready',
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      label: 'Due today',
      value: metrics.dueToday,
      description: 'Ready and due today',
      icon: CalendarClock,
      filter: 'due_today',
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
    {
      label: 'Overdue',
      value: metrics.overdue,
      description: 'Past delivery deadline',
      icon: ClockAlert,
      filter: 'overdue',
      color: 'bg-[#feecec] text-[#b91c1c]',
    },
    {
      label: 'Delivered today',
      value: metrics.deliveredToday,
      description: 'Delivered successfully',
      icon: Truck,
      filter: 'delivered_today',
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      label: 'Total delivered',
      value: metrics.delivered,
      description: 'All delivered orders',
      icon: CheckCheck,
      filter: 'delivered',
      color: 'bg-[#e4f2ec] text-[#267d68]',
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
            onClick={() => onSelect(card.filter)}
            className={cn(
              'rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50',
              selected === card.filter &&
                'border-primary ring-1 ring-primary/20',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {card.label}
              </span>

              <div
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-lg',
                  card.color,
                )}
              >
                <Icon className="size-4" />
              </div>
            </div>

            <p className="mt-3 text-3xl font-bold tracking-tight">
              {card.value}
            </p>

            <p className="mt-1 text-[11px] text-muted-foreground">
              {card.description}
            </p>
          </button>
        )
      })}
    </div>
  )
}