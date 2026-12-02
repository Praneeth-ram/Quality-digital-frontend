import {
  ClipboardList,
  CircleCheck,
  Tags,
  Receipt,
  IndianRupee,
} from 'lucide-react'

import { formatCurrency } from '@/lib/formatters'

import type { PricingFilter } from '../types/pricingtypes'

interface PricingOverviewProps {
  metrics: {
    totalJobs: number
    pricedJobs: number
    unpricedJobs: number
    invoicedJobs: number
    unbilledValue: number
  }

  filter: PricingFilter
  onFilterChange: (filter: PricingFilter) => void
}

export default function PricingOverview({
  metrics,
  filter,
  onFilterChange,
}: PricingOverviewProps) {
  const cards = [
    {
      label: 'Total jobs',
      value: metrics.totalJobs,
      icon: ClipboardList,
      filter: 'all' as const,
      color: 'bg-muted text-foreground',
    },
    {
      label: 'Priced jobs',
      value: metrics.pricedJobs,
      icon: CircleCheck,
      filter: 'priced' as const,
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
    {
      label: 'Awaiting pricing',
      value: metrics.unpricedJobs,
      icon: Tags,
      filter: 'unpriced' as const,
      color: 'bg-[#fff3db] text-[#b45309]',
    },
    {
      label: 'Invoiced jobs',
      value: metrics.invoicedJobs,
      icon: Receipt,
      filter: 'invoiced' as const,
      color: 'bg-[#e8efff] text-[#2563eb]',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
      {cards.map((card) => (
        <button
          key={card.label}
          type="button"
          onClick={() => onFilterChange(card.filter)}
          aria-pressed={filter === card.filter}
          className={`rounded-xl border bg-card p-4 text-left shadow-sm transition-all hover:border-primary ${
            filter === card.filter
              ? 'border-primary ring-1 ring-primary/20'
              : ''
          }`}
        >
          <div
            className={`flex size-10 items-center justify-center rounded-lg ${card.color}`}
          >
            <card.icon className="size-5" />
          </div>

          <p className="mt-4 text-xs font-medium text-muted-foreground">
            {card.label}
          </p>

          <p className="mt-1 text-2xl font-bold tabular-nums">
            {card.value}
          </p>
        </button>
      ))}

      <div className="col-span-2 rounded-xl bg-[#18211f] p-4 text-white shadow-sm xl:col-span-1">
        <div className="flex size-10 items-center justify-center rounded-lg bg-white/10">
          <IndianRupee className="size-5 text-[#f5a482]" />
        </div>

        <p className="mt-4 text-xs font-medium text-white/60">
          Unbilled job value
        </p>

        <p className="mt-1 text-xl font-bold tabular-nums">
          {formatCurrency(metrics.unbilledValue)}
        </p>

        <p className="mt-1 text-[11px] text-white/50">
          Before GST
        </p>
      </div>
    </div>
  )
}