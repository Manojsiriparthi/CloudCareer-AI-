import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AuthProvider } from './app/auth-context'
import { routes } from './app/routes'
import { UserDataProvider } from './app/user-data-context'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

const router = createBrowserRouter(routes)

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <UserDataProvider>
        <RouterProvider router={router} />
      </UserDataProvider>
    </AuthProvider>
  </StrictMode>,
)
