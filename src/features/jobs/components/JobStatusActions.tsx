import { useState } from 'react'

import {
  ArrowRight,
  CircleCheck,
} from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

import {
  JOB_STATUS_LABELS,
  JOB_STATUS_TRANSITIONS,
} from '@/config/business'

import { useJobStore } from '@/stores/jobStore'

import type { User } from '@/types/authtypes'
import type { Job, JobStatus } from '@/types/jobtypes'

interface JobStatusActionsProps {
  job: Job
  user: User
}

const actionLabels: Partial<Record<JobStatus, string>> = {
  accepted: 'Accept job',
  processing: 'Start production',
  finishing: 'Start finishing',
  completed: 'Mark completed',
  delivered: 'Confirm delivery',
}

export default function JobStatusActions({
  job,
  user,
}: JobStatusActionsProps) {
  const updateJobStatus = useJobStore(
    (state) => state.updateJobStatus,
  )

  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const [pendingStatus, setPendingStatus] =
    useState<JobStatus | null>(null)

  const transitions = JOB_STATUS_TRANSITIONS[job.status]
    .filter((status) => status !== 'assigned')
    .filter(
      (status) =>
        !(
          job.status === 'processing' &&
          status === 'completed' &&
          job.finishingOptions.length > 0
        ),
    )
    .filter((status) => {
      if (user.role === 'super_admin') {
        return true
      }

      if (user.role === 'admin') {
        return (
          status === 'completed' ||
          status === 'delivered'
        )
      }

      return (
        user.role === 'operator' &&
        job.operatorId === user.id &&
        status !== 'delivered'
      )
    })

  function confirmStatus() {
    if (!pendingStatus) return

    try {
      updateJobStatus(
        job.id,
        pendingStatus,
        notes.trim() || undefined,
      )

      toast.success(
        `${job.jobNumber} marked as ${JOB_STATUS_LABELS[pendingStatus].toLowerCase()}.`,
      )

      setNotes('')
      setError(null)
      setPendingStatus(null)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to update job status.',
      )
    }
  }

  if (job.status === 'delivered') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#c4e1d4] bg-[#e4f2ec] p-4">
        <CircleCheck className="size-5 text-[#267d68]" />

        <div>
          <p className="text-sm font-semibold text-[#267d68]">
            Job delivered
          </p>

          <p className="mt-1 text-xs text-[#267d68]">
            The production workflow is complete.
          </p>
        </div>
      </div>
    )
  }

  if (transitions.length === 0) {
    return null
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <h3 className="text-sm font-semibold">
        Update job status
      </h3>

      {!pendingStatus ? (
        <div className="flex flex-wrap gap-2">
          {transitions.map((status) => (
            <Button
              key={status}
              onClick={() => {
                setPendingStatus(status)
                setError(null)
              }}
            >
              {actionLabels[status] ??
                JOB_STATUS_LABELS[status]}

              <ArrowRight className="size-4" />
            </Button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg bg-muted/60 p-3">
            <p className="text-xs text-muted-foreground">
              Confirm status transition
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
              {JOB_STATUS_LABELS[job.status]}

              <ArrowRight className="size-3.5 text-muted-foreground" />

              {JOB_STATUS_LABELS[pendingStatus]}
            </div>
          </div>

          <label
            htmlFor="status-notes"
            className="text-xs font-medium"
          >
            Activity notes (optional)
          </label>

          <Textarea
            id="status-notes"
            value={notes}
            maxLength={500}
            placeholder="Add a note about this status update..."
            onChange={(event) =>
              setNotes(event.target.value)
            }
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-xs text-[#b91c1c]"
            >
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <Button onClick={confirmStatus}>
              Confirm update
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setPendingStatus(null)
                setNotes('')
                setError(null)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}