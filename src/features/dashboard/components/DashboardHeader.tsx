import {
  CalendarDays,
  ArrowUpRight,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

interface DashboardHeaderProps {
  name: string
  greeting: string
  now: Date
}

export default function DashboardHeader({
  name,
  greeting,
  now,
}: DashboardHeaderProps) {
  const dateLabel = new Intl.DateTimeFormat(
    'en-IN',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    },
  ).format(now)

  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[#267d68]" />

          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Production workspace
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {greeting}, {name}.
        </h1>

        <p className="text-sm text-muted-foreground">
          Here's what's happening at your print shop.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2.5">
          <CalendarDays className="size-4 text-muted-foreground" />

          <span className="text-xs font-medium sm:text-sm">
            {dateLabel}
          </span>
        </div>

        <Button asChild variant="outline">
          <Link to="/production">
            Production floor

            <ArrowUpRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>
    </div>
  )
}