import { Printer } from 'lucide-react'

import { Button } from '@/components/ui/button'

import EmptyState from '@/components/shared/EmptyState'

import type {
  MachineOverview,
} from '@/services/mock/productionservice'

import ProductionMachineCard from './ProductionMachineCard'

interface ProductionMachineGridProps {
  overview: readonly MachineOverview[]
  now: Date
  canManage: boolean
  onViewJob: (jobId: string) => void
  onViewMachine: (overview: MachineOverview) => void
  onReset: () => void
}

export default function ProductionMachineGrid({
  overview,
  now,
  canManage,
  onViewJob,
  onViewMachine,
  onReset,
}: ProductionMachineGridProps) {
  if (overview.length === 0) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState
          icon={Printer}
          title="No matching machines"
          description="Change the selected filters to view production equipment."
          action={
            <Button
              variant="outline"
              onClick={onReset}
            >
              Clear filters
            </Button>
          }
        />
      </section>
    )
  }

  return (
    <section className="grid min-w-0 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-4">
      {overview.map((item) => (
        <ProductionMachineCard
          key={item.machine.id}
          overview={item}
          now={now}
          canManage={canManage}
          onViewJob={onViewJob}
          onViewMachine={onViewMachine}
        />
      ))}
    </section>
  )
}
