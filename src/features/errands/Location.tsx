import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { ChoiceGroup } from '../../components/ui/ChoiceGroup'
import { Input } from '../../components/ui/Field'
import { useAuth } from '../auth/AuthContext'
import { getMyAccountApplication } from './api'
import type { AccountApplicationSummary } from './api'
import { useDraft } from './draft'
import { locationSchema } from './schema'
import type { LocationValues } from './schema'
import { StepShell } from './StepShell'

export function Location() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const { session } = useAuth()
  const [accountState, setAccountState] = useState<{
    userId: string
    application: AccountApplicationSummary | null
    error: string
  } | null>(null)
  const userId = session?.user.id
  const currentAccountState = userId && accountState?.userId === userId ? accountState : null
  const contactPhone = currentAccountState?.application?.contact_phone ?? ''
  const accountLoading = Boolean(userId && !currentAccountState)
  const { register, control, handleSubmit, formState: { errors } } = useForm<LocationValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: { address: draft.address, landmark: draft.landmark, when: draft.when, scheduledFor: draft.scheduledFor },
  })
  const [localNow] = useState(() => {
    const now = new Date(Date.now() + 60 * 60 * 1000)
    return now.toISOString().slice(0, 16)
  })

  useEffect(() => {
    let active = true
    if (!userId) return () => { active = false }

    getMyAccountApplication()
      .then((application) => {
        if (active) setAccountState({ userId, application, error: '' })
      })
      .catch((cause: unknown) => {
        if (active) setAccountState({
          userId,
          application: null,
          error: cause instanceof Error ? cause.message : 'Could not load your verified phone number.',
        })
      })

    return () => { active = false }
  }, [userId])

  return (
    <StepShell
      title="Where and when?"
      subtitle="So the right runner can find you."
      cta="Continue"
      busy={accountLoading}
      disabled={Boolean(currentAccountState?.error) || (!accountLoading && !contactPhone)}
      onSubmit={handleSubmit((v) => {
        update(v)
        navigate('../review')
      })}
    >
      <Input label="Delivery address" placeholder="Street and area" error={errors.address?.message} {...register('address')} />
      <Input label="Nearest landmark or gate description" placeholder="e.g. opposite the blue gate" error={errors.landmark?.message} {...register('landmark')} />
      <p role="status" className="rounded-2xl bg-accent-100 px-3.5 py-3 text-[13px] font-semibold leading-snug text-brand-900">
        OJAH operations will check this address for service-zone eligibility after you submit. Your request will not be sent to a runner until the zone is confirmed.
      </p>
      <Controller
        control={control}
        name="when"
        render={({ field }) => (
          <>
            <ChoiceGroup
              legend="When"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'asap', label: 'As soon as possible' },
                { value: 'scheduled', label: 'Pick a time' },
              ]}
            />
            {field.value === 'scheduled' && (
              <Input
                label="Choose a date and time"
                type="datetime-local"
                min={localNow}
                error={errors.scheduledFor?.message}
                {...register('scheduledFor')}
              />
            )}
          </>
        )}
      />
      <p
        role={currentAccountState?.error ? 'alert' : 'status'}
        className={`rounded-2xl px-3.5 py-3 text-[13px] font-semibold leading-snug ${
          currentAccountState?.error ? 'bg-accent-100 text-danger' : 'bg-brand-100 text-brand-900'
        }`}
      >
        {currentAccountState?.error
          ? currentAccountState.error
          : accountLoading
            ? 'Loading your verified contact number…'
            : `OJAH may contact you on WhatsApp at ${contactPhone} about this errand. Runners never see your number. OJAH contact: [OJAH WHATSAPP NUMBER].`}
      </p>
    </StepShell>
  )
}
