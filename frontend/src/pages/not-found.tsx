import { ButtonLink } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" description="The link may be old, or the address may have a typo." />
      <ButtonLink to="/dashboard">Go to dashboard</ButtonLink>
    </>
  )
}

export function NotAllowedPage() {
  return (
    <>
      <PageHeader title="You don't have access to this page" description="Only administrators can open it." />
      <ButtonLink to="/dashboard">Go to dashboard</ButtonLink>
    </>
  )
}
