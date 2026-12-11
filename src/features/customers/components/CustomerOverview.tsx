import {
  UsersRound,
  Building2,
  UserRound,
  CalendarRange,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { CustomerFilter } from '../hooks/useCustomers'

interface CustomerOverviewProps {
  metrics: {
    total: number
    regular: number
    oneTime: number
    periodic: number
  }

  selected: CustomerFilter
  onSelect: (filter: CustomerFilter) => void
}

export default function CustomerOverview({
  metrics,
  selected,
  onSelect,
}: CustomerOverviewProps) {
  const cards = [
    {
      label: 'Total customers',
      value: metrics.total,
      description: 'Active customer records',
      icon: UsersRound,
      filter: 'all',
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      label: 'Regular customers',
      value: metrics.regular,
      description: 'Recurring business',
      icon: Building2,
      filter: 'regular',
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      label: 'One-time customers',
      value: metrics.oneTime,
      description: 'Individual customers',
      icon: UserRound,
      filter: 'one_time',
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
    {
      label: 'Periodic billing',
      value: metrics.periodic,
      description: 'Consolidated billing accounts',
      icon: CalendarRange,
      filter: 'periodic',
      color: 'bg-[#fff3db] text-[#b45309]',
    },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <button
            key={card.filter}
            type="button"
            aria-pressed={selected === card.filter}
            onClick={() => onSelect(card.filter)}
            className={cn(
              'min-h-[128px] rounded-xl border bg-card p-5 text-left transition-colors hover:border-primary/50',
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
                  'flex size-12 shrink-0 items-center justify-center rounded-xl',
                  card.color,
                )}
              >
                <Icon className="size-6" />
              </div>
            </div>

            <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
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
