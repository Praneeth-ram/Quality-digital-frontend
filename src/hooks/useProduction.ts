import { useMemo } from 'react'

import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'

import { productionService } from '@/services/mock/productionservice'

export function useProduction() {
  const jobs = useJobStore(
    (state) => state.jobs,
  )

  const machines = useMachineStore(
    (state) => state.machines,
  )

  const overview = useMemo(
    () =>
      productionService.getProductionOverview(
        machines,
        jobs,
      ),
    [machines, jobs],
  )

  const summary = useMemo(
    () =>
      productionService.getProductionSummary(
        machines,
        jobs,
      ),
    [machines, jobs],
  )

  return {
    machines,
    overview,
    summary,
  }
}