import {
  useMemo,
  useState,
} from 'react'

import {
  History,
  ArrowRight,
  Search,
  ChevronDown,
} from 'lucide-react'

import { Input } from '@/components/ui/input'

import EmptyState from '@/components/shared/EmptyState'

import { catalogueService } from '@/services/mock/catalogueservice'

import { useJobStore } from '@/stores/jobStore'

import {
  formatCurrency,
  formatDateTime,
} from '@/lib/formatters'

import type {
  PricingAuditEntry,
} from '../types/pricingtypes'

interface PricingAuditHistoryProps {
  history: PricingAuditEntry[]
}

function getAmount(
  value: PricingAuditEntry['previousValue'],
): number | null {
  if (!value) return null

  if ('finalAmount' in value) {
    return value.finalAmount
  }

  return value.rate
}

export default function PricingAuditHistory({
  history,
}: PricingAuditHistoryProps) {
  const jobs = useJobStore((state) => state.jobs)

  const [search, setSearch] = useState('')

  const entries = useMemo(() => {
    const query = search.trim().toLowerCase()

    return history
      .map((entry) => {
        const job = jobs.find(
          (item) => item.id === entry.entityId,
        )

        const entityName =
          entry.entityType === 'job'
            ? job
              ? `${job.jobNumber} · ${job.title}`
              : entry.entityId
            : entry.entityType === 'product'
              ? catalogueService.getProductById(
                  entry.entityId,
                )?.name ?? entry.entityId
              : catalogueService
                  .getFinishingOptions()
                  .find(
                    (option) =>
                      option.id === entry.entityId,
                  )?.name ?? entry.entityId

        const actor =
          catalogueService.getUserById(
            entry.performedBy,
          )?.name ?? entry.performedBy

        return {
          ...entry,
          entityName,
          actor,
        }
      })
      .filter((entry) =>
        [
          entry.entityName,
          entry.actor,
          entry.entityType,
          entry.action,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
      .sort(
        (a, b) =>
          new Date(b.performedAt).getTime() -
          new Date(a.performedAt).getTime(),
      )
  }, [history, jobs, search])

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">
          Pricing audit history
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Review price changes, previous values,
          responsible users and timestamps.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          aria-label="Search pricing history"
          placeholder="Search pricing activity..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          className="pl-9"
        />
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border bg-card p-8">
          <EmptyState
            icon={History}
            title="No pricing activity"
            description="New pricing changes will appear here."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const previous = getAmount(
              entry.previousValue,
            )

            const current = getAmount(
              entry.newValue,
            )

            return (
              <details
                key={entry.id}
                className="group rounded-xl border bg-card shadow-sm"
              >
                <summary className="flex cursor-pointer list-none flex-wrap items-start gap-4 p-5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <History className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">
                        {entry.entityName}
                      </p>

                      <span className="rounded-md bg-muted px-2 py-1 text-[10px] font-medium capitalize">
                        {entry.entityType}
                      </span>

                      <span className="rounded-md bg-[#e4f2ec] px-2 py-1 text-[10px] font-medium capitalize text-[#267d68]">
                        {entry.action}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {entry.actor} ·{' '}
                      {formatDateTime(entry.performedAt)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-muted-foreground">
                        {previous === null
                          ? 'Not configured'
                          : formatCurrency(previous)}
                      </span>

                      <ArrowRight className="size-3.5 text-muted-foreground" />

                      <span className="font-semibold text-[#267d68]">
                        {current === null
                          ? '—'
                          : formatCurrency(current)}
                      </span>
                    </div>
                  </div>

                  <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>

                <div className="grid gap-4 border-t p-5 md:grid-cols-2">
                  <div className="min-w-0">
                    <p className="mb-2 text-xs font-semibold">
                      Previous record
                    </p>

                    <pre className="max-h-80 overflow-auto rounded-lg bg-muted/50 p-3 text-xs">
                      {JSON.stringify(
                        entry.previousValue,
                        null,
                        2,
                      )}
                    </pre>
                  </div>

                  <div className="min-w-0">
                    <p className="mb-2 text-xs font-semibold">
                      Updated record
                    </p>

                    <pre className="max-h-80 overflow-auto rounded-lg bg-muted/50 p-3 text-xs">
                      {JSON.stringify(
                        entry.newValue,
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </section>
  )
}