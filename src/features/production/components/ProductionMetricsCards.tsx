import { Printer, CircleCheck, ListOrdered, AlertTriangle } from 'lucide-react'

import { cn } from '@/lib/utils'

import type {
  ProductionMetrics,
} from '../hooks/useProductionFloor'

interface ProductionMetricsCardsProps {
  metrics: ProductionMetrics

}

export default function ProductionMetricsCards({
  metrics,
}: ProductionMetricsCardsProps) {
  const cards = [
    {
      id: 'all',
      label: 'Total machines',
      value: metrics.totalMachines,
      icon: Printer,
      color: 'bg-muted text-foreground',
    },
    {
      id: 'operational',
      label: 'Operational machines',
      value: metrics.idleMachines + metrics.printingMachines + metrics.finishingMachines,
      icon: CircleCheck,
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      id: 'queue',
      label: 'Queued jobs',
      value: metrics.queuedJobs,
      icon: ListOrdered,
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      id: 'overdue',
      label: 'Overdue jobs',
      value: metrics.overdueJobs,
      icon: AlertTriangle,
      color: 'bg-[#feecec] text-[#b91c1c]',
    },
  ] as const

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className={cn(
            'grid min-h-[88px] grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border bg-card p-3 text-left transition-all',
            'hover:border-primary/50 hover:shadow-md',
          )}
        >
          <div
            className={cn(
              'flex size-9 items-center justify-center rounded-lg',
              card.color,
            )}
          >
            <card.icon className="size-4" />
          </div>

          <p className="min-w-0 text-xs font-medium text-muted-foreground">
            {card.label}
          </p>

          <p className="text-2xl font-bold tabular-nums">
            {card.value}
          </p>
        </div>
      ))}
    </section>
  )
}
