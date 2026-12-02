import {
  ArrowUpRight,
  Printer,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import MachineCard from '@/components/shared/MachineCard'
import EmptyState from '@/components/shared/EmptyState'

import { productionService } from '@/services/mock/productionservice'

import type {
  MachineOverview,
} from '@/services/mock/productionservice'

type ProductionMetrics = ReturnType<
  typeof productionService.getProductionSummary
>

interface ProductionSummaryProps {
  overview: MachineOverview[]
  summary: ProductionMetrics
}

export default function ProductionSummary({
  overview,
  summary,
}: ProductionSummaryProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Printer className="size-5 text-primary" />

            <h2 className="text-lg font-semibold tracking-tight">
              Production floor
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {summary.busyMachines} of{' '}
            {summary.totalMachines} machines in production
            {' · '}
            {summary.queuedJobs} queued jobs
          </p>
        </div>

        <Link
          to="/production"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#b74a20] hover:underline"
        >
          View production

          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {overview.length === 0 ? (
        <div className="rounded-xl border bg-card">
          <EmptyState
            icon={Printer}
            title="No machines available"
            description="Machine records will appear here once configured."
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overview.map((item) => (
            <MachineCard
              key={item.machine.id}
              overview={item}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Machine activity is based on recorded job statuses.
      </p>
    </section>
  )
}