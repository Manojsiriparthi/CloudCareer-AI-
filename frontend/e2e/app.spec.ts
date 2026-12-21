import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const publicPages = [
  { path: '/login', heading: 'Sign in' },
  { path: '/register', heading: 'Create an account' },
  { path: '/forgot-password', heading: 'Reset your password' },
]
const appPages = [
  { path: '/dashboard', heading: 'Welcome, Demo' },
  { path: '/profile', heading: 'Profile' },
  { path: '/resume', heading: 'AI Resume Analyzer' },
  { path: '/job-match', heading: 'Job Description Matcher' },
  { path: '/learning', heading: 'AWS DevOps Learning Hub' },
  { path: '/labs', heading: 'Hands-on Labs' },
  { path: '/labs/linux-triage', heading: 'Diagnose a slow Linux server' },
  { path: '/interview', heading: 'Interview Preparation' },
  { path: '/roadmap', heading: 'Career Roadmap' },
  { path: '/progress', heading: 'My Learning Progress' },
  { path: '/premium', heading: 'Premium Membership' },
  { path: '/admin', heading: 'Admin Dashboard' },
]
const viewports = [
  { width: 320, height: 700 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]

/** Collects console errors, which include CSP violations and failed requests. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function signIn(page: Page) {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Explore without signing in' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome, Demo')
}

async function checkPage(page: Page, path: string, heading: string) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0)
  for (const viewport of viewports) {
    await page.setViewportSize(viewport)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `horizontal overflow at ${viewport.width}px`).toBeLessThanOrEqual(0)
  }
  // Evaluated through the debugger, so the page's CSP does not block it.
  await page.evaluate((await import('node:fs')).readFileSync(axePath, 'utf8'))
  const violations = await page.evaluate(async () => {
    const { axe } = window as unknown as { axe: typeof import('axe-core') }
    const results = await axe.run()
    return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  })
  expect(violations).toEqual([])
}

for (const { path, heading } of publicPages) {
  test(`${path} loads, fits every screen and is accessible`, async ({ page }) => {
    const errors = watchErrors(page)
    await checkPage(page, path, heading)
    expect(errors).toEqual([])
  })
}

for (const { path, heading } of appPages) {
  test(`${path} loads, fits every screen and is accessible`, async ({ page }) => {
    const errors = watchErrors(page)
    await signIn(page)
    await checkPage(page, path, heading)
    expect(errors).toEqual([])
  })
}

test('desktop navigation reaches every page', async ({ page }) => {
  await signIn(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  const hrefs = await nav.getByRole('link').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''))
  expect(hrefs).toHaveLength(11)
  // Dashboard goes last because it is already open.
  for (const href of [...hrefs.slice(1), ...hrefs.slice(0, 1)]) {
    await nav.locator(`a[href="${href}"]`).click()
    await expect(page).toHaveURL(href)
    await expect(page.getByRole('main')).toBeFocused()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(appPages.find((p) => p.path === href)?.heading ?? '')
  }
})

test('mobile menu opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn(page)
  await page.getByRole('button', { name: 'Open menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await menu.getByRole('link', { name: 'Hands-on Labs' }).click()
  await expect(menu).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hands-on Labs')
})

test('progress survives a reload', async ({ page }) => {
  await signIn(page)
  await page.goto('/roadmap')
  await page.getByRole('checkbox').first().check()
  await page.reload()
  await expect(page.getByRole('checkbox').first()).toBeChecked()
})
