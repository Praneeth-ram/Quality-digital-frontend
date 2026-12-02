import type { Machine } from '@/types/machinetypes'

import { mockUsers } from '@/data/usersmock'
import { mockDate } from '@/lib/mockDates'

const operators = mockUsers.filter(
  (user) => user.role === 'operator' && user.isActive,
)

export const mockMachines: Machine[] = [
  {
    id: 'MCH-001',
    machineNumber: 'M-01',
    name: 'Flex Printer 01',
    type: 'flex_printer',
    availability: 'available',
    maxPrintWidthFt: 10,
    assignedOperatorId: operators[0]?.id ?? null,
    description: 'Large-format flex printing machine.',
    isActive: true,
    createdAt: mockDate(-365),
  },
  {
    id: 'MCH-002',
    machineNumber: 'M-02',
    name: 'Eco Solvent 01',
    type: 'eco_solvent',
    availability: 'available',
    maxPrintWidthFt: 6,
    assignedOperatorId: operators[1]?.id ?? null,
    description: 'Vinyl and high-quality graphics printing.',
    isActive: true,
    createdAt: mockDate(-300),
  },
  {
    id: 'MCH-003',
    machineNumber: 'M-03',
    name: 'UV Printer 01',
    type: 'uv_printer',
    availability: 'available',
    maxPrintWidthFt: 5,
    assignedOperatorId: operators[2]?.id ?? null,
    description: 'UV printing for signage and boards.',
    isActive: true,
    createdAt: mockDate(-240),
  },
  {
    id: 'MCH-004',
    machineNumber: 'M-04',
    name: 'Cutting Machine 01',
    type: 'cutting_machine',
    availability: 'maintenance',
    assignedOperatorId: null,
    description: 'Contour cutting and finishing equipment.',
    isActive: true,
    createdAt: mockDate(-180),
  },
]