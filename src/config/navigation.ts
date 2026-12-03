import {
  LayoutDashboard,
  ClipboardList,
  FilePlus2,
  Printer,
  Truck,
  Users,
  Package,
  Tags,
  Receipt,
  Wallet,
  BookOpen,
  ChartNoAxesCombined,
  Activity,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

import type { UserRole } from '@/types/authtypes'

export interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
  roles: UserRole[]
  enabled: boolean
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

const allRoles: UserRole[] = [
  'super_admin',
  'admin',
  'operator',
]

const managementRoles: UserRole[] = [
  'super_admin',
  'admin',
]

const ownerOnly: UserRole[] = ['super_admin']

export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Workspace',
    items: [
      {
        label: 'Overview',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: allRoles,
        enabled: true,
      },
    ],
  },
  {
    label: 'Production',
    items: [
      {
        label: 'Job Management & Tracking',
        path: '/jobs',
        icon: ClipboardList,
        roles: managementRoles,
        enabled: true,
      },
      {
        label: 'Create Job',
        path: '/jobs/create',
        icon: FilePlus2,
        roles: managementRoles,
        enabled: true,
      },
      {
        label: 'Production Floor',
        path: '/production',
        icon: Printer,
        roles: allRoles,
        enabled: true,
      },
      {
        label: 'Deliveries',
        path: '/deliveries',
        icon: Truck,
        roles: managementRoles,
        enabled: true,
      },
    ],
  },
  {
    label: 'Business',
    items: [
      {
        label: 'Customer Management',
        path: '/customers',
        icon: Users,
        roles: managementRoles,
        enabled: true,
      },
      {
        label: 'Stock & Inventory Management',
        path: '/inventory',
        icon: Package,
        roles: ownerOnly,
        enabled: true,
      },
    ],
  },
  {
    label: 'Finance',
    items: [
      {
        label: 'Pricing Management (Super-Admin Only)',
        path: '/pricing',
        icon: Tags,
        roles: ownerOnly,
        enabled: true,
      },
      {
        label: 'Billing & Invoicing',
        path: '/invoices',
        icon: Receipt,
        roles: ownerOnly,
        enabled: true,
      },
      {
        label: 'Payments',
        path: '/payments',
        icon: Wallet,
        roles: ownerOnly,
        enabled: true,
      },
      {
        label: 'Tally / B2B Ledger & Outstanding Dues',
        path: '/ledger',
        icon: BookOpen,
        roles: ownerOnly,
        enabled: true,
      },
    ],
  },
  {
    label: 'Insights',
    items: [
      {
        label: 'Reporting & Filters',
        path: '/reports',
        icon: ChartNoAxesCombined,
        roles: ownerOnly,
        enabled: true,
      },
      {
        label: 'Activity',
        path: '/activity',
        icon: Activity,
        roles: allRoles,
        enabled: true,
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        label: 'Team Management',
        path: '/team',
        icon: ShieldCheck,
        roles: ownerOnly,
        enabled: true,
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        roles: ownerOnly,
        enabled: true,
      },
    ],
  },
]

export const roleLabels: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  operator: 'Operator',
}
