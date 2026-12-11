import { Link } from 'react-router-dom'

import {
  AlertCircle,
  Clock3,
  ClipboardList,
  Package,
  CircleCheck,
} from 'lucide-react'

import type {
  DashboardMetrics,
} from '../utils/dashboardMetrics'

interface AttentionQueueProps {
  metrics: DashboardMetrics
}

export default function AttentionQueue({
  metrics,
}: AttentionQueueProps) {
  const items = [
    {
      label: 'Overdue jobs',
      description: 'Delivery deadline passed',
      count: metrics.overdueJobs,
      icon: Clock3,
      style: 'bg-[#feecec] text-[#b91c1c]',
      countStyle: 'text-[#b91c1c]',
      details: metrics.attention.overdueJobs
        .slice(0, 2)
        .map((job) => job.jobNumber)
        .join(', '),
    },
    {
      label: 'Unassigned jobs',
      description: 'Waiting for machine allocation',
      count: metrics.unassignedJobs,
      icon: ClipboardList,
      style: 'bg-[#fff3db] text-[#b45309]',
      countStyle: 'text-[#b45309]',
      details: metrics.attention.unassignedJobs
        .slice(0, 2)
        .map((job) => job.jobNumber)
        .join(', '),
    },
    {
      label: 'Low-stock materials',
      description: 'Stock at or below reorder threshold',
      count: metrics.lowStockItems,
      icon: Package,
      style: 'bg-[#fff3db] text-[#b45309]',
      countStyle: 'text-[#b45309]',
      details: metrics.attention.lowStockItems
        .slice(0, 2)
        .map((item) => item.name)
        .join(', '),
      path: '/inventory',
    },
  ]

  const totalAlerts = items.reduce(
    (total, item) => total + item.count,
    0,
  )

  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-5 text-[#b45309]" />

          <h2 className="font-semibold">
            Business alerts
          </h2>
        </div>

        <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
          {totalAlerts} alerts
        </span>
      </div>

      <p className="mt-1 text-xs text-muted-foreground">
        Items requiring your attention
      </p>

      <div className="mt-5 divide-y">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-start gap-3 py-5 first:pt-2"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${item.style}`}
            >
              <item.icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {item.path ? (
                  <Link
                    to={item.path}
                    className="transition-colors hover:text-primary hover:underline"
                  >
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.description}
              </p>

              {item.details && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.details}
                </p>
              )}
            </div>

            <span
              className={`text-xl font-bold tabular-nums ${
                item.count > 0
                  ? item.countStyle
                  : 'text-[#267d68]'
              }`}
            >
              {item.count}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center gap-2 rounded-lg bg-muted/70 p-3">
        {totalAlerts === 0 ? (
          <CircleCheck className="size-4 shrink-0 text-[#267d68]" />
        ) : (
          <AlertCircle className="size-4 shrink-0 text-muted-foreground" />
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">
          {totalAlerts === 0
            ? "You're all caught up. No business alerts require attention."
            : 'Review production deadlines and material availability regularly.'}
        </p>
      </div>
    </section>
  )
}

// Requires the /inventory route in AppRoutes.tsx.
// Reactive stock metrics depend on the updated useDashboard.ts.
// Existing dashboard layout and alert behavior are preserved.
// Compilation and runtime verification pending.
