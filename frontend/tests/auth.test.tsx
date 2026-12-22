import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './render-app'

describe('authentication screens', () => {
  it('sends signed-out users to sign in, then back to the page they wanted', async () => {
    const { user, router } = await renderApp('/labs', { signedIn: false })
    await user.type(await screen.findByLabelText('Email'), 'priya@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret-value')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Hands-on Labs' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/labs')
  })

  it('never stores the password', async () => {
    const { user } = await renderApp('/login', { signedIn: false })
    await user.type(await screen.findByLabelText('Email'), 'priya@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret-value')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await screen.findByRole('heading', { name: 'Welcome, Priya' })
    expect(JSON.stringify([{ ...sessionStorage }, { ...localStorage }])).not.toContain('secret-value')
  })

  it('explains what is wrong with a registration', async () => {
    const { user } = await renderApp('/register', { signedIn: false })
    await user.type(await screen.findByLabelText('Password'), 'short')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByLabelText('Full name')).toHaveAccessibleDescription('Enter your name.')
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Use at least 12 characters.')
    expect(screen.getByLabelText('Confirm password')).toHaveAccessibleDescription("The passwords don't match.")
  })

  it('does not claim that a reset email was sent', async () => {
    const { user } = await renderApp('/forgot-password', { signedIn: false })
    await user.type(await screen.findByLabelText('Email'), 'priya@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset code' }))
    expect(await screen.findByRole('status')).toHaveTextContent('No email was sent')
  })

  it('keeps progress separate for each person on a shared browser', async () => {
    const { user } = await renderApp('/learning')
    const signInAs = async (email: string) => {
      await user.click(screen.getAllByRole('button', { name: 'Sign out' })[0] as HTMLElement)
      await user.type(await screen.findByLabelText('Email'), email)
      await user.type(screen.getByLabelText('Password'), 'x')
      await user.click(screen.getByRole('button', { name: 'Sign in' }))
    }
    await user.click(await screen.findByRole('button', { name: 'Mark as finished: AWS Skill Builder' }))

    await signInAs('arjun@example.com')
    expect(await screen.findByRole('button', { name: 'Mark as finished: AWS Skill Builder' })).toBeVisible()
    expect(screen.getAllByText('arjun@example.com')[0]).toBeVisible()

    await signInAs('priya@example.com')
    expect(await screen.findByRole('button', { name: 'Mark as not finished: AWS Skill Builder' })).toBeVisible()
  })

  it('signs out', async () => {
    const { user } = await renderApp('/dashboard')
    await user.click((await screen.findAllByRole('button', { name: 'Sign out' }))[0] as HTMLElement)
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible()
  })
})
