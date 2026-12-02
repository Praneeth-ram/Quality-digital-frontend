import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { mockUsers } from '@/data/usersmock'
import { useAuthStore } from '@/stores/authStore'

import type { User, UserRole } from '@/types/authtypes'

interface TeamState {
  users: User[]
  updateUser: (id: string, input: { name: string; role: UserRole; isActive: boolean }) => User
  createUser: (input: { name: string; email: string; role: UserRole }) => User
}

function getOwner() {
  const { user, isAuthenticated } = useAuthStore.getState()
  if (!isAuthenticated || !user?.isActive || user.role !== 'super_admin') {
    throw new Error('Owner access required.')
  }
  return user
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      users: mockUsers.map(({ id, name, email, role, isActive }) => ({
        id,
        name,
        email,
        role,
        isActive,
      })),

      createUser: (input) => {
        getOwner()
        const email = input.email.trim().toLowerCase()
        if (!input.name.trim()) throw new Error('Name is required.')
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid email is required.')
        if (get().users.some((user) => user.email.toLowerCase() === email)) {
          throw new Error('A team member with this email already exists.')
        }
        const user: User = {
          id: `USR-${String(get().users.length + 1).padStart(3, '0')}`,
          name: input.name.trim(),
          email,
          role: input.role,
          isActive: true,
        }
        set((state) => ({ users: [user, ...state.users] }))
        return structuredClone(user)
      },

      updateUser: (id, input) => {
        getOwner()
        const existing = get().users.find((user) => user.id === id)
        if (!existing) throw new Error('Team member not found.')
        if (!input.name.trim()) throw new Error('Name is required.')
        const updated: User = { ...existing, name: input.name.trim(), role: input.role, isActive: input.isActive }
        set((state) => ({
          users: state.users.map((user) => (user.id === id ? updated : user)),
        }))
        const authUser = useAuthStore.getState().user
        if (authUser?.id === id) {
          useAuthStore.setState({ user: updated })
        }
        return structuredClone(updated)
      },
    }),
    {
      name: 'quality-digital-team',
      version: 1,
      partialize: (state) => ({ users: state.users }),
    },
  ),
)
