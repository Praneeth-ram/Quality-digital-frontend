import type { User } from '@/types/authtypes'

interface MockUser extends User {
  password: string
}

export const mockUsers: MockUser[] = [
  {
    id: 'USR-001',
    name: 'Shop Owner',
    email: 'owner@qualitydigital.demo',
    password: 'Owner@123',
    role: 'super_admin',
    isActive: true,
  },
  {
    id: 'USR-002',
    name: 'Front Desk Admin',
    email: 'admin@qualitydigital.demo',
    password: 'Admin@123',
    role: 'admin',
    isActive: true,
  },
  {
    id: 'USR-003',
    name: 'Print Operator',
    email: 'operator@qualitydigital.demo',
    password: 'Operator@123',
    role: 'operator',
    isActive: true,
  },
]