import { useState } from 'react'

import { Printer, UserRound } from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import { useJobStore } from '@/stores/jobStore'
import { useMachineStore } from '@/stores/machineStore'

import { catalogueService } from '@/services/mock/catalogueservice'

import type { Job } from '@/types/jobtypes'

import JobFilterSelect from './JobFilterSelect'

interface JobAssignmentFormProps {
  job: Job
}

export default function JobAssignmentForm({
  job,
}: JobAssignmentFormProps) {
  const machines = useMachineStore(
    (state) => state.machines,
  )

  const assignMachine = useJobStore(
    (state) => state.assignMachine,
  )

  const availableMachines = machines.filter(
    (machine) =>
      machine.isActive &&
      machine.availability === 'available',
  )

  const operators = catalogueService.getOperators()

  const [machineId, setMachineId] = useState(
    job.machineId ?? 'none',
  )

  const [operatorId, setOperatorId] = useState(
    job.operatorId ?? 'default',
  )

  const [error, setError] = useState<string | null>(null)

  const selectedMachine = availableMachines.find(
    (machine) => machine.id === machineId,
  )

  const defaultOperator = selectedMachine?.assignedOperatorId
    ? operators.find(
        (operator) =>
          operator.id === selectedMachine.assignedOperatorId,
      )
    : null

  function handleAssignment(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError(null)

    if (!selectedMachine) {
      setError('Please select an available machine.')
      return
    }

    try {
      assignMachine(
        job.id,
        machineId,
        operatorId === 'default' ? null : operatorId,
      )

      toast.success(
        `${job.jobNumber} assigned successfully.`,
      )
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to assign this job.',
      )
    }
  }

  return (
    <form
      onSubmit={handleAssignment}
      className="space-y-4 rounded-xl border bg-card p-4"
    >
      <div className="flex items-center gap-2">
        <Printer className="size-4 text-primary" />

        <h3 className="text-sm font-semibold">
          {job.machineId
            ? 'Update machine assignment'
            : 'Assign machine'}
        </h3>
      </div>

      <JobFilterSelect
        label="Printing machine"
        value={machineId}
        options={[
          {
            value: 'none',
            label: 'Select machine',
          },
          ...availableMachines.map((machine) => ({
            value: machine.id,
            label: machine.name,
          })),
        ]}
        onChange={(value) => {
          setMachineId(value)
          setOperatorId('default')
          setError(null)
        }}
      />

      <JobFilterSelect
        label="Operator"
        value={operatorId}
        options={[
          {
            value: 'default',
            label: defaultOperator
              ? `Default: ${defaultOperator.name}`
              : 'Use machine default',
          },
          ...operators.map((operator) => ({
            value: operator.id,
            label: operator.name,
          })),
        ]}
        onChange={setOperatorId}
      />

      <div className="flex items-start gap-2 rounded-lg bg-muted/60 p-3">
        <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

        <p className="text-xs leading-relaxed text-muted-foreground">
          An operator must be assigned before the job can enter production.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-[#feecec] p-3 text-xs text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={!selectedMachine}
        className="w-full"
      >
        {job.machineId
          ? 'Update assignment'
          : 'Confirm assignment'}
      </Button>
    </form>
  )
}
