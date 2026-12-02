import { Printer } from 'lucide-react'

import { cn } from '@/lib/utils'

interface BrandLogoProps {
  collapsed?: boolean
  className?: string
}

export default function BrandLogo({
  collapsed = false,
  className,
}: BrandLogoProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        collapsed && 'justify-center',
        className,
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Printer className="size-5" strokeWidth={2} />
      </div>

      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-bold tracking-tight">
            Quality Digital
          </p>

          <p className="mt-0.5 text-[10px] font-medium tracking-[0.2em] opacity-60">
            PRINTFLOW
          </p>
        </div>
      )}
    </div>
  )
}