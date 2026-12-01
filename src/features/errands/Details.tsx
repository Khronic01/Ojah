import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { ChoiceGroup } from '../../components/ui/ChoiceGroup'
import { Input, Textarea } from '../../components/ui/Field'
import { useDraft } from './draft'
import { detailsSchema } from './schema'
import type { DetailsValues } from './schema'
import { StepShell } from './StepShell'
import { categoryLabels, substitutionLabels } from './types'
import type { Category, Substitution } from './types'

const categoryOptions = (Object.keys(categoryLabels) as Category[]).map((v) => ({ value: v, label: categoryLabels[v] }))
const subOptions = (Object.keys(substitutionLabels) as Substitution[]).map((v) => ({ value: v, label: substitutionLabels[v] }))

export function Details() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const { register, control, handleSubmit, formState: { errors } } = useForm<DetailsValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      category: draft.category,
      description: draft.description,
      shop: draft.shop,
      budget: draft.budget,
      substitution: draft.substitution,
    },
  })

  return (
    <StepShell
      title="What do you need?"
      subtitle="Tell us the task. You can edit everything before sending."
      cta="Continue"
      onSubmit={handleSubmit((v) => {
        update(v)
        navigate('../location')
      })}
    >
      <Controller
        control={control}
        name="category"
        render={({ field }) => <ChoiceGroup variant="chip" legend="Errand type" value={field.value} onChange={field.onChange} options={categoryOptions} />}
      />
      <Textarea label="What should we get?" error={errors.description?.message} {...register('description')} />
      <Input label="Where from? (market or shop)" placeholder="Name of market or shop" {...register('shop')} />
      <Input label="Budget for the goods (₦)" inputMode="numeric" placeholder="Amount in naira" error={errors.budget?.message} {...register('budget')} />
      <Controller
        control={control}
        name="substitution"
        render={({ field }) => <ChoiceGroup legend="If an item is unavailable" value={field.value} onChange={field.onChange} options={subOptions} />}
      />
    </StepShell>
  )
}
