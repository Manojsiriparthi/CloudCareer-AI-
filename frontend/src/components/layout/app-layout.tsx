import { LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { useAuth } from '@/app/auth-context'
import { Brand } from './brand'
import { navigation } from './navigation'

const iconButton = 'grid size-10 place-items-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white focus-visible:outline-white'

function SidebarContent() {
  const { user, signOut } = useAuth()
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {navigation.map(({ heading, items }) => (
          <div key={heading}>
            <p className="mb-1 px-3 text-xs font-medium text-slate-400">{heading}</p>
            <ul className="space-y-0.5">
              {items
                .filter((item) => !item.adminOnly || user?.roles.includes('admin'))
                .map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={({ isActive }) =>
                        `flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium focus-visible:outline-white ${
                          isActive ? 'brand-gradient text-white' : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                        }`
                      }
                    >
                      <Icon aria-hidden className="size-4.5" />
                      {label}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-navy-800 p-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
        <button type="button" aria-label="Sign out" onClick={() => void signOut()} className={iconButton}>
          <LogOut aria-hidden className="size-4.5" />
        </button>
      </div>
    </div>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const pending = useNavigation().state !== 'idle'
  const menu = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  // After client-side navigation, close the mobile menu and move focus to the new page.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    if (menu.current?.open) menu.current.close()
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="min-h-screen lg:pl-64">
      <a href="#main" className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy-950 lg:flex">
        <div className="px-5 pt-5">
          <Brand />
        </div>
        <div className="min-h-0 flex-1">
          <SidebarContent />
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between bg-navy-950 px-4 py-3 lg:hidden">
        <Brand />
        <button type="button" aria-label="Open menu" onClick={() => menu.current?.showModal()} className={iconButton}>
          <Menu aria-hidden className="size-5" />
        </button>
      </header>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-navy-950 backdrop:bg-slate-900/60 lg:hidden">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 pt-4">
            <Brand />
            <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()} className={iconButton}>
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <SidebarContent />
          </div>
        </div>
      </dialog>

      <main
        ref={main}
        id="main"
        tabIndex={-1}
        aria-busy={pending}
        className="mx-auto max-w-6xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
      >
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          <strong className="font-semibold">Preview.</strong> Your profile and progress are saved only in this browser. Items marked “Sample data”
          are examples, not your results.
        </p>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
