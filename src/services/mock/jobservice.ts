import { mockJobs } from '@/data/jobsmock'
import type { Machine } from '@/types/machinetypes'

import {
  BUSINESS_CONFIG,
  ACTIVE_JOB_STATUSES,
  JOB_STATUS_TRANSITIONS,
  MACHINE_ACTIVE_STATUSES,
} from '@/config/business'

import {
  isToday,
  isPastBusinessDate,
  isValidDate,
} from '@/lib/businessDates'

import { catalogueService } from './catalogueservice'

import type {
  Job,
  JobStatus,
  CreateJobInput,
  JobDimensions,
} from '@/types/jobtypes'

function generateJobNumber(
  jobs: readonly Job[],
): string {
  const prefix = BUSINESS_CONFIG.jobNumberPrefix

  const highestNumber = jobs.reduce(
    (highest, job) => {
      if (!job.jobNumber.startsWith(`${prefix}-`)) {
        return highest
      }

      const number = Number(
        job.jobNumber.slice(prefix.length + 1),
      )

      return Number.isSafeInteger(number)
        ? Math.max(highest, number)
        : highest
    },
    1000,
  )

  return `${prefix}-${highestNumber + 1}`
}

function getActiveUser(id: string) {
  const user = catalogueService.getUserById(id)

  if (!user || !user.isActive) {
    throw new Error('Invalid or inactive user.')
  }

  return user
}

function validateMachineAssignment(
  machines: readonly Machine[],
  machineId: string,
  operatorId: string | null,
) {
  const machine = machines.find(
    (item) => item.id === machineId,
  )

  if (!machine || !machine.isActive) {
    throw new Error('Invalid printing machine.')
  }

  if (machine.availability !== 'available') {
    throw new Error(
      'The selected machine is unavailable.',
    )
  }

  const resolvedOperatorId =
    operatorId ?? machine.assignedOperatorId

  if (resolvedOperatorId) {
    const operator = getActiveUser(
      resolvedOperatorId,
    )

    if (operator.role !== 'operator') {
      throw new Error(
        'The selected user is not an operator.',
      )
    }
  }

  return {
    machine,
    operatorId: resolvedOperatorId,
  }
}

function validateCreateJob(
  input: CreateJobInput,
  machines: readonly Machine[],
): void {
  const creator = getActiveUser(input.createdBy)

  if (
    creator.role !== 'super_admin' &&
    creator.role !== 'admin'
  ) {
    throw new Error(
      'You are not allowed to create jobs.',
    )
  }

  const customer =
    catalogueService.getCustomerById(
      input.customerId,
    )

  if (!customer || !customer.isActive) {
    throw new Error(
      'Please select a valid customer.',
    )
  }

  const product =
    catalogueService.getProductById(
      input.productId,
    )

  if (!product || !product.isActive) {
    throw new Error(
      'Please select a valid product.',
    )
  }

  if (!input.title.trim()) {
    throw new Error('Job title is required.')
  }

  if (
    !Number.isInteger(input.quantity) ||
    input.quantity <= 0
  ) {
    throw new Error(
      'Quantity must be a positive whole number.',
    )
  }

  if (
    product.measurementUnit === 'sqft' &&
    !input.dimensions
  ) {
    throw new Error(
      'Print dimensions are required.',
    )
  }

  if (input.dimensions) {
    const { width, height, unit } =
      input.dimensions

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      throw new Error(
        'Width and height must be positive numbers.',
      )
    }

    if (!['ft', 'in', 'mm'].includes(unit)) {
      throw new Error(
        'Invalid measurement unit.',
      )
    }
  }

  if (!isValidDate(input.dueDate)) {
    throw new Error('Invalid delivery date.')
  }

  if (isPastBusinessDate(input.dueDate)) {
    throw new Error(
      'Delivery date cannot be in the past.',
    )
  }

  const finishingOptions =
    catalogueService.getFinishingOptions()

  const selectedIds = input.finishingOptions.map(
    (option) => option.id,
  )

  if (
    new Set(selectedIds).size !== selectedIds.length
  ) {
    throw new Error(
      'Duplicate finishing options are not allowed.',
    )
  }

  for (const id of selectedIds) {
    if (
      !finishingOptions.some(
        (option) => option.id === id,
      )
    ) {
      throw new Error(
        'Invalid finishing option.',
      )
    }
  }

  if (!input.machineId && input.operatorId) {
    throw new Error(
      'Assign a machine before selecting an operator.',
    )
  }

  if (input.machineId) {
  validateMachineAssignment(
    machines,
    input.machineId,
    input.operatorId,
  )
}
}

