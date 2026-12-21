import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './render-app'

describe('features', () => {
  it('labels every sample card on the dashboard', async () => {
    await renderApp('/dashboard')
    for (const name of ['Resume score', 'Skill assessment', 'Weekly study time']) {
      expect(within(await screen.findByRole('region', { name })).getByText('Sample data')).toBeVisible()
    }
    expect(screen.getByText('No activity yet')).toBeVisible()
  })

  it('completes a lab when its last step is ticked, and reopens it when one is cleared', async () => {
    const { user, router } = await renderApp('/labs/docker-slim-image')
    const steps = await screen.findAllByRole('checkbox')
    for (const step of steps) await user.click(step)
    expect(screen.getByRole('status')).toHaveTextContent('Lab complete')
    await router.navigate('/dashboard')
    expect(await screen.findByText('Build a small, non-root container image')).toBeVisible()

    await router.navigate('/labs/docker-slim-image')
    await user.click((await screen.findAllByRole('checkbox'))[0] as HTMLElement)
    expect(screen.queryByText('Lab complete. Remember to clean up.')).toBeNull()
  })

  it('matches a job description against saved profile skills', async () => {
    const { user, router } = await renderApp('/profile')
    await user.type(await screen.findByLabelText('Add a skill'), 'terraform{Enter}')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByText('Profile saved in this browser.')).toBeVisible()

    await router.navigate('/job-match')
    await user.type(await screen.findByLabelText('Paste the full description'), 'Terraform and Docker')
    await user.click(screen.getByRole('button', { name: 'Compare skills' }))
    expect(screen.getByRole('img', { name: 'Skill overlap: 50 out of 100' })).toBeVisible()
  })

  it('rejects an unsupported resume without uploading anything', async () => {
    const { user } = await renderApp('/resume')
    await user.upload(await screen.findByLabelText('Choose or drop a resume'), new File(['MZ'], 'cv.pdf'))
    expect(await screen.findByRole('alert')).toHaveTextContent("doesn't look like a valid PDF")
  })

  it('filters courses and recovers from an empty result', async () => {
    const { user } = await renderApp('/learning')
    await user.type(await screen.findByRole('searchbox', { name: 'Search courses' }), 'zzz')
    expect(screen.getByText('No courses match')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('16 results')).toBeVisible()
  })

  it('updates the roadmap estimate when study time changes', async () => {
    const { user } = await renderApp('/roadmap')
    const before = (await screen.findByText(/at this pace/)).textContent
    await user.selectOptions(screen.getByLabelText('Study time'), '20')
    expect(screen.getByText(/at this pace/).textContent).not.toBe(before)
  })

  it('shows a not-found page for unknown routes and labs', async () => {
    const { router } = await renderApp('/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible()
    await router.navigate('/labs/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})
