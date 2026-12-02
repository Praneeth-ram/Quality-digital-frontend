import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from '@/stores/authStore'

export interface SettingsState {
  businessName: string
  address: string
  phone: string
  email: string
  whatsappState: 'disconnected' | 'configured' | 'simulated'
  whatsappTemplateJobEntered: string
  whatsappTemplateCompleted: string
  notificationsEnabled: boolean
  updateSettings: (input: Partial<Omit<SettingsState, 'updateSettings'>>) => void
}

function getOwner() {
  const { user, isAuthenticated } = useAuthStore.getState()
  if (!isAuthenticated || !user?.isActive || user.role !== 'super_admin') {
    throw new Error('Owner access required.')
  }
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      businessName: 'Quality Digital Signs',
      address: 'Triplicane',
      phone: '',
      email: '',
      whatsappState: 'disconnected',
      whatsappTemplateJobEntered: 'Hello {{customer}}, your job {{job}} has been received.',
      whatsappTemplateCompleted: 'Hello {{customer}}, your job {{job}} is ready.',
      notificationsEnabled: true,
      updateSettings: (input) => {
        getOwner()
        set((state) => ({ ...state, ...input }))
      },
    }),
    {
      name: 'quality-digital-settings',
      version: 1,
    },
  ),
)
