import { useState } from 'react'

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  LayoutGrid,
  ListOrdered,
  ClipboardList,
  X,
} from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import { cn } from '@/lib/utils'

import { JOB_STATUS_LABELS } from '@/config/business'

import type { User } from '@/types/authtypes'

import type {
  Machine,
  MachineOperationalStatus,
} from '@/types/machinetypes'

import type {
  JobPriority,
  JobStatus,
} from '@/types/jobtypes'

import {
  MACHINE_STATUS_LABELS,
} from '../config/production'

import type {
  ProductionFilters,
  ProductionView,
} from '../types/productionFilters'

interface ProductionToolbarProps {
  view: ProductionView

  filters: ProductionFilters

  machines: readonly Machine[]

  operators: readonly User[]

  counts: {
    machines: number
    queue: number
    unassigned: number
  }

  canAssign: boolean

  onViewChange: (view: ProductionView) => void

  onFilterChange: <K extends keyof ProductionFilters>(
    key: K,
    value: ProductionFilters[K],
  ) => void

  onReset: () => void
}

export default function ProductionToolbar({
  view,
  filters,
  machines,
  operators,
  counts,
  canAssign,
  onViewChange,
  onFilterChange,
  onReset,
}: ProductionToolbarProps) {
  const [expanded, setExpanded] = useState(false)

  const tabs = [
    {
      id: 'machines',
      label: 'Machine floor',
      icon: LayoutGrid,
      count: counts.machines,
    },
    {
      id: 'queue',
      label: 'Production queue',
      icon: ListOrdered,
      count: counts.queue,
    },
    {
      id: 'unassigned',
      label: 'Unassigned jobs',
      icon: ClipboardList,
      count: counts.unassigned,
    },
  ] as const

  const visibleTabs = tabs.filter(
    (tab) => tab.id !== 'unassigned' || canAssign,
  )

  const filterCount = [
    filters.machineId,
    filters.operatorId,
    filters.machineStatus,
    filters.jobStatus,
    filters.priority,
  ].filter((value) => value !== 'all').length

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="overflow-x-auto border-b px-4">
        <div className="flex min-w-max gap-5">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={view === tab.id}
              onClick={() => onViewChange(tab.id)}
              className={cn(
                'flex items-center gap-2 border-b-2 border-transparent py-4 text-sm font-medium whitespace-nowrap',
                'text-muted-foreground hover:text-foreground',
                view === tab.id &&
                  'border-primary text-foreground',
              )}
            >
              <tab.icon className="size-4" />

              {tab.label}

              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] tabular-nums">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 md:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            aria-label="Search production floor"
            placeholder="Search machines, jobs, customers or operators..."
            value={filters.search}
            onChange={(event) =>
              onFilterChange('search', event.target.value)
            }
            className="pr-9 pl-9"
          />

          {filters.search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onFilterChange('search', '')}
              className="absolute top-1/2 right-3 -translate-y-1/2"
            >
              <X className="size-4 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal className="size-4" />

            Filters

            {filterCount > 0 && (
              <span className="rounded bg-accent px-1.5 text-xs">
                {filterCount}
              </span>
            )}
          </Button>

          <Button variant="ghost" onClick={onReset}>
            <RotateCcw className="size-4" />
            Reset
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="grid gap-4 border-t bg-muted/30 p-4 sm:grid-cols-2 xl:grid-cols-5">
          {view !== 'unassigned' && (
            <>
              <JobFilterSelect
                label="Machine"
                value={filters.machineId}
                options={[
                  { value: 'all', label: 'All machines' },
                  ...machines.map((machine) => ({
                    value: machine.id,
                    label: machine.name,
                  })),
                ]}
                onChange={(value) =>
                  onFilterChange('machineId', value)
                }
              />

              <JobFilterSelect
                label="Operator"
                value={filters.operatorId}
                options={[
                  { value: 'all', label: 'All operators' },
                  ...operators.map((operator) => ({
                    value: operator.id,
                    label: operator.name,
                  })),
                ]}
                onChange={(value) =>
                  onFilterChange('operatorId', value)
                }
              />

              <JobFilterSelect
                label="Machine status"
                value={filters.machineStatus}
                options={[
                  { value: 'all', label: 'All statuses' },
                  ...Object.entries(
                    MACHINE_STATUS_LABELS,
                  ).map(([value, label]) => ({
                    value,
                    label,
                  })),
                ]}
                onChange={(value) =>
                  onFilterChange(
                    'machineStatus',
                    value as MachineOperationalStatus | 'all',
                  )
                }
              />

              <JobFilterSelect
                label="Job status"
                value={filters.jobStatus}
                options={[
                  { value: 'all', label: 'All statuses' },
                  ...(
                    view === 'queue'
                      ? ['assigned', 'accepted'] as const
                      : [
                          'assigned',
                          'accepted',
                          'processing',
                          'finishing',
                        ] as const
                  ).map((status) => ({
                    value: status,
                    label: JOB_STATUS_LABELS[status],
                  })),
                ]}
                onChange={(value) =>
                  onFilterChange(
                    'jobStatus',
                    value as JobStatus | 'all',
                  )
                }
              />
            </>
          )}

          <JobFilterSelect
            label="Priority"
            value={filters.priority}
            options={[
              { value: 'all', label: 'All priorities' },
              { value: 'normal', label: 'Normal' },
              { value: 'urgent', label: 'Urgent' },
            ]}
            onChange={(value) =>
              onFilterChange(
                'priority',
                value as JobPriority | 'all',
              )
            }
          />
        </div>
      )}
    </section>
  )
}