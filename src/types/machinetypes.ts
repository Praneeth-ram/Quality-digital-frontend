export type MachineType =
  | 'flex_printer'
  | 'eco_solvent'
  | 'uv_printer'
  | 'cutting_machine'
  | 'other'

export type MachineAvailability =
  | 'available'
  | 'maintenance'
  | 'offline'

export type MachineOperationalStatus =
  | 'idle'
  | 'processing'
  | 'finishing'
  | 'maintenance'
  | 'offline'

export interface Machine {
  id: string
  machineNumber: string
  name: string

  type: MachineType

  availability: MachineAvailability

  maxPrintWidthFt?: number

  assignedOperatorId: string | null

  description?: string

  isActive: boolean

  createdAt: string
}