import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

/** Shown when a page crashes, or when its chunk is gone after a new release. */
export function RouteError() {
  return (
    <main className="mx-auto max-w-lg px-6 py-20">
      <PageHeader title="This page didn't load" description="Reload to get the latest version. Your saved progress is not affected." />
      <Button onClick={() => window.location.reload()}>Reload page</Button>
    </main>
  )
}
