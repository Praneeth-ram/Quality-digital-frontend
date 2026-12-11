import {
  Wallet,
  ReceiptText,
  IndianRupee,
  ArrowDownLeft,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { formatCurrency } from '@/lib/formatters'
import { financeService } from '@/services/mock/financeservice'

type FinancialData = ReturnType<
  typeof financeService.getFinancialSummary
>

interface FinancialSummaryProps {
  summary: FinancialData
  monthLabel: string
}

export default function FinancialSummary({
  summary,
  monthLabel,
}: FinancialSummaryProps) {
  const items = [
    {
      label: 'Invoiced revenue',
      value: summary.invoicedRevenue,
      description: 'Excluding GST · This month',
      icon: ReceiptText,
      color: 'text-white',
      iconColor: 'text-[#f59a76]',
    },
    {
      label: 'Payments received',
      value: summary.paymentsReceived,
      description: 'Cash inflow · This month',
      icon: ArrowDownLeft,
      color: 'text-[#8fd5b9]',
      iconColor: 'text-[#8fd5b9]',
    },
    {
      label: 'Outstanding dues',
      value: summary.outstanding,
      description: 'Across all issued invoices',
      icon: Wallet,
      color: 'text-[#f5bc7e]',
      iconColor: 'text-[#f5bc7e]',
    },
  ]

  return (
    <section className="relative isolate overflow-hidden rounded-xl bg-[#18211f] p-5 text-white shadow-sm sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 -z-10 size-80 rounded-full border-[40px] border-white/[0.025]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-32 -z-10 size-72 rounded-full border-[35px] border-white/[0.025]"
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <IndianRupee className="size-4 text-[#f59a76]" />

            <span className="text-xs font-semibold tracking-widest text-[#b6c1ba] uppercase">
              Business performance
            </span>
          </div>

          <h2 className="text-xl font-semibold">
            Financial overview
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2">
          <ShieldCheck className="size-4 text-[#8fd5b9]" />

          <span className="text-xs text-[#dce5df]">
            Owner only
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3 sm:divide-x sm:divide-white/10">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={
              index === 0
                ? 'space-y-2'
                : 'space-y-2 sm:pl-6'
            }
          >
            <div className="flex items-center gap-2">
              <item.icon
                className={`size-4 ${item.iconColor}`}
              />

              <p className="text-sm text-[#b6c1ba]">
                {item.label}
              </p>
            </div>

            <p
              className={`text-2xl font-bold tracking-tight tabular-nums lg:text-3xl ${item.color}`}
            >
              {formatCurrency(item.value)}
            </p>

            <p className="text-xs text-[#a9b8af]">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="text-xs text-[#b6c1ba]">
          Reporting period: {monthLabel}
        </p>

        <div className="flex items-center gap-4">
          <p className="text-xs text-[#b6c1ba]">
            {summary.invoicesIssued} invoices issued
          </p>

          <Link to="/reports" className="text-xs font-medium text-[#f59a76] hover:underline">
            View financial reports
          </Link>
        </div>
      </div>
    </section>
  )
}
