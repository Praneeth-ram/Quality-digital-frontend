import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useFinanceStore } from '@/stores/financeStore'

import { useProduction } from '@/hooks/useProduction'

import { financeService } from '@/services/mock/financeservice'

import {
  calculateDashboardMetrics,
  getDashboardGreeting,
  getCurrentMonthLabel,
} from '../utils/dashboardMetrics'

export type RevenuePeriod = 7 | 14 | 30

export function useDashboard() {
  const user = useAuthStore(
    (state) => state.user,
  )

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const inventory = useInventoryStore(
    (state) => state.items,
  )

  const invoices = useFinanceStore(
    (state) => state.invoices,
  )

  const payments = useFinanceStore(
    (state) => state.payments,
  )

  const allocations = useFinanceStore(
    (state) => state.allocations,
  )

  const production = useProduction()

  const [now, setNow] = useState(
    () => new Date(),
  )

  const [revenuePeriod, setRevenuePeriod] =
    useState<RevenuePeriod>(7)

  const canViewFinance = Boolean(
    isAuthenticated &&
    user?.isActive &&
    user.role === 'super_admin',
  )

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => {
      window.clearInterval(interval)
    }
  }, [])

  const metrics = useMemo(
    () =>
      calculateDashboardMetrics(
        jobs,
        now,
        inventory,
      ),
    [jobs, now, inventory],
  )

  const financialSummary = useMemo(() => {
    if (!user || !canViewFinance) {
      return null
    }

    return financeService.getFinancialSummary(
      user,
      invoices,
      payments,
      allocations,
      now,
    )
  }, [
    user,
    canViewFinance,
    invoices,
    payments,
    allocations,
    now,
  ])

  const revenueTrend = useMemo(() => {
    if (!user || !canViewFinance) {
      return []
    }

    return financeService.getRevenueTrend(
      user,
      invoices,
      revenuePeriod,
      now,
    )
  }, [
    user,
    canViewFinance,
    invoices,
    revenuePeriod,
    now,
  ])

  return {
    user,
    now,

    greeting: getDashboardGreeting(now),
    monthLabel: getCurrentMonthLabel(now),

    metrics,

    financialSummary,

    revenueTrend,
    revenuePeriod,
    setRevenuePeriod,

    productionOverview: production.overview,
    productionSummary: production.summary,
  }
}
