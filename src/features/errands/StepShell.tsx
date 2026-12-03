import type { FormEventHandler, ReactNode } from 'react'
import { Button } from '../../components/ui/Button'

type Props = {
  title: string
  subtitle: string
  cta: string
  busy?: boolean
  disabled?: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
}

/** Shared frame for the three request steps: heading, fields, and a pinned primary action. */
export function StepShell({ title, subtitle, cta, busy, disabled, onSubmit, children }: Props) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-5 pt-5">
      <p className="rounded-xl bg-accent-100 px-3 py-2.5 text-xs font-semibold leading-snug text-[#5a2b00]">
        Test project: requests are saved to Supabase. OJAH operations are not connected yet.
      </p>
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-[13px] leading-snug text-muted">{subtitle}</p>
      </div>
      {children}
      <div className="sticky bottom-0 -mx-5 mt-auto bg-gradient-to-t from-ground from-70% to-transparent px-5 pt-6 pb-6">
        <Button type="submit" disabled={busy || disabled}>
          {busy ? 'Please wait...' : cta}
        </Button>
      </div>
    </form>
  )
}
