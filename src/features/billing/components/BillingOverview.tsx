import {
  Receipt,
  FileClock,
  CircleCheck,
  Wallet,
  ClipboardList,
} from 'lucide-react'

import { formatCurrency } from '@/lib/formatters'

import type { InvoiceFilter } from '../types/billingtypes'
import type { useBilling } from '../hooks/useBilling'

interface BillingOverviewProps {
  metrics: ReturnType<typeof useBilling>['metrics']

  filter: InvoiceFilter

  onFilterChange: (
    filter: InvoiceFilter,
  ) => void
}

export default function BillingOverview({
  metrics,
  filter,
  onFilterChange,
}: BillingOverviewProps) {
  const cards = [
    {
      label: 'Total invoices',
      value: metrics.totalInvoices,
      icon: Receipt,
      filter: 'all' as const,
      color: 'bg-primary/10 text-primary',
    },
    {
      label: 'Draft invoices',
      value: metrics.draftInvoices,
      icon: FileClock,
      filter: 'draft' as const,
      color: 'bg-[#fff3db] text-[#b45309]',
    },
    {
      label: 'Issued invoices',
      value: metrics.issuedInvoices,
      icon: CircleCheck,
      filter: 'issued' as const,
      color: 'bg-[#e4f2ec] text-[#267d68]',
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            aria-pressed={filter === card.filter}
            onClick={() =>
              onFilterChange(card.filter)
            }
            className={`rounded-xl border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary ${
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

            <p className="mt-4 text-xs text-muted-foreground">
              {card.label}
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {card.value}
            </p>
          </button>
        ))}

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#fff3db] text-[#b45309]">
            <Wallet className="size-5" />
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Outstanding dues
          </p>

          <p className="mt-1 text-xl font-bold tabular-nums">
            {formatCurrency(
              metrics.totalOutstanding,
            )}
          </p>
        </div>

        <div className="col-span-2 rounded-xl bg-[#18211f] p-4 text-white xl:col-span-1">
          <div className="flex size-10 items-center justify-center rounded-lg bg-white/10">
            <Receipt className="size-5 text-[#f5a482]" />
          </div>

          <p className="mt-4 text-xs text-white/60">
            Total invoiced
          </p>

          <p className="mt-1 text-xl font-bold tabular-nums">
            {formatCurrency(
              metrics.totalInvoiced,
            )}
          </p>

          <p className="mt-1 text-[11px] text-white/50">
            All issued invoices
          </p>
        </div>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ClipboardList className="size-5" />
          </div>

          <div>
            <p className="text-sm font-semibold">
              Ready for billing
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {metrics.unbilledJobs} completed,
              priced and unreserved jobs
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            Unbilled value before GST
          </p>

          <p className="mt-1 text-xl font-bold text-primary">
            {formatCurrency(
              metrics.unbilledValue,
            )}
          </p>
        </div>
      </section>
    </div>
  )
}