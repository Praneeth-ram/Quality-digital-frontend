import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { productionService } from '@/services/mock/productionservice'

import { machineAvailabilityService } from '@/services/mock/machineAvailabilityService'

import { useAuthStore } from '@/stores/authStore'

import type { Job } from '@/types/jobtypes'

import type {
  Machine,
  MachineAvailability,
} from '@/types/machinetypes'

interface MachineState {
  machines: Machine[]

  updateAvailability: (
    machineId: string,
    availability: MachineAvailability,
    jobs: readonly Job[],
  ) => Machine

  resetMachines: () => void
}

export const useMachineStore = create<MachineState>()(
  persist(
    (set, get) => ({
      machines: productionService.getInitialMachines(),

      updateAvailability: (
        machineId,
        availability,
        jobs,
      ) => {
        const { user, isAuthenticated } =
          useAuthStore.getState()

        if (!user || !isAuthenticated || !user.isActive) {
          throw new Error('Authentication required.')
        }

        const machine = get().machines.find(
          (item) => item.id === machineId,
        )

        if (!machine) {
          throw new Error('Machine not found.')
        }

        const updatedMachine =
          machineAvailabilityService.updateAvailability(
            machine,
            availability,
            jobs,
            user,
          )

        set((state) => ({
          machines: state.machines.map((item) =>
            item.id === machineId
              ? updatedMachine
              : item,
          ),
        }))

        return structuredClone(updatedMachine)
      },

      resetMachines: () => {
        const { user, isAuthenticated } =
          useAuthStore.getState()

        if (
          !isAuthenticated ||
          !user?.isActive ||
          user.role !== 'super_admin'
        ) {
          throw new Error(
            'Only the shop owner can reset machines.',
          )
        }

        set({
          machines:
            productionService.getInitialMachines(),
        })
      },
    }),

    {
      name: 'quality-digital-machines',

      version: 1,

      partialize: (state) => ({
        machines: state.machines,
      }),
    },
  ),
)