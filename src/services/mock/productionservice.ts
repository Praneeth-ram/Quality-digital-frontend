import { mockMachines } from '@/data/machinesmock'

import {
  MACHINE_ACTIVE_STATUSES,
  MACHINE_QUEUE_STATUSES,
} from '@/config/business'

import type {
  Machine,
  MachineOperationalStatus,
} from '@/types/machinetypes'

import type { Job } from '@/types/jobtypes'

export interface MachineOverview {
  machine: Machine

  status: MachineOperationalStatus

  currentJob: Job | null

  queuedJobs: Job[]

  completedJobs: number
}

function getMachineOverview(
  machine: Machine,
  jobs: readonly Job[],
): MachineOverview {
  const assignedJobs = jobs.filter(
    (job) => job.machineId === machine.id,
  )

  const currentJob =
    assignedJobs.find((job) =>
      MACHINE_ACTIVE_STATUSES.includes(
        job.status,
      ),
    ) ?? null

  const queuedJobs = assignedJobs
    .filter((job) =>
      MACHINE_QUEUE_STATUSES.includes(
        job.status,
      ),
    )
    .sort((first, second) => {
      if (first.priority !== second.priority) {
        return first.priority === 'urgent'
          ? -1
          : 1
      }

      return (
        new Date(first.dueDate).getTime() -
        new Date(second.dueDate).getTime()
      )
    })

  let status: MachineOperationalStatus = 'idle'

  if (
    !machine.isActive ||
    machine.availability === 'offline'
  ) {
    status = 'offline'
  } else if (
    machine.availability === 'maintenance'
  ) {
    status = 'maintenance'
  } else if (currentJob?.status === 'processing') {
    status = 'processing'
  } else if (currentJob?.status === 'finishing') {
    status = 'finishing'
  }

  return {
    machine,
    status,
    currentJob,
    queuedJobs,

    completedJobs: assignedJobs.filter(
      (job) =>
        job.status === 'completed' ||
        job.status === 'delivered',
    ).length,
  }
}

export const productionService = {
  getInitialMachines(): Machine[] {
    return structuredClone(mockMachines)
  },

  getAvailableMachines(
    machines: readonly Machine[],
  ) {
    return machines.filter(
      (machine) =>
        machine.isActive &&
        machine.availability === 'available',
    )
  },

  getMachineById(
    machines: readonly Machine[],
    id: string,
  ) {
    return machines.find(
      (machine) => machine.id === id,
    ) ?? null
  },

  getMachineOverview,

  getProductionOverview(
    machines: readonly Machine[],
    jobs: readonly Job[],
  ): MachineOverview[] {
    return machines.map((machine) =>
      getMachineOverview(machine, jobs),
    )
  },

  getProductionSummary(
    machines: readonly Machine[],
    jobs: readonly Job[],
  ) {
    const overview = machines.map((machine) =>
      getMachineOverview(machine, jobs),
    )

    return {
      totalMachines: overview.length,

      idleMachines: overview.filter(
        (item) => item.status === 'idle',
      ).length,

      busyMachines: overview.filter(
        (item) =>
          item.status === 'processing' ||
          item.status === 'finishing',
      ).length,

      maintenanceMachines: overview.filter(
        (item) => item.status === 'maintenance',
      ).length,

      offlineMachines: overview.filter(
        (item) => item.status === 'offline',
      ).length,

      queuedJobs: overview.reduce(
        (total, item) =>
          total + item.queuedJobs.length,
        0,
      ),
    }
  },
}