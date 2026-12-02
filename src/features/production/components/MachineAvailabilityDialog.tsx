import { useState } from 'react'

import {
  Settings2,
  CircleCheck,
  Wrench,
  PowerOff,
  AlertTriangle,
} from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import { cn } from '@/lib/utils'

import { useMachineStore } from '@/stores/machineStore'
import { useJobStore } from '@/stores/jobStore'

import type {
  Machine,
  MachineAvailability,
} from '@/types/machinetypes'

interface MachineAvailabilityDialogProps {
  machine: Machine
}

const options = [
  {
    value: 'available',
    label: 'Available',
    description: 'Ready to receive production jobs.',
    icon: CircleCheck,
    color: 'bg-[#e4f2ec] text-[#267d68]',
  },
  {
    value: 'maintenance',
    label: 'Maintenance',
    description: 'Temporarily unavailable for production.',
    icon: Wrench,
    color: 'bg-[#fff3db] text-[#b45309]',
  },
  {
    value: 'offline',
    label: 'Offline',
    description: 'Removed from active production.',
    icon: PowerOff,
    color: 'bg-muted text-muted-foreground',
  },
] as const

export default function MachineAvailabilityDialog({
  machine,
}: MachineAvailabilityDialogProps) {
  const updateAvailability = useMachineStore(
    (state) => state.updateAvailability,
  )

  const [open, setOpen] = useState(false)

  const [availability, setAvailability] =
    useState<MachineAvailability>(
      machine.availability,
    )

  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (nextOpen) {
      setAvailability(machine.availability)
      setError(null)
    }
  }

  function handleSave() {
    try {
      updateAvailability(
        machine.id,
        availability,
        useJobStore.getState().jobs,
      )

      toast.success(
        `${machine.name} availability updated.`,
      )

      setOpen(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to update machine availability.',
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Manage ${machine.name}`}
          className="size-8"
        >
          <Settings2 className="size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Machine availability
          </DialogTitle>

          <DialogDescription>
            Manually update the availability of {machine.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={
                availability === option.value
              }
              onClick={() => {
                setAvailability(option.value)
                setError(null)
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors',
                'hover:border-primary/50',
                availability === option.value &&
                  'border-primary bg-accent/30',
              )}
            >
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg',
                  option.color,
                )}
              >
                <option.icon className="size-5" />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold">
                  {option.label}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </div>

              <span
                className={cn(
                  'size-4 rounded-full border',
                  availability === option.value &&
                    'border-[5px] border-primary',
                )}
              />
            </button>
          ))}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-[#feecec] p-3 text-[#b91c1c]"
            >
              <AlertTriangle className="size-4 shrink-0" />

              <p className="text-xs leading-relaxed">
                {error}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>

          <Button
            disabled={
              availability === machine.availability
            }
            onClick={handleSave}
          >
            Save availability
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}