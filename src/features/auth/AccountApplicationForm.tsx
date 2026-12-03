import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Field'
import {
  getMyAccountApplication,
  normalizeNigerianPhone,
  sendAccountPhoneCode,
  submitAccountApplication,
  verifyAccountPhoneCode,
} from '../errands/api'
import type { AccountApplicationSummary } from '../errands/api'
import { AccountTypePicker } from './AccountTypePicker'
import type { AccountType } from './AccountTypePicker'
import { accountApplicationSchema } from './schema'
import type { AccountApplicationValues } from './schema'

type UploadName = 'cacDocument' | 'governmentIdDocument' | 'selfie'

function UploadField({
  control,
  name,
  label,
  accept,
  hint,
}: {
  control: Control<AccountApplicationValues>
  name: UploadName
  label: string
  accept: string
  hint: string
}) {
  const id = `kyc-${name}`

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="text-[13px] font-bold text-[#3d4f46]">{label}</label>
          <input
            ref={field.ref}
            id={id}
            name={field.name}
            type="file"
            accept={accept}
            onBlur={field.onBlur}
            onChange={(event) => field.onChange(event.currentTarget.files?.[0])}
            aria-invalid={Boolean(fieldState.error)}
            aria-describedby={`${id}-note`}
            className="min-h-[52px] w-full rounded-2xl border-[1.5px] border-line bg-white px-3 py-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 aria-[invalid=true]:border-danger"
          />
          <p id={`${id}-note`} className={`text-[12.5px] leading-snug ${fieldState.error ? 'font-semibold text-danger' : 'text-muted'}`} role={fieldState.error ? 'alert' : undefined}>
            {fieldState.error?.message ?? hint}
          </p>
        </div>
      )}
    />
  )
}

