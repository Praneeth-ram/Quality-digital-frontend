import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { jobService } from '@/services/mock/jobservice'

import { useAuthStore } from '@/stores/authStore'
import { useMachineStore } from '@/stores/machineStore'

import type {
  Job,
  JobStatus,
  CreateJobInput,
} from '@/types/jobtypes'

type NewJobInput = Omit<CreateJobInput, 'createdBy'>

interface JobState {
  jobs: Job[]

  createJob: (input: NewJobInput) => Job

  assignMachine: (
    jobId: string,
    machineId: string,
    operatorId: string | null,
  ) => Job

  updateJobStatus: (
    jobId: string,
    nextStatus: JobStatus,
    notes?: string,
  ) => Job

  resetJobs: () => void
}

function getAuthenticatedUser() {
  const { user, isAuthenticated } =
    useAuthStore.getState()

  if (
    !isAuthenticated ||
    !user ||
    !user.isActive
  ) {
    throw new Error(
      'You must be signed in to perform this operation.',
    )
  }

  return user
}

function requireJob(
  jobs: readonly Job[],
  jobId: string,
): Job {
  const job = jobs.find(
    (item) => item.id === jobId,
  )

  if (!job) {
    throw new Error('Job not found.')
  }

  return job
}

export const useJobStore = create<JobState>()(
  persist(
    (set, get) => ({
      jobs: jobService.getInitialJobs(),

      createJob: (input) => {
        const user = getAuthenticatedUser()

        const machines =
          useMachineStore.getState().machines

        const newJob = jobService.createJob(
          get().jobs,
          {
            ...input,
            createdBy: user.id,
          },
          machines,
        )

        set((state) => ({
          jobs: [
            newJob,
            ...state.jobs,
          ],
        }))

        return structuredClone(newJob)
      },

      assignMachine: (
        jobId,
        machineId,
        operatorId,
      ) => {
        const user = getAuthenticatedUser()

        const job = requireJob(
          get().jobs,
          jobId,
        )

        const machines =
          useMachineStore.getState().machines

        const updatedJob =
          jobService.assignMachine(
            job,
            machineId,
            operatorId,
            user.id,
            machines,
          )

        set((state) => ({
          jobs: state.jobs.map((item) =>
            item.id === jobId
              ? updatedJob
              : item,
          ),
        }))

        return structuredClone(updatedJob)
      },

      updateJobStatus: (
        jobId,
        nextStatus,
        notes,
      ) => {
        const user = getAuthenticatedUser()

        const jobs = get().jobs

        const job = requireJob(
          jobs,
          jobId,
        )

        const machines =
          useMachineStore.getState().machines

        const updatedJob =
          jobService.updateStatus(
            jobs,
            job,
            nextStatus,
            user.id,
            machines,
            notes,
          )

        set((state) => ({
          jobs: state.jobs.map((item) =>
            item.id === jobId
              ? updatedJob
              : item,
          ),
        }))

        return structuredClone(updatedJob)
      },

      resetJobs: () => {
        const user = getAuthenticatedUser()

        if (user.role !== 'super_admin') {
          throw new Error(
            'Only the shop owner can reset demo jobs.',
          )
        }

        set({
          jobs: jobService.getInitialJobs(),
        })
      },
    }),

    {
      name: 'quality-digital-jobs',

      version: 1,

      partialize: (state) => ({
        jobs: state.jobs,
      }),
    },
  ),
)