import { Building2, UserRound } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { CustomerType } from '@/types/customertypes'

export default function CustomerTypeBadge({
  type,
}: {
  type: CustomerType
}) {
  const regular = type === 'regular'

  const Icon = regular ? Building2 : UserRound

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium',
        regular
          ? 'bg-[#e4f2ec] text-[#267d68]'
          : 'bg-muted text-muted-foreground',
      )}
    >
      <Icon className="size-3" />

      {regular ? 'Regular' : 'One-time'}
    </span>
  )
}