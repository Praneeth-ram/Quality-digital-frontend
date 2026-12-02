import {
  Printer,
  CircleCheck,
  Activity,
  Layers3,
  Wrench,
  PowerOff,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type {
  MachineOperationalStatus,
} from '@/types/machinetypes'

import type {
  ProductionMetrics,
} from '../hooks/useProductionFloor'

interface ProductionMetricsCardsProps {
  metrics: ProductionMetrics

  selected: MachineOperationalStatus | 'all'

  onSelect: (
    status: MachineOperationalStatus | 'all',
  ) => void
}

export default function ProductionMetricsCards({
  metrics,
  selected,
  onSelect,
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
      id: 'idle',
      label: 'Idle',
      value: metrics.idleMachines,
      icon: CircleCheck,
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      id: 'processing',
      label: 'Printing',
      value: metrics.printingMachines,
      icon: Activity,
      color: 'bg-[#fce9df] text-[#b74a20]',
    },
    {
      id: 'finishing',
      label: 'Finishing',
      value: metrics.finishingMachines,
      icon: Layers3,
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      value: metrics.maintenanceMachines,
      icon: Wrench,
      color: 'bg-[#fff3db] text-[#b45309]',
    },
    {
      id: 'offline',
      label: 'Offline',
      value: metrics.offlineMachines,
      icon: PowerOff,
      color: 'bg-muted text-muted-foreground',
    },
  ] as const

  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          aria-pressed={selected === card.id}
          onClick={() => onSelect(card.id)}
          className={cn(
            'rounded-xl border bg-card p-4 text-left shadow-sm transition-all',
            'hover:border-primary/50 hover:shadow-md',
            selected === card.id &&
              'border-primary ring-1 ring-primary/20',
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

          <p className="mt-3 text-3xl font-bold tabular-nums">
            {card.value}
          </p>

          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {card.label}
          </p>
        </button>
      ))}
    </section>
  )
}