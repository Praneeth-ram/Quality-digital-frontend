import type {
  MachineOperationalStatus,
  MachineAvailability,
  MachineType,
} from '@/types/machinetypes'

export const MACHINE_STATUS_LABELS: Record<
  MachineOperationalStatus,
  string
> = {
  idle: 'Idle',
  processing: 'Printing',
  finishing: 'Finishing',
  maintenance: 'Maintenance',
  offline: 'Offline',
}

export const MACHINE_STATUS_STYLES: Record<
  MachineOperationalStatus,
  string
> = {
  idle: 'bg-[#e4f2ec] text-[#267d68]',
  processing: 'bg-[#fce9df] text-[#b74a20]',
  finishing: 'bg-[#e8efff] text-[#2563eb]',
  maintenance: 'bg-[#fff3db] text-[#b45309]',
  offline: 'bg-muted text-muted-foreground',
}

export const MACHINE_STATUS_DOTS: Record<
  MachineOperationalStatus,
  string
> = {
  idle: 'bg-[#267d68]',
  processing: 'bg-[#e96532]',
  finishing: 'bg-[#2563eb]',
  maintenance: 'bg-[#b45309]',
  offline: 'bg-[#78837f]',
}

export const MACHINE_AVAILABILITY_LABELS: Record<
  MachineAvailability,
  string
> = {
  available: 'Available',
  maintenance: 'Maintenance',
  offline: 'Offline',
}

export const MACHINE_TYPE_LABELS: Record<
  MachineType,
  string
> = {
  flex_printer: 'Flex printer',
  eco_solvent: 'Eco-solvent printer',
  uv_printer: 'UV printer',
  cutting_machine: 'Cutting machine',
  other: 'Other equipment',
}