import type { ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/app-layout'
import { AuthLayout } from '@/components/layout/auth-layout'
import { LoadingBlock } from '@/components/ui/async-content'
import { NotFoundPage } from '@/pages/not-found'
import { RouteError } from '@/pages/route-error'
import { RequireAuth, RequireRole } from './guards'

/** Each page is its own chunk, loaded on first visit. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <LoadingBlock />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', lazy: page(() => import('@/pages/login')) },
          { path: 'register', lazy: page(() => import('@/pages/register')) },
          { path: 'forgot-password', lazy: page(() => import('@/pages/forgot-password')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: 'dashboard', lazy: page(() => import('@/pages/dashboard')) },
              { path: 'profile', lazy: page(() => import('@/pages/profile')) },
              { path: 'resume', lazy: page(() => import('@/pages/resume')) },
              { path: 'job-match', lazy: page(() => import('@/pages/job-match')) },
              { path: 'learning', lazy: page(() => import('@/pages/learning')) },
              { path: 'labs', lazy: page(() => import('@/pages/labs')) },
              { path: 'labs/:labId', lazy: page(() => import('@/pages/lab-detail')) },
              { path: 'interview', lazy: page(() => import('@/pages/interview')) },
              { path: 'roadmap', lazy: page(() => import('@/pages/roadmap')) },
              { path: 'progress', lazy: page(() => import('@/pages/progress')) },
              { path: 'premium', lazy: page(() => import('@/pages/premium')) },
              {
                element: <RequireRole allow="admin" />,
                children: [{ path: 'admin', lazy: page(() => import('@/pages/admin')) }],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
