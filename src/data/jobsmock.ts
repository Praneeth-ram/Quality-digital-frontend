import type {
  Job,
  JobStatus,
  JobPriority,
  JobStatusHistory,
} from '@/types/jobtypes'

import { JOB_STATUSES } from '@/types/jobtypes'
import { mockCustomers } from '@/data/customersmock'

import {
  mockProducts,
  mockFinishingOptions,
} from '@/data/productsmock'

import { mockMachines } from '@/data/machinesmock'
import { mockUsers } from '@/data/usersmock'
import { mockDate, mockPastDate } from '@/lib/mockDates'

interface JobSeed {
  customer: number
  product: number
  title: string
  quantity: number
  width: number
  height: number
  status: JobStatus
  machine: number | null
  createdDays: number
  dueDays: number
  priority?: JobPriority
  finishing?: number[]
  completedDays?: number
}

const owner = mockUsers.find(
  (user) => user.role === 'super_admin' && user.isActive,
)

const admin = mockUsers.find(
  (user) => user.role === 'admin' && user.isActive,
)

const creatorId = admin?.id ?? owner?.id

if (!creatorId) {
  throw new Error('Mock data requires an active admin or owner.')
}

const jobSeeds: JobSeed[] = [
  {
    customer: 0, product: 0,
    title: 'Retail promotion banner',
    quantity: 5, width: 10, height: 4,
    status: 'processing', machine: 0,
    createdDays: -2, dueDays: 0,
    finishing: [5],
  },
  {
    customer: 1, product: 1,
    title: 'Event entrance graphics',
    quantity: 4, width: 6, height: 3,
    status: 'processing', machine: 1,
    createdDays: -3, dueDays: -1,
    priority: 'urgent', finishing: [0],
  },
  {
    customer: 2, product: 4,
    title: 'Storefront signage',
    quantity: 2, width: 5, height: 3,
    status: 'finishing', machine: 2,
    createdDays: -4, dueDays: 0,
    finishing: [3],
  },
  {
    customer: 3, product: 0,
    title: 'Weekend sale banners',
    quantity: 8, width: 8, height: 4,
    status: 'assigned', machine: 0,
    createdDays: -1, dueDays: 1,
  },
  {
    customer: 4, product: 1,
    title: 'Interior wall graphics',
    quantity: 3, width: 5, height: 4,
    status: 'accepted', machine: 1,
    createdDays: -1, dueDays: 0,
    finishing: [1],
  },
  {
    customer: 5, product: 3,
    title: 'Wedding welcome board',
    quantity: 2, width: 3, height: 5,
    status: 'assigned', machine: 2,
    createdDays: -1, dueDays: 1,
    finishing: [4],
  },
  {
    customer: 0, product: 2,
    title: 'Backlit advertising display',
    quantity: 3, width: 6, height: 4,
    status: 'assigned', machine: 0,
    createdDays: -2, dueDays: 2,
  },
  {
    customer: 1, product: 0,
    title: 'Conference stage backdrop',
    quantity: 1, width: 10, height: 8,
    status: 'entered', machine: null,
    createdDays: -1, dueDays: 0,
    priority: 'urgent',
  },
  {
    customer: 2, product: 1,
    title: 'Window promotional vinyl',
    quantity: 6, width: 4, height: 3,
    status: 'entered', machine: null,
    createdDays: 0, dueDays: 2,
  },
  {
    customer: 3, product: 5,
    title: 'Product label stickers',
    quantity: 100, width: 0.5, height: 0.5,
    status: 'entered', machine: null,
    createdDays: 0, dueDays: 3,
    finishing: [2],
  },
  {
    customer: 4, product: 0,
    title: 'Exhibition promotional banner',
    quantity: 2, width: 8, height: 4,
    status: 'accepted', machine: 0,
    createdDays: -3, dueDays: -1,
    priority: 'urgent',
  },
  {
    customer: 5, product: 1,
    title: 'Celebration photo graphics',
    quantity: 4, width: 5, height: 3,
    status: 'assigned', machine: 1,
    createdDays: 0, dueDays: 1,
  },
  {
    customer: 0, product: 0,
    title: 'Outdoor campaign banners',
    quantity: 10, width: 10, height: 5,
    status: 'completed', machine: 0,
    createdDays: -3, dueDays: 0,
    completedDays: 0, finishing: [5],
  },
  {
    customer: 1, product: 1,
    title: 'Event direction graphics',
    quantity: 8, width: 3, height: 2,
    status: 'completed', machine: 1,
    createdDays: -2, dueDays: 0,
    completedDays: 0,
  },
  {
    customer: 2, product: 3,
    title: 'Shop display boards',
    quantity: 4, width: 3, height: 4,
    status: 'completed', machine: 2,
    createdDays: -4, dueDays: 0,
    completedDays: -1, finishing: [3],
  },
  {
    customer: 3, product: 0,
    title: 'Seasonal offer banners',
    quantity: 6, width: 8, height: 4,
    status: 'completed', machine: 0,
    createdDays: -3, dueDays: 1,
    completedDays: 0,
  },
  {
    customer: 4, product: 4,
    title: 'Reception area signage',
    quantity: 2, width: 4, height: 2,
    status: 'delivered', machine: 2,
    createdDays: -7, dueDays: -4,
    completedDays: -5,
  },
  {
    customer: 5, product: 0,
    title: 'Birthday celebration banner',
    quantity: 1, width: 6, height: 3,
    status: 'delivered', machine: 0,
    createdDays: -5, dueDays: -2,
    completedDays: -3,
  },
  {
    customer: 0, product: 2,
    title: 'Commercial backlit display',
    quantity: 5, width: 8, height: 4,
    status: 'delivered', machine: 0,
    createdDays: -12, dueDays: -9,
    completedDays: -10,
  },
  {
    customer: 1, product: 1,
    title: 'Exhibition booth branding',
    quantity: 12, width: 5, height: 4,
    status: 'delivered', machine: 1,
    createdDays: -10, dueDays: -6,
    completedDays: -7,
  },
  {
    customer: 2, product: 0,
    title: 'Wholesale promotional banners',
    quantity: 15, width: 8, height: 4,
    status: 'delivered', machine: 0,
    createdDays: -18, dueDays: -14,
    completedDays: -15,
  },
  {
    customer: 3, product: 3,
    title: 'Retail display panels',
    quantity: 10, width: 4, height: 3,
    status: 'delivered', machine: 2,
    createdDays: -15, dueDays: -11,
    completedDays: -12,
  },
  {
    customer: 0, product: 1,
    title: 'Brand campaign vinyl prints',
    quantity: 20, width: 5, height: 4,
    status: 'delivered', machine: 1,
    createdDays: -25, dueDays: -20,
    completedDays: -21,
  },
  {
    customer: 1, product: 0,
    title: 'Festival event banners',
    quantity: 25, width: 10, height: 4,
    status: 'delivered', machine: 0,
    createdDays: -28, dueDays: -23,
    completedDays: -24,
  },
]

