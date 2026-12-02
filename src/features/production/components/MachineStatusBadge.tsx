import { cn } from '@/lib/utils'

import type {
  MachineOperationalStatus,
} from '@/types/machinetypes'

import {
  MACHINE_STATUS_LABELS,
  MACHINE_STATUS_STYLES,
  MACHINE_STATUS_DOTS,
} from '../config/production'

interface MachineStatusBadgeProps {
  status: MachineOperationalStatus
}

export default function MachineStatusBadge({
  status,
}: MachineStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        MACHINE_STATUS_STYLES[status],
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          MACHINE_STATUS_DOTS[status],
        )}
      />

      {MACHINE_STATUS_LABELS[status]}
    </span>
  )
}