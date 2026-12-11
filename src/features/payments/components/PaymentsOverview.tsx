import {
  Wallet,
  ArrowDownLeft,
  CalendarDays,
  CircleDollarSign,
  ReceiptText,
} from 'lucide-react'

import { formatCurrency } from '@/lib/formatters'

import type {
  PaymentMetrics,
} from '../utils/paymentMetrics'

export default function PaymentsOverview({
  metrics,
}: {
  metrics: PaymentMetrics
}) {
  const cards = [
    {
      label: 'Total received',
      value: metrics.totalReceived,
      description: 'All recorded payments',
      icon: Wallet,
      color: 'text-[#267d68]',
      background: 'bg-[#e4f2ec]',
    },
    {
      label: 'Received today',
      value: metrics.receivedToday,
      description: 'Today’s payment receipts',
      icon: ArrowDownLeft,
      color: 'text-[#267d68]',
      background: 'bg-[#e4f2ec]',
    },
    {
      label: 'This month',
      value: metrics.receivedThisMonth,
      description: 'Current month receipts',
      icon: CalendarDays,
      color: 'text-[#2563eb]',
      background: 'bg-[#e8efff]',
    },
    {
      label: 'Outstanding dues',
      value: metrics.outstanding,
      description:
        `${metrics.outstandingInvoiceCount} unpaid or partially paid invoices`,
      icon: CircleDollarSign,
      color: 'text-[#b45309]',
      background: 'bg-[#fff3db]',
    },
    {
      label: 'Unallocated receipts',
      value: metrics.unallocated,
      description: 'Available customer payment credits',
      icon: ReceiptText,
      color: 'text-[#e96532]',
      background: 'bg-[#fff0e8]',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <section
            key={card.label}
            className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4"
          >
            <div className="min-w-0">
              <p className="text-xs font-normal text-muted-foreground">
                {card.label}
              </p>

              <p className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums">
                {formatCurrency(card.value)}
              </p>

              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {card.description}
              </p>
            </div>

            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${card.background} ${card.color}`}
            >
              <Icon className="size-4" />
            </div>
          </section>
        )
      })}
    </div>
  )
}