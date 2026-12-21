import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/app/auth-context'
import { routes } from '@/app/routes'
import { UserDataProvider } from '@/app/user-data-context'
import { authService } from '@/services/auth'

/** Renders the real routes at `path`, signed in unless told otherwise. */
export async function renderApp(path: string, { signedIn = true } = {}) {
  if (signedIn) await authService.signIn('priya@example.com', '')
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AuthProvider>
      <UserDataProvider>
        <RouterProvider router={router} />
      </UserDataProvider>
    </AuthProvider>,
  )
  return { router, user: userEvent.setup() }
}
