import type {
  MachineOperationalStatus,
} from '@/types/machinetypes'

import type {
  JobPriority,
  JobStatus,
} from '@/types/jobtypes'

export interface ProductionFilters {
  search: string

  machineId: string

  operatorId: string

  machineStatus: MachineOperationalStatus | 'all'

  jobStatus: JobStatus | 'all'

  priority: JobPriority | 'all'
}

export const DEFAULT_PRODUCTION_FILTERS: ProductionFilters = {
  search: '',
  machineId: 'all',
  operatorId: 'all',
  machineStatus: 'all',
  jobStatus: 'all',
  priority: 'all',
}

export type ProductionView =
  | 'machines'
  | 'queue'
  | 'unassigned'