export function AccountApplicationForm({
  initialAccountType,
  initialFullName,
  onSubmitted,
}: {
  initialAccountType: AccountType
  initialFullName: string
  onSubmitted: (application: AccountApplicationSummary) => void
}) {
  const [phoneCodeSent, setPhoneCodeSent] = useState(false)
  const [verifiedPhone, setVerifiedPhone] = useState('')
  const [phoneCode, setPhoneCode] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [phoneBusy, setPhoneBusy] = useState(false)
  const [failure, setFailure] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<AccountApplicationValues>({
    resolver: zodResolver(accountApplicationSchema),
    shouldUnregister: true,
    defaultValues: {
      accountType: initialAccountType,
      fullName: initialFullName,
      contactPhone: '',
      cacRegistered: false,
    },
  })

  const accountType = useWatch({ control, name: 'accountType' }) ?? initialAccountType
  const contactPhone = useWatch({ control, name: 'contactPhone' }) ?? ''
  const cacRegistered = useWatch({ control, name: 'cacRegistered' }) ?? false
  const phoneIsVerified = Boolean(verifiedPhone) && verifiedPhone === normalizeNigerianPhone(contactPhone)

  async function sendPhoneCode() {
    setPhoneError('')
    setPhoneBusy(true)
    try {
      await sendAccountPhoneCode(contactPhone)
      setPhoneCodeSent(true)
      setVerifiedPhone('')
      setPhoneCode('')
    } catch (cause) {
      setPhoneError(cause instanceof Error ? cause.message : 'Could not send the SMS code. Try again.')
    } finally {
      setPhoneBusy(false)
    }
  }

  async function confirmPhoneCode() {
    setPhoneError('')
    setPhoneBusy(true)
    try {
      await verifyAccountPhoneCode(contactPhone, phoneCode)
      setVerifiedPhone(normalizeNigerianPhone(contactPhone))
      setPhoneCodeSent(false)
    } catch (cause) {
      setPhoneError(cause instanceof Error ? cause.message : 'That code could not be verified. Check it and try again.')
    } finally {
      setPhoneBusy(false)
    }
  }

  async function onSubmit(values: AccountApplicationValues) {
    setFailure('')
    if (values.accountType === 'customer' && !phoneIsVerified) {
      setPhoneError('Verify your phone number with the SMS code before submitting.')
      return
    }

    setSubmitting(true)
    try {
      await submitAccountApplication(values)
      const application = await getMyAccountApplication()
      if (!application) throw new Error('Your application was submitted but its review status could not be loaded.')
      onSubmitted(application)
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : 'Your application could not be submitted. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-extrabold text-brand-900">Complete your KYC</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Submit the details for your account type. OJAH will review your application before account approval.
        </p>
      </div>

      <Controller
        control={control}
        name="accountType"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-bold text-brand-900">Account type</p>
            <AccountTypePicker
              value={field.value}
              initiallyCollapsed
              onChange={(value) => {
                field.onChange(value)
                setValue('cacRegistered', false)
                setPhoneCodeSent(false)
                setVerifiedPhone('')
                setPhoneError('')
              }}
            />
          </div>
        )}
      />
      <Input
        label={accountType === 'business' ? 'Applicant or owner name' : 'Full legal name'}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      {accountType === 'business' && (
        <>
          <Input
            label="Business name"
            autoComplete="organization"
            error={errors.businessName?.message}
            {...register('businessName')}
          />
          <Textarea
            label="Business address"
            autoComplete="street-address"
            error={errors.businessAddress?.message}
            {...register('businessAddress')}
          />
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              className="size-5 accent-brand-900"
              {...register('cacRegistered', {
                onChange: (event) => {
                  if (!event.currentTarget.checked) {
                    setValue('cacRegistrationNumber', '')
                    setValue('cacDocument', undefined)
                  }
                },
              })}
            />
            This business is CAC-registered
          </label>
          {cacRegistered && (
            <>
              <Input
                label="CAC registration number"
                error={errors.cacRegistrationNumber?.message}
                {...register('cacRegistrationNumber')}
              />
              <UploadField
                control={control}
                name="cacDocument"
                label="CAC registration document"
                accept="image/jpeg,image/png,application/pdf"
                hint="Upload a JPG, PNG or PDF, up to 10 MB."
              />
            </>
          )}
          <Input
            label="Owner or director name"
            autoComplete="name"
            error={errors.ownerName?.message}
            {...register('ownerName')}
          />
        </>
      )}

      {accountType !== 'customer' && (
        <>
          <Input
            label="Government ID number"
            error={errors.governmentIdNumber?.message}
            {...register('governmentIdNumber')}
          />
          <UploadField
            control={control}
            name="governmentIdDocument"
            label="Government-issued ID"
            accept="image/jpeg,image/png,application/pdf"
            hint="Upload a JPG, PNG or PDF, up to 10 MB."
          />
          <UploadField
            control={control}
            name="selfie"
            label="Clear selfie"
            accept="image/jpeg,image/png"
            hint="Upload a clear JPG or PNG photo, up to 10 MB."
          />
        </>
      )}

      {accountType === 'runner' && (
        <Textarea
          label="Home address"
          autoComplete="street-address"
          error={errors.homeAddress?.message}
          {...register('homeAddress')}
        />
      )}

      <Input
        label={accountType === 'business' ? 'Business contact phone' : 'Phone number'}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="08012345678 or +2348012345678"
        error={errors.contactPhone?.message}
        {...register('contactPhone', {
          onChange: () => {
            setPhoneCodeSent(false)
            setVerifiedPhone('')
            setPhoneError('')
          },
        })}
      />
      {accountType === 'customer' && (
        <div className="flex flex-col gap-2 rounded-2xl bg-ground p-3.5">
          <p className="text-[13px] leading-snug text-muted">
            Verify this number by SMS. Supabase sends a one-time code to the number you entered.
          </p>
          {phoneIsVerified ? (
            <p role="status" className="text-sm font-bold text-brand-900">Phone number verified.</p>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={!contactPhone || phoneBusy}
                onClick={sendPhoneCode}
              >
                {phoneBusy ? 'Please wait...' : phoneCodeSent ? 'Send a new code' : 'Send SMS code'}
              </Button>
              {phoneCodeSent && (
                <div className="flex flex-col gap-2">
                  <Input
                    label="SMS verification code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={phoneCode}
                    onChange={(event) => setPhoneCode(event.target.value)}
                  />
                  <Button type="button" disabled={!phoneCode.trim() || phoneBusy} onClick={confirmPhoneCode}>
                    Verify phone number
                  </Button>
                </div>
              )}
            </>
          )}
          {phoneError && <p role="alert" className="text-xs font-semibold text-danger">{phoneError}</p>}
        </div>
      )}

      <p className="rounded-2xl bg-accent-100 p-3.5 text-[13px] leading-snug text-brand-900">
        Identity documents are uploaded to private storage for OJAH review. Only send documents requested for your account type.
      </p>
      {failure && <p role="alert" className="text-sm font-semibold text-danger">{failure}</p>}
      <Button type="submit" disabled={submitting || (accountType === 'customer' && !phoneIsVerified)}>
        {submitting ? 'Sending application...' : 'Submit KYC for review'}
      </Button>
    </form>
  )
}