function convertToFeet(
  value: number,
  unit: JobDimensions['unit'],
): number {
  switch (unit) {
    case 'ft':
      return value

    case 'in':
      return value / 12

    case 'mm':
      return value / 304.8
  }
}

function calculateArea(
  dimensions: JobDimensions,
  quantity = 1,
): number {
  const width = convertToFeet(
    dimensions.width,
    dimensions.unit,
  )

  const height = convertToFeet(
    dimensions.height,
    dimensions.unit,
  )

  return (
    Math.round(
      width * height * quantity * 100,
    ) / 100
  )
}

export const jobService = {
  getInitialJobs(): Job[] {
    return structuredClone(mockJobs)
  },

  getJobById(
    jobs: readonly Job[],
    id: string,
  ): Job | null {
    const job = jobs.find(
      (item) => item.id === id,
    )

    return job ? structuredClone(job) : null
  },

  createJob(
  jobs: readonly Job[],
  input: CreateJobInput,
  machines: readonly Machine[],
): Job {
  validateCreateJob(input, machines)

  const now = new Date().toISOString()
  const id = crypto.randomUUID()

  const assignment = input.machineId
    ? validateMachineAssignment(
        machines,
        input.machineId,
        input.operatorId,
      )
    : null

    const status: JobStatus = assignment
      ? 'assigned'
      : 'entered'

    const statusHistory: Job['statusHistory'] = [
      {
        id: crypto.randomUUID(),
        previousStatus: null,
        newStatus: 'entered',
        changedBy: input.createdBy,
        changedAt: now,
      },
    ]

    if (assignment) {
      statusHistory.push({
        id: crypto.randomUUID(),
        previousStatus: 'entered',
        newStatus: 'assigned',
        changedBy: input.createdBy,
        changedAt: now,
      })
    }

    const finishingOptions =
      catalogueService
        .getFinishingOptions()
        .filter((option) =>
          input.finishingOptions.some(
            (selected) => selected.id === option.id,
          ),
        )

    return {
      id,
      jobNumber: generateJobNumber(jobs),

      customerId: input.customerId,
      productId: input.productId,

      title: input.title.trim(),
      description: input.description?.trim(),

      quantity: input.quantity,
      dimensions: input.dimensions
        ? { ...input.dimensions }
        : undefined,

      finishingOptions,

      priority: input.priority,
      status,

      machineId: assignment?.machine.id ?? null,
      operatorId: assignment?.operatorId ?? null,

      dueDate: input.dueDate,
      notes: input.notes?.trim(),

      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,

      completedAt: null,
      deliveredAt: null,

      statusHistory,
    }
  },

assignMachine(
  job: Job,
  machineId: string,
  operatorId: string | null,
  performedBy: string,
  machines: readonly Machine[],
): Job {
    const user = getActiveUser(performedBy)

    if (
      user.role !== 'super_admin' &&
      user.role !== 'admin'
    ) {
      throw new Error(
        'You are not allowed to assign machines.',
      )
    }

    if (
      job.status !== 'entered' &&
      job.status !== 'assigned'
    ) {
      throw new Error(
        'This job cannot be reassigned at its current stage.',
      )
    }

    const assignment = validateMachineAssignment(
  machines,
  machineId,
  operatorId,
)

    const now = new Date().toISOString()

    return {
      ...structuredClone(job),

      machineId: assignment.machine.id,
      operatorId: assignment.operatorId,

      status: 'assigned',
      updatedAt: now,

      statusHistory: [
        ...structuredClone(job.statusHistory),
        {
          id: crypto.randomUUID(),
          previousStatus: job.status,
          newStatus: 'assigned',
          changedBy: performedBy,
          changedAt: now,
          notes:
            `Assigned to ${assignment.machine.name}`,
        },
      ],
    }
  },

  updateStatus(
  jobs: readonly Job[],
  job: Job,
  nextStatus: JobStatus,
  performedBy: string,
  machines: readonly Machine[],
  notes?: string,
): Job {
    const user = getActiveUser(performedBy)

    const allowedTransitions =
      JOB_STATUS_TRANSITIONS[job.status]

    if (!allowedTransitions.includes(nextStatus)) {
      throw new Error(
        `Cannot change status from ${job.status} to ${nextStatus}.`,
      )
    }

    if (nextStatus === 'assigned') {
      throw new Error(
        'Use the machine assignment operation.',
      )
    }

    const isOwner = user.role === 'super_admin'
    const isAdmin = user.role === 'admin'
    const isOperator = user.role === 'operator'

    if (nextStatus === 'delivered') {
      if (!isOwner && !isAdmin) {
        throw new Error(
          'You cannot mark jobs as delivered.',
        )
      }
    } else {
      const isAdminCompletion =
        isAdmin && nextStatus === 'completed'

      const isAssignedOperator =
        isOperator &&
        job.operatorId === user.id

      if (
        !isOwner &&
        !isAdminCompletion &&
        !isAssignedOperator
      ) {
        throw new Error(
          'You cannot update this job status.',
        )
      }
    }

    if (
      job.status === 'processing' &&
      nextStatus === 'completed' &&
      job.finishingOptions.length > 0
    ) {
      throw new Error(
        'Required finishing work must be completed first.',
      )
    }

    if (
      ['accepted', 'processing', 'finishing']
        .includes(nextStatus)
    ) {
      if (!job.machineId) {
        throw new Error(
          'Assign a machine before production.',
        )
      }

      const assignment = validateMachineAssignment(
  machines,
  job.machineId,
  job.operatorId,
)

      if (!assignment.operatorId) {
        throw new Error(
          'Assign an operator before production.',
        )
      }

      if (
        isOperator &&
        assignment.operatorId !== user.id
      ) {
        throw new Error(
          'This job is not assigned to you.',
        )
      }
    }

    if (nextStatus === 'processing') {
      const machineBusy = jobs.some(
        (item) =>
          item.id !== job.id &&
          item.machineId === job.machineId &&
          MACHINE_ACTIVE_STATUSES.includes(
            item.status,
          ),
      )

      if (machineBusy) {
        throw new Error(
          'The selected machine is already processing another job.',
        )
      }
    }

    const now = new Date().toISOString()

    return {
      ...structuredClone(job),

      status: nextStatus,
      updatedAt: now,

      completedAt:
        nextStatus === 'completed'
          ? now
          : job.completedAt,

      deliveredAt:
        nextStatus === 'delivered'
          ? now
          : job.deliveredAt,

      statusHistory: [
        ...structuredClone(job.statusHistory),
        {
          id: crypto.randomUUID(),
          previousStatus: job.status,
          newStatus: nextStatus,
          changedBy: performedBy,
          changedAt: now,
          notes: notes?.trim(),
        },
      ],
    }
  },

  getActiveJobs(jobs: readonly Job[]) {
    return jobs.filter((job) =>
      ACTIVE_JOB_STATUSES.includes(job.status),
    )
  },

  getOverdueJobs(
    jobs: readonly Job[],
    now = new Date(),
  ) {
    return jobs.filter(
      (job) =>
        job.status !== 'delivered' &&
        isPastBusinessDate(job.dueDate, now),
    )
  },

  getDueTodayJobs(
    jobs: readonly Job[],
    now = new Date(),
  ) {
    return jobs.filter(
      (job) =>
        job.status !== 'delivered' &&
        isToday(job.dueDate, now),
    )
  },

  getReadyForDeliveryJobs(
    jobs: readonly Job[],
  ) {
    return jobs.filter(
      (job) => job.status === 'completed',
    )
  },

  getCompletedTodayJobs(
    jobs: readonly Job[],
    now = new Date(),
  ) {
    return jobs.filter(
      (job) =>
        job.completedAt !== null &&
        isToday(job.completedAt, now),
    )
  },

  getUnassignedJobs(jobs: readonly Job[]) {
    return jobs.filter(
      (job) =>
        job.status === 'entered' &&
        job.machineId === null,
    )
  },

  calculateArea,
}