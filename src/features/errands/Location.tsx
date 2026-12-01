import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { ChoiceGroup } from '../../components/ui/ChoiceGroup'
import { Input } from '../../components/ui/Field'
import { checkServiceZone } from './api'
import { useDraft } from './draft'
import { locationSchema } from './schema'
import type { LocationValues } from './schema'
import { StepShell } from './StepShell'

type Zone = 'idle' | 'checking' | 'in' | 'out'

export function Location() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const [zone, setZone] = useState<Zone>('idle')
  const { register, control, handleSubmit, getValues, formState: { errors } } = useForm<LocationValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: { address: draft.address, landmark: draft.landmark, when: draft.when, whatsapp: draft.whatsapp },
  })

  async function verifyZone() {
    const address = getValues('address')
    if (address.trim().length < 5) return setZone('idle')
    setZone('checking')
    const { inZone } = await checkServiceZone(address)
    setZone(inZone ? 'in' : 'out')
  }

  return (
    <StepShell
      title="Where and when?"
      subtitle="So the right runner can find you."
      cta="Continue"
      busy={zone === 'checking'}
      onSubmit={handleSubmit(async (v) => {
        const { inZone } = await checkServiceZone(v.address)
        if (!inZone) return setZone('out')
        update(v)
        navigate('../review')
      })}
    >
      <Input label="Delivery address" placeholder="Street and area" error={errors.address?.message} {...register('address', { onBlur: verifyZone })} />
      <Input label="Nearest landmark or gate description" placeholder="e.g. opposite the blue gate" error={errors.landmark?.message} {...register('landmark')} />
      <div aria-live="polite">
        {zone === 'in' && (
          <p className="flex items-center gap-2.5 rounded-2xl bg-brand-100 px-3.5 py-3 text-[13px] font-bold text-brand-900">
            <Icon name="check" size={20} />
            This address passes the demo service-area check
          </p>
        )}
        {zone === 'out' && (
          <p role="alert" className="rounded-2xl bg-accent-100 px-3.5 py-3 text-[13px] font-semibold leading-snug text-[#5a2b00]">
            This address does not pass the demo service-area check. Live service zones are not configured yet.
          </p>
        )}
      </div>
      <Controller
        control={control}
        name="when"
        render={({ field }) => (
          <ChoiceGroup
            legend="When"
            value={field.value}
            onChange={field.onChange}
            options={[
              { value: 'asap', label: 'As soon as possible' },
              { value: 'scheduled', label: 'Pick a time' },
            ]}
          />
        )}
      />
      <Input
        label="Your WhatsApp number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+234 ..."
        hint="OJAH may contact you on WhatsApp about this errand. Runners never see your number."
        error={errors.whatsapp?.message}
        {...register('whatsapp')}
      />
    </StepShell>
  )
}
