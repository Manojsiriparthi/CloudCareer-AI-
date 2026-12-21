import { Navigate, Outlet, useLocation } from 'react-router'
import { NotAllowedPage } from '@/pages/not-found'
import type { User } from '@/types'
import { useAuth } from './auth-context'

export function RequireAuth() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />
}

/** Hides UI only. The Phase 2 API must check the role on every request. */
export function RequireRole({ allow }: { allow: User['roles'][number] }) {
  const { user } = useAuth()
  return user?.roles.includes(allow) ? <Outlet /> : <NotAllowedPage />
}