export const mockJobs: Job[] = jobSeeds.map(
  (seed, index) => {
    const id = `JOB-${String(index + 1).padStart(3, '0')}`

    const machine =
      seed.machine === null
        ? null
        : mockMachines[seed.machine]

    const createdAt = mockPastDate(seed.createdDays, 9)

    const completedAt =
      seed.completedDays !== undefined
        ? mockPastDate(seed.completedDays, 14)
        : null

    const deliveredAt =
      seed.status === 'delivered'
        ? mockPastDate(seed.dueDays, 16)
        : null

    const finishingOptions = (seed.finishing ?? []).map(
      (optionIndex) => mockFinishingOptions[optionIndex],
    )

    const statusIndex = JOB_STATUSES.indexOf(seed.status)

    const lifecycle = JOB_STATUSES
      .slice(0, statusIndex + 1)
      .filter(
        (status) =>
          status !== 'finishing' ||
          finishingOptions.length > 0 ||
          seed.status === 'finishing',
      )

    const finalTimestamp =
      deliveredAt ??
      completedAt ??
      mockPastDate(
        Math.min(seed.createdDays + 1, 0),
        12,
      )

    const start = new Date(createdAt).getTime()
    const end = new Date(finalTimestamp).getTime()

    const statusHistory: JobStatusHistory[] =
      lifecycle.map((status, historyIndex) => {
        let changedAt = new Date(
          start +
            ((end - start) * historyIndex) /
              Math.max(lifecycle.length - 1, 1),
        ).toISOString()

        if (status === 'completed' && completedAt) {
          changedAt = completedAt
        }

        if (status === 'delivered' && deliveredAt) {
          changedAt = deliveredAt
        }

        const isOperatorStatus = [
          'accepted',
          'processing',
          'finishing',
          'completed',
        ].includes(status)

        return {
          id: `${id}-H-${historyIndex + 1}`,
          previousStatus:
            lifecycle[historyIndex - 1] ?? null,
          newStatus: status,
          changedBy: isOperatorStatus
            ? machine?.assignedOperatorId ?? creatorId
            : creatorId,
          changedAt,
        }
      })

    return {
      id,
      jobNumber: `QD-${1024 - index}`,

      customerId: mockCustomers[seed.customer].id,
      productId: mockProducts[seed.product].id,

      title: seed.title,
      quantity: seed.quantity,

      dimensions: {
        width: seed.width,
        height: seed.height,
        unit: 'ft',
      },

      finishingOptions,

      priority: seed.priority ?? 'normal',
      status: seed.status,

      machineId: machine?.id ?? null,
      operatorId: machine?.assignedOperatorId ?? null,

      dueDate: mockDate(seed.dueDays, 23, 59),

      createdBy: creatorId,
      createdAt,
      updatedAt:
        statusHistory[statusHistory.length - 1].changedAt,

      completedAt,
      deliveredAt,

      statusHistory,
    }
  },
)