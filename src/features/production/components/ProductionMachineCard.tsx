import {
  Printer,
  UserRound,
  ListOrdered,
  CircleCheck,
  Activity,
  Wrench,
  PowerOff,
  ChevronDown,
} from 'lucide-react'

import { useState } from 'react'

import MachineIllustration from '@/components/shared/MachineIllustration'

import { catalogueService } from '@/services/mock/catalogueservice'

import type {
  MachineOverview,
} from '@/services/mock/productionservice'

import {
  MACHINE_TYPE_LABELS,
} from '../config/production'

import MachineStatusBadge from './MachineStatusBadge'
import MachineAvailabilityDialog from './MachineAvailabilityDialog'
import ProductionJobCard from './ProductionJobCard'

import { sortProductionJobs } from '../utils/productionFilters'

interface ProductionMachineCardProps {
  overview: MachineOverview
  now: Date
  canManage: boolean
  onViewJob: (jobId: string) => void
}

export default function ProductionMachineCard({
  overview,
  now,
  canManage,
  onViewJob,
}: ProductionMachineCardProps) {
  const {
    machine,
    status,
    currentJob,
    queuedJobs,
    completedJobs,
  } = overview

  const [expanded, setExpanded] = useState(false)

  const operator = machine.assignedOperatorId
    ? catalogueService.getUserById(
        machine.assignedOperatorId,
      )
    : null

  const sortedQueue = sortProductionJobs(queuedJobs)

  const visibleQueue = expanded
    ? sortedQueue
    : sortedQueue.slice(0, 2)

  const isUnavailable =
    status === 'maintenance' || status === 'offline'

  const isBusy =
    status === 'processing' || status === 'finishing'

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      <header className="flex items-start justify-between gap-3 border-b p-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium text-muted-foreground">
            {machine.machineNumber}
          </p>

          <h2 className="mt-1 text-base font-semibold">
            {machine.name}
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {MACHINE_TYPE_LABELS[machine.type]}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <MachineStatusBadge status={status} />

          {canManage && (
            <MachineAvailabilityDialog
              machine={machine}
            />
          )}
        </div>
      </header>

      <div className="relative flex h-44 items-center justify-center overflow-hidden border-b bg-[#f7f7f2] p-4">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(#cbd5cb 0.8px, transparent 0.8px)',
            backgroundSize: '16px 16px',
          }}
        />

        <div className="relative w-full max-w-[260px]">
          <MachineIllustration
            type={machine.type}
            status={status}
          />
        </div>

        <span className="absolute bottom-3 left-3 rounded-md border bg-card px-2 py-1 text-[10px] font-medium text-muted-foreground">
          {machine.maxPrintWidthFt
            ? `${machine.maxPrintWidthFt} ft print width`
            : 'Production equipment'}
        </span>
      </div>

      <div className="grid grid-cols-2 divide-x border-b">
        <div className="flex items-center gap-2 p-3">
          <ListOrdered className="size-4 text-muted-foreground" />

          <div>
            <p className="text-lg font-bold tabular-nums">
              {queuedJobs.length}
            </p>

            <p className="text-[11px] text-muted-foreground">
              Waiting jobs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3">
          <CircleCheck className="size-4 text-[#267d68]" />

          <div>
            <p className="text-lg font-bold tabular-nums">
              {completedJobs}
            </p>

            <p className="text-[11px] text-muted-foreground">
              Completed jobs
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 border-b p-4">
        <div className="flex size-9 items-center justify-center rounded-full bg-muted">
          <UserRound className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">
            Default operator
          </p>

          <p className="mt-1 truncate text-xs font-medium">
            {operator?.name ?? 'Not assigned'}
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-5 p-4">
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Activity className="size-4 text-primary" />

            <h3 className="text-xs font-semibold">
              Current production
            </h3>
          </div>

          {currentJob ? (
            <div className="rounded-lg border-l-2 border-l-primary bg-accent/20 p-2">
              <ProductionJobCard
                job={currentJob}
                now={now}
                onView={onViewJob}
              />
            </div>
          ) : (
            <div className="flex min-h-28 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 p-4 text-center">
              {status === 'maintenance' ? (
                <Wrench className="size-6 text-[#b45309]" />
              ) : status === 'offline' ? (
                <PowerOff className="size-6 text-muted-foreground" />
              ) : (
                <Printer className="size-6 text-muted-foreground" />
              )}

              <p className="mt-3 text-xs font-medium">
                {isUnavailable
                  ? 'Machine unavailable'
                  : isBusy
                    ? 'Machine currently occupied'
                    : 'No active production'}
              </p>

              <p className="mt-1 text-[11px] text-muted-foreground">
                {isUnavailable
                  ? 'Production is temporarily paused.'
                  : isBusy
                    ? 'Current job details are restricted.'
                    : 'Ready for the next assigned job.'}
              </p>
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ListOrdered className="size-4 text-muted-foreground" />

              <h3 className="text-xs font-semibold">
                Waiting queue
              </h3>
            </div>

            <span className="text-[11px] text-muted-foreground">
              {queuedJobs.length} jobs
            </span>
          </div>

          {visibleQueue.length > 0 ? (
            <div className="space-y-2">
              {visibleQueue.map((job, index) => (
                <div
                  key={job.id}
                  className="flex items-start gap-2"
                >
                  <span className="mt-3 flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[10px] text-muted-foreground">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <ProductionJobCard
                      job={job}
                      now={now}
                      compact
                      onView={onViewJob}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
              No jobs waiting in this queue.
            </p>
          )}

          {sortedQueue.length > 2 && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs font-medium hover:bg-muted"
            >
              {expanded
                ? 'Show fewer jobs'
                : `Show all ${sortedQueue.length} jobs`}

              <ChevronDown
                className={`size-3.5 transition-transform ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </section>
      </div>
    </article>
  )
}