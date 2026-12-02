import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

interface DeliveryPaginationProps {
  page: number
  pageSize: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
}

export default function DeliveryPagination({
  page,
  pageSize,
  totalPages,
  totalItems,
  onPageChange,
}: DeliveryPaginationProps) {
  const start =
    totalItems === 0
      ? 0
      : (page - 1) * pageSize + 1

  const end = Math.min(
    page * pageSize,
    totalItems,
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
      <p className="text-xs text-muted-foreground">
        Showing {start}–{end} of {totalItems} jobs
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
        </Button>

        <span className="px-2 text-xs font-medium">
          Page {page} of {totalPages}
        </span>

        <Button
          variant="outline"
          size="icon"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}