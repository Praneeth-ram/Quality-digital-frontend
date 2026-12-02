import {
  ClipboardList,
  Layers3,
  CalendarClock,
  PackageCheck,
  AlertCircle,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { JobCounts } from '../utils/jobFilters'
import type { JobQuickFilter } from '../types/jobFilters'

interface JobOverviewCardsProps {
  counts: JobCounts
  selected: JobQuickFilter
  onSelect: (filter: JobQuickFilter) => void
}

export default function JobOverviewCards({
  counts,
  selected,
  onSelect,
}: JobOverviewCardsProps) {
  const cards = [
    {
      id: 'all',
      label: 'Total jobs',
      value: counts.all,
      icon: ClipboardList,
      color: 'bg-muted text-foreground',
    },
    {
      id: 'active',
      label: 'Active jobs',
      value: counts.active,
      icon: Layers3,
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      id: 'due_today',
      label: 'Due today',
      value: counts.due_today,
      icon: CalendarClock,
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
    {
      id: 'ready',
      label: 'Ready to deliver',
      value: counts.ready,
      icon: PackageCheck,
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      value: counts.overdue,
      icon: AlertCircle,
      color: 'bg-[#feecec] text-[#b91c1c]',
    },
  ] as const

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          aria-pressed={selected === card.id}
          onClick={() => onSelect(card.id)}
          className={cn(
            'rounded-xl border bg-card p-4 text-left shadow-sm transition-all',
            'hover:border-primary/50 hover:shadow-md',
            'focus-visible:outline-2 focus-visible:outline-ring',
            selected === card.id &&
              'border-primary ring-1 ring-primary/20',
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground sm:text-sm">
              {card.label}
            </span>

            <div
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                card.color,
              )}
            >
              <card.icon className="size-4" />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
            {card.value}
          </p>
        </button>
      ))}
    </section>
  )
}