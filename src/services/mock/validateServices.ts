import { jobService } from './jobservice'
import { productionService } from './productionservice'
import { catalogueService } from './catalogueservice'
import { financeService } from './financeservice'

import { mockUsers } from '@/data/usersmock'

export function validateServices() {
  const jobs = jobService.getInitialJobs()

  const machines =
    productionService.getInitialMachines()

  const owner = mockUsers.find(
    (user) =>
      user.role === 'super_admin' &&
      user.isActive,
  )

  if (!owner) {
    throw new Error('Mock owner not found.')
  }

  const financialData =
    financeService.getInitialFinancialData(owner)

  const production =
    productionService.getProductionSummary(
      machines,
      jobs,
    )

  const finance =
    financeService.getFinancialSummary(
      owner,
      financialData.invoices,
      financialData.payments,
      financialData.allocations,
    )

  console.group('PrintFlow Service Validation')

  console.table({
    totalJobs: jobs.length,

    activeJobs:
      jobService.getActiveJobs(jobs).length,

    overdueJobs:
      jobService.getOverdueJobs(jobs).length,

    dueToday:
      jobService.getDueTodayJobs(jobs).length,

    readyForDelivery:
      jobService.getReadyForDeliveryJobs(jobs)
        .length,

    completedToday:
      jobService.getCompletedTodayJobs(jobs)
        .length,

    unassignedJobs:
      jobService.getUnassignedJobs(jobs).length,

    lowStockItems:
      catalogueService.getLowStockItems().length,
  })

  console.table(production)
  console.table(finance)

  console.log(
    'Area calculation:',
    jobService.calculateArea(
      {
        width: 10,
        height: 5,
        unit: 'ft',
      },
      2,
    ),
  )

  console.groupEnd()
}