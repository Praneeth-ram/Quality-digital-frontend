import {
  Layers3,
  CalendarClock,
  PackageCheck,
  CircleCheck,
} from 'lucide-react'

import StatCard from '@/components/shared/StatCard'

import type {
  DashboardMetrics,
} from '../utils/dashboardMetrics'

interface DashboardOverviewProps {
  metrics: DashboardMetrics
}

export default function DashboardOverview({
  metrics,
}: DashboardOverviewProps) {
  return (
    <section
      aria-label="Operational overview"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        label="Active jobs"
        value={metrics.activeJobs}
        description="In the production pipeline"
        icon={Layers3}
        variant="orange"
      />

      <StatCard
        label="Due today"
        value={metrics.dueToday}
        description={
          metrics.overdueJobs > 0
            ? `${metrics.overdueJobs} overdue jobs require attention`
            : 'No overdue jobs'
        }
        icon={CalendarClock}
        variant="amber"
      />

      <StatCard
        label="Ready to deliver"
        value={metrics.readyForDelivery}
        description="Awaiting customer handover"
        icon={PackageCheck}
        variant="green"
      />

      <StatCard
        label="Completed today"
        value={metrics.completedToday}
        description="Production finished today"
        icon={CircleCheck}
        variant="blue"
      />
    </section>
  )
}