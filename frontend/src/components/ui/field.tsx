import { useId, type ComponentProps, type ReactNode } from 'react'

interface FieldProps {
  label: string
  error?: string
  hint?: string
}

function FieldShell({ id, label, error, hint, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      {(error ?? hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? 'font-medium text-red-700' : 'text-slate-600'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

const describe = (id: string, { error, hint }: Omit<FieldProps, 'label'>) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
})

export function TextField({ label, error, hint, ...props }: FieldProps & ComponentProps<'input'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <input className="field" {...describe(id, { error, hint })} {...props} />
    </FieldShell>
  )
}

export function TextAreaField({ label, error, hint, ...props }: FieldProps & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <textarea className="field" {...describe(id, { error, hint })} {...props} />
    </FieldShell>
  )
}

export function SelectField({ label, error, hint, children, ...props }: FieldProps & ComponentProps<'select'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <select className="field" {...describe(id, { error, hint })} {...props}>
        {children}
      </select>
    </FieldShell>
  )
}
