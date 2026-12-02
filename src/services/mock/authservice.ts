import { mockUsers } from '@/data/usersmock'

import type {
  LoginCredentials,
  AuthResponse,
} from '@/types/authtypes'

export const authService = {
  async login(
    credentials: LoginCredentials,
  ): Promise<AuthResponse> {
    // Simulate network latency
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 500)
    })

    const email = credentials.email.trim().toLowerCase()

    const user = mockUsers.find(
      (item) =>
        item.email.toLowerCase() === email &&
        item.password === credentials.password,
    )

    if (!user || !user.isActive) {
      throw new Error('Invalid email or password.')
    }

    // Return only safe profile information
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    }
  },
}