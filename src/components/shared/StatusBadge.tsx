import { cn } from '@/lib/utils'
import { JOB_STATUS_LABELS } from '@/config/business'
import type { JobStatus } from '@/types/jobtypes'

interface StatusBadgeProps {
  status: JobStatus
  className?: string
}

const statusStyles: Record<JobStatus, string> = {
  entered: 'bg-[#eef0eb] text-[#59645f]',
  assigned: 'bg-[#e8efff] text-[#2563eb]',
  accepted: 'bg-[#e8efff] text-[#1d4ed8]',
  processing: 'bg-[#fce9df] text-[#b74a20]',
  finishing: 'bg-[#fff3db] text-[#b45309]',
  completed: 'bg-[#e4f2ec] text-[#267d68]',
  delivered: 'bg-[#d9eee5] text-[#17624f]',
}

export default function StatusBadge({
  status,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium',
        statusStyles[status],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current"
      />

      {JOB_STATUS_LABELS[status]}
    </span>
  )
}