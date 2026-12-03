import { useState } from 'react'

import {
  Truck,
  PackageCheck,
  UserRound,
  CalendarDays,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'

import { useJobStore } from '@/stores/jobStore'
import { useAuthStore } from '@/stores/authStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import { formatDate } from '@/lib/formatters'

import type { Job } from '@/types/jobtypes'

interface DeliveryConfirmationDialogProps {
  job: Job
  onClose: () => void
}

export default function DeliveryConfirmationDialog({
  job,
  onClose,
}: DeliveryConfirmationDialogProps) {
  const [notes, setNotes] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const updateJobStatus = useJobStore(
    (state) => state.updateJobStatus,
  )

  const user = useAuthStore((state) => state.user)

  const customer =
    catalogueService.getCustomerById(job.customerId)

  const canDeliver =
    user?.isActive === true &&
    (
      user.role === 'super_admin' ||
      user.role === 'admin'
    ) &&
    job.status === 'completed'

  function handleConfirm() {
    if (
      !confirmed ||
      !canDeliver ||
      isSubmitting
    ) {
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      updateJobStatus(
        job.id,
        'delivered',
        notes.trim() || undefined,
      )

      toast.success('Delivery confirmed', {
        description: `${job.jobNumber} has been marked as delivered.`,
      })

      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to confirm delivery.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-[#e4f2ec] text-[#267d68]">
            <Truck className="size-6" />
          </div>

          <DialogTitle>
            Confirm delivery
          </DialogTitle>

          <DialogDescription>
            Mark this completed job as delivered to the customer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
            <div className="flex items-start gap-3">
              <PackageCheck className="mt-0.5 size-4 text-primary" />

              <div>
                <p className="font-mono text-xs font-semibold text-primary">
                  {job.jobNumber}
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {job.title}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserRound className="mt-0.5 size-4 text-muted-foreground" />

              <div>
                <p className="text-xs text-muted-foreground">
                  Customer
                </p>

                <p className="mt-1 text-sm font-medium">
                  {customer?.name ?? 'Unknown customer'}
                </p>

                {customer?.address && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {customer.address}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />

              <div>
                <p className="text-xs text-muted-foreground">
                  Delivery deadline
                </p>

                <p className="mt-1 text-sm font-medium">
                  {formatDate(job.dueDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="delivery-notes">
              Delivery notes (optional)
            </Label>

            <Textarea
              id="delivery-notes"
              value={notes}
              maxLength={1000}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              placeholder="Enter any relevant delivery information..."
              rows={3}
            />

            <p className="text-right text-[11px] text-muted-foreground">
              {notes.length}/1000
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-foreground/20 bg-muted/20 p-3">
            <Checkbox
              id="delivery-confirmed"
              className="mt-0.5 size-5 border-2 border-foreground/45 bg-background shadow-sm data-checked:border-primary data-checked:bg-primary"
              checked={confirmed}
              onCheckedChange={(value) =>
                setConfirmed(value === true)
              }
            />

            <Label
              htmlFor="delivery-confirmed"
              className="cursor-pointer text-sm leading-relaxed"
            >
              I confirm that this job has been delivered to the customer.
            </Label>
          </div>

          <p className="text-xs text-muted-foreground">
            The delivery date, time and responsible user will be recorded automatically.
          </p>

          {!canDeliver && (
            <p role="alert" className="text-sm text-destructive">
              This job is no longer eligible for delivery confirmation.
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-[#feecec] p-3 text-sm text-[#b91c1c]"
            >
              {error}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            disabled={
              !confirmed ||
              !canDeliver ||
              isSubmitting
            }
            onClick={handleConfirm}
          >
            <PackageCheck className="size-4" />

            {isSubmitting
              ? 'Confirming...'
              : 'Confirm delivery'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
