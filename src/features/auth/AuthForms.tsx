import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { signInWithEmail, signUpWithEmail } from '../errands/api'
import { AccountTypePicker } from './AccountTypePicker'
import type { AccountType } from './AccountTypePicker'
import { signInSchema, signUpSchema } from './schema'
import type { SignInValues, SignUpValues } from './schema'

export type AuthResult = {
  action: 'sign-in' | 'sign-up'
  success: boolean
  message: string
}

type AuthFormProps = {
  disabled: boolean
  onResult: (result: AuthResult) => void
}

export function SignInForm({ disabled, onResult }: AuthFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        try {
          await signInWithEmail(values.email, values.password)
          onResult({ action: 'sign-in', success: true, message: 'You are signed in.' })
        } catch (cause) {
          onResult({
            action: 'sign-in',
            success: false,
            message: cause instanceof Error ? cause.message : 'Check your details and try again.',
          })
        }
      })}
      className="mt-5 flex flex-col gap-4"
    >
      <fieldset disabled={disabled || isSubmitting} className="flex flex-col gap-4 disabled:opacity-60">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit">{isSubmitting ? 'Please wait...' : 'Sign in'}</Button>
      </fieldset>
      <Link
        to="/account/reset-password"
        className="flex min-h-11 items-center justify-center text-sm font-bold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
      >
        Forgot your password?
      </Link>
    </form>
  )
}

export function SignUpForm({ disabled, onResult }: AuthFormProps) {
  const [selectedAccountType, setSelectedAccountType] = useState<AccountType | null>(null)
  const { register, control, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting } } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', email: '', password: '', accountType: 'customer' },
  })

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        if (!selectedAccountType) {
          setError('accountType', { type: 'required', message: 'Choose an account type.' })
          return
        }

        try {
          const { session } = await signUpWithEmail(
            values.fullName,
            values.email,
            values.password,
            selectedAccountType,
          )
          onResult({
            action: 'sign-up',
            success: true,
            message: session
              ? 'Your account is created. Complete your KYC details to send your application for OJAH review.'
              : 'Check your email to confirm your address. Then sign in to complete your KYC details and send your application for OJAH review.',
          })
        } catch (cause) {
          onResult({
            action: 'sign-up',
            success: false,
            message: cause instanceof Error ? cause.message : 'Check your details and try again.',
          })
        }
      })}
      className="mt-5 flex flex-col gap-4"
    >
      <fieldset disabled={disabled || isSubmitting} className="flex flex-col gap-4 disabled:opacity-60">
        <Controller
          control={control}
          name="accountType"
          render={({ field }) => (
            <div className="flex flex-col gap-1.5">
              <p className="text-[13px] font-bold text-brand-900">Choose an account type</p>
              <AccountTypePicker
                value={selectedAccountType}
                error={errors.accountType?.message}
                onChange={(value) => {
                  setSelectedAccountType(value)
                  clearErrors('accountType')
                  field.onChange(value)
                }}
              />
            </div>
          )}
        />
        {selectedAccountType && (
          <>
            <p className="-mt-2 text-[12.5px] leading-snug text-muted">
              Gmail works with email and password. Google sign-in isn’t enabled.
            </p>
            <Input
              label="Full name"
              autoComplete="name"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              hint="Use an email address you can verify."
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="Use at least 8 characters."
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit">{isSubmitting ? 'Please wait...' : 'Create account'}</Button>
          </>
        )}
      </fieldset>
    </form>
  )
}
