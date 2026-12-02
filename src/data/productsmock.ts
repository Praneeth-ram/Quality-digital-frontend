import type {
  Product,
  FinishingOption,
} from '@/types/producttypes'

export const mockProducts: Product[] = [
  {
    id: 'PRD-001',
    name: 'Flex Banner',
    category: 'flex',
    measurementUnit: 'sqft',
    description: 'Large-format flex banner printing.',
    isActive: true,
  },
  {
    id: 'PRD-002',
    name: 'Vinyl Print',
    category: 'vinyl',
    measurementUnit: 'sqft',
    description: 'Self-adhesive vinyl printing.',
    isActive: true,
  },
  {
    id: 'PRD-003',
    name: 'Backlit Flex',
    category: 'flex',
    measurementUnit: 'sqft',
    description: 'Printing for illuminated signage.',
    isActive: true,
  },
  {
    id: 'PRD-004',
    name: 'Foam Board Sign',
    category: 'board',
    measurementUnit: 'sqft',
    description: 'Printed graphics mounted on foam board.',
    isActive: true,
  },
  {
    id: 'PRD-005',
    name: 'UV Signage',
    category: 'signage',
    measurementUnit: 'sqft',
    description: 'UV-printed signage and display graphics.',
    isActive: true,
  },
  {
    id: 'PRD-006',
    name: 'Vinyl Sticker',
    category: 'vinyl',
    measurementUnit: 'piece',
    description: 'Printed and cut vinyl stickers.',
    isActive: true,
  },
]

export const mockFinishingOptions: FinishingOption[] = [
  {
    id: 'FIN-001',
    type: 'lamination',
    name: 'Gloss Lamination',
  },
  {
    id: 'FIN-002',
    type: 'lamination',
    name: 'Matte Lamination',
  },
  {
    id: 'FIN-003',
    type: 'cutting',
    name: 'Contour Cutting',
  },
  {
    id: 'FIN-004',
    type: 'board_mounting',
    name: '3mm Foam Board',
  },
  {
    id: 'FIN-005',
    type: 'board_mounting',
    name: '5mm Foam Board',
  },
  {
    id: 'FIN-006',
    type: 'eyelets',
    name: 'Metal Eyelets',
  },
]