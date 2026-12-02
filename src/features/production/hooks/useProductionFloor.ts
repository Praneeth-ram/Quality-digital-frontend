import { useEffect, useMemo, useState } from 'react'

import { useAuthStore } from '@/stores/authStore'
import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'

import { catalogueService } from '@/services/mock/catalogueservice'
import { productionService } from '@/services/mock/productionservice'
import { jobService } from '@/services/mock/jobservice'

import {
  ACTIVE_JOB_STATUSES,
  MACHINE_QUEUE_STATUSES,
} from '@/config/business'

import {
  DEFAULT_PRODUCTION_FILTERS,
  type ProductionFilters,
  type ProductionView,
} from '../types/productionFilters'

import {
  filterMachineOverview,
  matchesProductionJob,
  sortProductionJobs,
} from '../utils/productionFilters'

export function useProductionFloor() {
  const user = useAuthStore((state) => state.user)

  const jobs = useJobStore((state) => state.jobs)

  const machines = useMachineStore(
    (state) => state.machines,
  )

  const [now, setNow] = useState(() => new Date())

  const [view, setView] =
    useState<ProductionView>('machines')

  const [filters, setFilters] =
    useState<ProductionFilters>({
      ...DEFAULT_PRODUCTION_FILTERS,
    })

  const [selectedJobId, setSelectedJobId] =
    useState<string | null>(null)

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(new Date()),
      60_000,
    )

    return () => window.clearInterval(timer)
  }, [])

  const operators = useMemo(
    () => catalogueService.getOperators(),
    [],
  )

  const visibleJobs = useMemo(() => {
    if (!user || !user.isActive) {
      return []
    }

    if (user.role === 'operator') {
      return jobs.filter(
        (job) => job.operatorId === user.id,
      )
    }

    if (
      user.role === 'super_admin' ||
      user.role === 'admin'
    ) {
      return jobs
    }

    return []
  }, [jobs, user])

  const visibleMachines = useMemo(() => {
    const activeMachines = machines.filter(
      (machine) => machine.isActive,
    )

    if (!user?.isActive) {
      return []
    }

    if (user.role !== 'operator') {
      return activeMachines
    }

    return activeMachines.filter(
      (machine) =>
        machine.assignedOperatorId === user.id ||
        visibleJobs.some(
          (job) => job.machineId === machine.id,
        ),
    )
  }, [machines, user, visibleJobs])

  const overview = useMemo(() => {
    return productionService
      .getProductionOverview(visibleMachines, jobs)
      .map((item) => {
        if (user?.role !== 'operator') {
          return item
        }

        return {
          ...item,

          currentJob:
            item.currentJob?.operatorId === user.id
              ? item.currentJob
              : null,

          queuedJobs: item.queuedJobs.filter(
            (job) => job.operatorId === user.id,
          ),

          completedJobs: visibleJobs.filter(
            (job) =>
              job.machineId === item.machine.id &&
              (
                job.status === 'completed' ||
                job.status === 'delivered'
              ),
          ).length,
        }
      })
  }, [visibleMachines, jobs, user, visibleJobs])

  const activeJobs = useMemo(
    () =>
      visibleJobs.filter((job) =>
        ACTIVE_JOB_STATUSES.includes(job.status),
      ),
    [visibleJobs],
  )

  const queuedJobs = useMemo(
    () =>
      sortProductionJobs(
        visibleJobs.filter((job) =>
          MACHINE_QUEUE_STATUSES.includes(job.status),
        ),
      ),
    [visibleJobs],
  )

  const unassignedJobs = useMemo(
    () =>
      sortProductionJobs(
        jobService.getUnassignedJobs(visibleJobs),
      ),
    [visibleJobs],
  )

  const overdueJobs = useMemo(
    () => jobService.getOverdueJobs(activeJobs, now),
    [activeJobs, now],
  )

  const filteredOverview = useMemo(
    () => filterMachineOverview(overview, filters),
    [overview, filters],
  )

  const filteredQueue = useMemo(
    () =>
      queuedJobs.filter((job) =>
        matchesProductionJob(job, filters, overview),
      ),
    [queuedJobs, filters, overview],
  )

  const filteredUnassigned = useMemo(
    () =>
      unassignedJobs.filter((job) =>
        matchesProductionJob(job, filters, overview),
      ),
    [unassignedJobs, filters, overview],
  )

  const metrics = {
    totalMachines: overview.length,

    idleMachines: overview.filter(
      (item) => item.status === 'idle',
    ).length,

    printingMachines: overview.filter(
      (item) => item.status === 'processing',
    ).length,

    finishingMachines: overview.filter(
      (item) => item.status === 'finishing',
    ).length,

    maintenanceMachines: overview.filter(
      (item) => item.status === 'maintenance',
    ).length,

    offlineMachines: overview.filter(
      (item) => item.status === 'offline',
    ).length,

    queuedJobs: queuedJobs.length,

    unassignedJobs: unassignedJobs.length,

    overdueJobs: overdueJobs.length,

    urgentJobs: activeJobs.filter(
      (job) => job.priority === 'urgent',
    ).length,
  }

  function updateFilter<K extends keyof ProductionFilters>(
    key: K,
    value: ProductionFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  function resetFilters() {
    setFilters({
      ...DEFAULT_PRODUCTION_FILTERS,
    })
  }

  function changeView(nextView: ProductionView) {
    setView(nextView)
    resetFilters()
  }

  const selectedJob =
    visibleJobs.find(
      (job) => job.id === selectedJobId,
    ) ?? null

  const canAssign =
    user?.role === 'super_admin' ||
    user?.role === 'admin'

  return {
    user,
    now,
    view,
    changeView,

    machines: visibleMachines,
    operators,

    overview,
    filteredOverview,

    queuedJobs,
    filteredQueue,

    unassignedJobs,
    filteredUnassigned,

    overdueJobs,
    metrics,

    filters,
    updateFilter,
    resetFilters,

    selectedJob,
    setSelectedJobId,

    canAssign,

    canManageMachines:
      user?.role === 'super_admin',
  }
}

export type ProductionMetrics = ReturnType<
  typeof useProductionFloor
>['metrics']