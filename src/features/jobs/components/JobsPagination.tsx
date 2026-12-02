import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

interface JobsPaginationProps {
  page: number
  pageSize: number
  totalPages: number
  totalJobs: number

  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export default function JobsPagination({
  page,
  pageSize,
  totalPages,
  totalJobs,
  onPageChange,
  onPageSizeChange,
}: JobsPaginationProps) {
  const firstRecord =
    totalJobs === 0 ? 0 : (page - 1) * pageSize + 1

  const lastRecord = Math.min(
    page * pageSize,
    totalJobs,
  )

  return (
    <div className="flex flex-col justify-between gap-4 border-t px-4 py-4 sm:flex-row sm:items-center">
      <p className="text-xs text-muted-foreground">
        Showing{' '}

        <span className="font-medium text-foreground">
          {firstRecord}–{lastRecord}
        </span>

        {' '}of{' '}

        <span className="font-medium text-foreground">
          {totalJobs}
        </span>

        {' '}jobs
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="jobs-page-size"
            className="text-xs text-muted-foreground"
          >
            Rows per page
          </label>

          <select
            id="jobs-page-size"
            value={pageSize}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            className="h-8 rounded-md border bg-card px-2 text-xs"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        <span className="text-xs font-medium tabular-nums">
          Page {page} of {totalPages}
        </span>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="First page"
            disabled={page === 1}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft className="size-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Last page"
            disabled={page >= totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            <ChevronsRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}