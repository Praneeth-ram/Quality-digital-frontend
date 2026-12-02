import { useMemo, useState } from 'react'

import {
  ArrowLeftRight,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import EmptyState from '@/components/shared/EmptyState'

import JobFilterSelect from '@/features/jobs/components/JobFilterSelect'

import { useJobStore } from '@/stores/jobStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDateTime } from '@/lib/formatters'
import { getBusinessDateKey } from '@/lib/businessDates'
import { cn } from '@/lib/utils'

import {
  STOCK_TRANSACTION_LABELS,
  INVENTORY_UNIT_LABELS,
} from '../config/inventory'

import {
  formatStockQuantity,
} from '../utils/inventoryMetrics'

import type {
  InventoryItem,
  StockTransaction,
  StockTransactionType,
} from '@/types/inventorytypes'

interface StockTransactionHistoryProps {
  items: readonly InventoryItem[]
  transactions: readonly StockTransaction[]
  compact?: boolean
}

export default function StockTransactionHistory({
  items,
  transactions,
  compact = false,
}: StockTransactionHistoryProps) {
  const jobs = useJobStore((state) => state.jobs)

  const [search, setSearch] = useState('')

  const [type, setType] =
    useState<StockTransactionType | 'all'>('all')

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)

  const pageSize = 10

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return transactions
      .filter((transaction) => {
        const item = items.find(
          (entry) =>
            entry.id === transaction.inventoryItemId,
        )

        const job = jobs.find(
          (entry) => entry.id === transaction.jobId,
        )

        const actor = catalogueService.getUserById(
          transaction.performedBy,
        )

        const text = [
          item?.name,
          item?.sku,
          job?.jobNumber,
          actor?.name,
          transaction.reference,
          transaction.notes,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        const date = getBusinessDateKey(
          transaction.createdAt,
        )

        return (
          text.includes(query) &&
          (type === 'all' || transaction.type === type) &&
          (!dateFrom || date >= dateFrom) &&
          (!dateTo || date <= dateTo)
        )
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      )
  }, [
    transactions,
    items,
    jobs,
    search,
    type,
    dateFrom,
    dateTo,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize),
  )

  const currentPage = Math.min(page, totalPages)

  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="space-y-3 border-b p-4">
        <div>
          <h2 className="font-semibold">
            Stock transaction history
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {filtered.length} recorded movements
          </p>
        </div>

        <div
          className={cn(
            'grid gap-3',
            compact
              ? 'sm:grid-cols-2'
              : 'lg:grid-cols-4',
          )}
        >
          <div className="relative self-end">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={search}
              aria-label="Search transactions"
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search movements..."
              className="pl-9"
            />
          </div>

          <JobFilterSelect
            label="Movement type"
            value={type}
            onChange={(value) => {
              setType(
                value as StockTransactionType | 'all',
              )
              setPage(1)
            }}
            options={[
              {
                value: 'all',
                label: 'All movements',
              },
              ...Object.entries(
                STOCK_TRANSACTION_LABELS,
              ).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">
              From date
            </label>

            <Input
              type="date"
              aria-label="Transaction start date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => {
                setDateFrom(event.target.value)
                setPage(1)
              }}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">
              To date
            </label>

            <Input
              type="date"
              aria-label="Transaction end date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => {
                setDateTo(event.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={ArrowLeftRight}
            title="No stock transactions"
            description="Recorded stock movements will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>Date and time</TableHead>

                {!compact && (
                  <TableHead>Material</TableHead>
                )}

                <TableHead>Movement</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Before</TableHead>
                <TableHead>After</TableHead>
                <TableHead>Linked job</TableHead>
                <TableHead>Recorded by</TableHead>
                <TableHead>Reference / Notes</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {visible.map((transaction) => {
                const item = items.find(
                  (entry) =>
                    entry.id === transaction.inventoryItemId,
                )

                const job = jobs.find(
                  (entry) => entry.id === transaction.jobId,
                )

                const actor =
                  catalogueService.getUserById(
                    transaction.performedBy,
                  )

                const difference =
                  transaction.newStock -
                  transaction.previousStock

                return (
                  <TableRow key={transaction.id}>
                    <TableCell className="text-xs">
                      {formatDateTime(transaction.createdAt)}
                    </TableCell>

                    {!compact && (
                      <TableCell className="min-w-[160px]">
                        <p className="text-sm font-medium">
                          {item?.name ?? 'Unknown material'}
                        </p>

                        <p className="font-mono text-[11px] text-muted-foreground">
                          {item?.sku}
                        </p>
                      </TableCell>
                    )}

                    <TableCell className="text-xs">
                      {STOCK_TRANSACTION_LABELS[transaction.type]}
                    </TableCell>

                    <TableCell
                      className={cn(
                        'font-semibold tabular-nums',
                        difference > 0
                          ? 'text-[#267d68]'
                          : 'text-[#b91c1c]',
                      )}
                    >
                      {difference > 0 ? '+' : ''}

                      {formatStockQuantity(difference)}

                      {item && (
                        <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                          {INVENTORY_UNIT_LABELS[item.unit]}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {formatStockQuantity(
                        transaction.previousStock,
                      )}
                    </TableCell>

                    <TableCell>
                      {formatStockQuantity(
                        transaction.newStock,
                      )}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-primary">
                      {job?.jobNumber ?? '—'}
                    </TableCell>

                    <TableCell className="text-xs">
                      {actor?.name ?? 'Unknown user'}
                    </TableCell>

                    <TableCell className="max-w-[220px] whitespace-normal text-xs text-muted-foreground">
                      {transaction.reference && (
                        <p>{transaction.reference}</p>
                      )}

                      <p>{transaction.notes ?? '—'}</p>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t p-3">
        <p className="text-xs text-muted-foreground">
          Page {currentPage} of {totalPages}
        </p>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous page"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            aria-label="Next page"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}