import type { ReactNode } from 'react'
import type { AsyncState } from '@/hooks/use-async'
import { Alert } from './alert'
import { Button } from './button'

export function LoadingBlock() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading</span>
      <div className="h-24 animate-pulse rounded-xl bg-slate-200" />
      <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
    </div>
  )
}

export function AsyncContent<T>({ state, children }: { state: AsyncState<T>; children: (data: T) => ReactNode }) {
  if (state.status === 'loading') return <LoadingBlock />
  if (state.status === 'error') {
    return (
      <div className="space-y-3">
        <Alert tone="error">We couldn't load this content. Check your connection and try again.</Alert>
        <Button variant="secondary" onClick={state.retry}>
          Try again
        </Button>
      </div>
    )
  }
  return children(state.data)
}
