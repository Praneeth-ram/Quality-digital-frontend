import {
  Layers3,
  ClipboardList,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import MachineIllustration from './MachineIllustration'

import type {
  MachineOverview,
} from '@/services/mock/productionservice'

import type {
  MachineOperationalStatus,
} from '@/types/machinetypes'

interface MachineCardProps {
  overview: MachineOverview
}

const statusConfig: Record<
  MachineOperationalStatus,
  {
    label: string
    style: string
  }
> = {
  idle: {
    label: 'Idle',
    style: 'bg-[#eef0eb] text-[#59645f]',
  },

  processing: {
    label: 'Processing',
    style: 'bg-[#e4f2ec] text-[#267d68]',
  },

  finishing: {
    label: 'Finishing',
    style: 'bg-[#fff3db] text-[#b45309]',
  },

  maintenance: {
    label: 'Maintenance',
    style: 'bg-[#fff3db] text-[#b45309]',
  },

  offline: {
    label: 'Offline',
    style: 'bg-[#feecec] text-[#b91c1c]',
  },
}

export default function MachineCard({
  overview,
}: MachineCardProps) {
  const {
    machine,
    status,
    currentJob,
    queuedJobs,
  } = overview

  const config = statusConfig[status]

  return (
    <article className="min-w-0 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">
          {machine.machineNumber}
        </span>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium',
            config.style,
          )}
        >
          <span className="size-1.5 rounded-full bg-current" />

          {config.label}
        </span>
      </div>

      <div className="mt-4 h-28 rounded-lg bg-[#f7f7f2]">
        <MachineIllustration
          type={machine.type}
          status={status}
        />
      </div>

      <h3 className="mt-4 truncate text-sm font-semibold">
        {machine.name}
      </h3>

      <p className="mt-1 text-xs text-muted-foreground">
        {machine.maxPrintWidthFt
          ? `${machine.maxPrintWidthFt} ft print width`
          : 'Finishing equipment'}
      </p>

      <div className="mt-4 space-y-3 border-t pt-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="size-4 shrink-0 text-muted-foreground" />

          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground">
              Current job
            </p>

            <p className="truncate text-xs font-medium">
              {currentJob?.jobNumber ??
                'No active job'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Layers3 className="size-4 shrink-0 text-muted-foreground" />

          <span className="text-xs text-muted-foreground">
            Waiting queue
          </span>

          <span className="ml-auto text-sm font-semibold tabular-nums">
            {queuedJobs.length}
          </span>
        </div>
      </div>
    </article>
  )
}