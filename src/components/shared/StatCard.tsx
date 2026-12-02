import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  description: string
  icon: LucideIcon
  variant?: 'orange' | 'green' | 'blue' | 'amber'
}

const variants = {
  orange: 'bg-accent text-primary',
  green: 'bg-[#e4f2ec] text-[#267d68]',
  blue: 'bg-[#e8efff] text-[#2563eb]',
  amber: 'bg-[#fff3db] text-[#b45309]',
}

export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
  variant = 'orange',
}: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>

        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg',
            variants[variant],
          )}
        >
          <Icon className="size-5" />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
        {value}
      </p>

      <p className="mt-2 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  )
}