import { useEffect, type ReactNode } from 'react'

export function PageHeader({ title, description, aside }: { title: string; description?: string; aside?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | CloudCareer AI`
  }, [title])

  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{description}</p>}
      </div>
      {aside}
    </header>
  )
}
