import { Navigate } from 'react-router-dom'

import { useDashboard } from '../hooks/useDashboard'

import DashboardHeader from '../components/DashboardHeader'
import DashboardOverview from '../components/DashboardOverview'
import FinancialSummary from '../components/FinancialSummary'
import RevenueChart from '../components/RevenueChart'
import AttentionQueue from '../components/AttentionQueue'
import ProductionSummary from '../components/ProductionSummary'
import RecentJobs from '../components/RecentJobs'

export default function OwnerDashboard() {
  const {
    user,
    now,

    greeting,
    monthLabel,

    metrics,

    financialSummary,

    revenueTrend,
    revenuePeriod,
    setRevenuePeriod,

    productionOverview,
    productionSummary,
  } = useDashboard()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (
    !user.isActive ||
    user.role !== 'super_admin'
  ) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <main className="min-w-0 space-y-6 pb-4">
      <DashboardHeader
        name={user.name}
        greeting={greeting}
        now={now}
      />

      <DashboardOverview metrics={metrics} />

      {financialSummary && (
        <FinancialSummary
          summary={financialSummary}
          monthLabel={monthLabel}
        />
      )}

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <RevenueChart
          data={revenueTrend}
          period={revenuePeriod}
          onPeriodChange={setRevenuePeriod}
        />

        <AttentionQueue metrics={metrics} />
      </div>

      <ProductionSummary
        overview={productionOverview}
        summary={productionSummary}
      />

      <RecentJobs
        jobs={metrics.recentJobs}
        now={now}
      />

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <p className="text-xs text-muted-foreground">
          Quality Digital Signs · PrintFlow
        </p>

        <p className="text-xs text-muted-foreground">
          From order to delivery.
        </p>
      </footer>
    </main>
  )
}
