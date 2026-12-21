import { isRecord, isStringArray, readJson, writeJson } from '@/lib/storage'
import type { User } from '@/types'

export interface AuthService {
  currentUser(): User | null
  signIn(email: string, password: string): Promise<User>
  register(name: string, email: string, password: string): Promise<User>
  requestPasswordReset(email: string): Promise<void>
  signOut(): Promise<void>
}

const SESSION_KEY = 'cloudcareer.preview-session'

const isUser = (value: unknown): value is User =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.email === 'string' &&
  isStringArray(value.roles)

function startSession(name: string, email: string): User {
  const user: User = { id: 'preview-user', name, email, roles: ['member', 'admin'] }
  writeJson(sessionStorage, SESSION_KEY, user)
  return user
}

const nameFromEmail = (email: string) => {
  const local = email.split('@')[0]?.split(/[._+\d-]/)[0] ?? ''
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : 'Engineer'
}

/**
 * Phase 1 stand-in for Cognito. It creates no account, checks no credential and
 * never stores or sends the password; it only opens a session in this tab.
 * Phase 2 replaces this object with a Cognito implementation of AuthService.
 *
 * It is not a security boundary: nothing private is reachable behind it.
 */
export const authService: AuthService = {
  currentUser: () => readJson(sessionStorage, SESSION_KEY, isUser),
  signIn: async (email) => startSession(nameFromEmail(email), email.trim()),
  register: async (name, email) => startSession(name.trim(), email.trim()),
  requestPasswordReset: async () => undefined,
  signOut: async () => {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Storage is blocked, so there is no saved session to remove.
    }
  },
}
