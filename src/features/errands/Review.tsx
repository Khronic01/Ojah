import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { submitErrand } from './api'
import { useDraft } from './draft'
import { reviewSchema } from './schema'
import type { ReviewValues } from './schema'
import { StepShell } from './StepShell'
import { categoryLabels, substitutionLabels } from './types'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-bold">{value || 'Not provided'}</dd>
    </div>
  )
}

export function Review() {
  const { draft, clear } = useDraft()
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { acceptedTerms: false },
  })

  return (
    <StepShell
      title="Check your request"
      subtitle="Make sure everything is right."
      cta="Submit request"
      busy={isSubmitting}
      onSubmit={handleSubmit(async ({ acceptedTerms }) => {
        setFailure('')
        try {
          const { reference } = await submitErrand(draft, acceptedTerms)
          clear()
          navigate('../sent', { state: { reference }, replace: true })
        } catch (cause) {
          setFailure(cause instanceof Error ? cause.message : 'We could not save your request. Check your connection and try again.')
        }
      })}
    >
      <section className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-line bg-white p-4" aria-label="Request summary">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold">{categoryLabels[draft.category]} errand</h2>
          <Link to="../details" className="flex min-h-11 items-center rounded-xl bg-brand-100 px-4 text-[13px] font-bold text-brand-900">Edit</Link>
        </div>
        <dl className="flex flex-col gap-3">
          <Row label="Items" value={draft.description} />
          <Row label="From" value={draft.shop} />
          <Row label="Budget" value={draft.budget ? `₦${Number(draft.budget).toLocaleString('en-NG')}` : ''} />
          <Row label="If unavailable" value={substitutionLabels[draft.substitution]} />
          <Row label="Deliver to" value={`${draft.address}, near ${draft.landmark}`} />
          <Row
            label="When"
            value={draft.when === 'asap'
              ? 'As soon as possible'
              : draft.scheduledFor
                ? new Date(`${draft.scheduledFor}:00+01:00`).toLocaleString('en-NG', {
                    timeZone: 'Africa/Lagos',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Scheduled time not set'}
          />
        </dl>
      </section>
      <p className="rounded-2xl bg-accent-100 p-3.5 text-[13px] leading-snug text-[#5a2b00]">
        <b>Nothing is charged yet.</b> After we review your request, you get a quote with the service fee and delivery fee shown separately. You pay only after you approve it.
      </p>
      <div>
        <label className="flex items-start gap-3 text-[13px] leading-snug text-[#3d4f46]">
          <input type="checkbox" className="size-6 shrink-0 accent-brand-900" {...register('acceptedTerms')} />
          I have read the service terms and the list of tasks OJAH cannot do.
        </label>
        {errors.acceptedTerms && <p role="alert" className="mt-1.5 text-[12.5px] font-semibold text-danger">{errors.acceptedTerms.message}</p>}
      </div>
      {failure && <p role="alert" className="text-sm font-semibold text-danger">{failure}</p>}
    </StepShell>
  )
}
