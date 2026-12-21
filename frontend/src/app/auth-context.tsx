import { createContext, use, useMemo, useState, type ReactNode } from 'react'
import { authService } from '@/services/auth'
import type { User } from '@/types'

interface AuthValue {
  user: User | null
  signIn: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(() => authService.currentUser())
  const value = useMemo<AuthValue>(
    () => ({
      user,
      signIn: async (email, password) => setUser(await authService.signIn(email, password)),
      register: async (name, email, password) => setUser(await authService.register(name, email, password)),
      signOut: async () => {
        await authService.signOut()
        setUser(null)
      },
    }),
    [user],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const value = use(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
