import { useId } from 'react'
import type { ComponentProps, ReactNode } from 'react'

type FieldProps = { label: string; hint?: string; error?: string }

const control =
  'w-full rounded-2xl border-[1.5px] border-line bg-white px-4 text-[15px] font-medium text-ink placeholder:text-muted/70 aria-[invalid=true]:border-danger'

function Shell({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold text-[#3d4f46]">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-note`} className="text-[12.5px] leading-snug text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-note`} role="alert" className="text-[12.5px] font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function Input({ label, hint, error, ...rest }: FieldProps & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={hint || error ? `${id}-note` : undefined}
        className={`${control} min-h-[52px]`}
        {...rest}
      />
    </Shell>
  )
}

export function Textarea({ label, hint, error, ...rest }: FieldProps & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        aria-invalid={!!error}
        aria-describedby={hint || error ? `${id}-note` : undefined}
        rows={3}
        className={`${control} resize-none py-3.5`}
        {...rest}
      />
    </Shell>
  )
}
