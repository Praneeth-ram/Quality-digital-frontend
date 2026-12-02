import { MACHINE_ACTIVE_STATUSES } from '@/config/business'

import type { Job } from '@/types/jobtypes'
import type { User } from '@/types/authtypes'

import type {
  Machine,
  MachineAvailability,
} from '@/types/machinetypes'

export const machineAvailabilityService = {
  updateAvailability(
    machine: Machine,
    availability: MachineAvailability,
    jobs: readonly Job[],
    user: User,
  ): Machine {
    if (!user.isActive || user.role !== 'super_admin') {
      throw new Error(
        'Only the shop owner can change machine availability.',
      )
    }

    if (!machine.isActive) {
      throw new Error('This machine is inactive.')
    }

    if (
      !['available', 'maintenance', 'offline'].includes(
        availability,
      )
    ) {
      throw new Error('Invalid machine availability.')
    }

    const hasActiveProduction = jobs.some(
      (job) =>
        job.machineId === machine.id &&
        MACHINE_ACTIVE_STATUSES.includes(job.status),
    )

    if (
      availability !== 'available' &&
      hasActiveProduction
    ) {
      throw new Error(
        'Complete the current production job before changing machine availability.',
      )
    }

    return {
      ...machine,
      availability,
    }
  },
}