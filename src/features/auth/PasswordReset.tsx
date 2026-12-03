import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { requestPasswordReset, updatePassword } from '../errands/api'
import { useAuth } from './AuthContext'
import { passwordResetRequestSchema, passwordUpdateSchema } from './schema'
import type { PasswordResetRequestValues, PasswordUpdateValues } from './schema'

export function PasswordReset() {
  const { configured, configurationError, loading, session, passwordRecovery, clearPasswordRecovery } = useAuth()
  const [requestNotice, setRequestNotice] = useState('')
  const [requestFailure, setRequestFailure] = useState('')
  const [updateFailure, setUpdateFailure] = useState('')
  const [passwordUpdated, setPasswordUpdated] = useState(false)
  const requestForm = useForm<PasswordResetRequestValues>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: '' },
  })
  const updateForm = useForm<PasswordUpdateValues>({
    resolver: zodResolver(passwordUpdateSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  if (loading) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] items-center justify-center bg-ground px-5">
        <p role="status" className="text-sm font-semibold text-muted">Checking your recovery link…</p>
      </main>
    )
  }

  if (!configured) {
    return (
      <ResetPanel title="Password recovery is unavailable">
        <p role="alert" className="text-sm leading-relaxed text-danger">
          {configurationError || 'Account access is not configured for this app.'}
        </p>
        <BackToAccount />
      </ResetPanel>
    )
  }

  if (passwordUpdated) {
    return (
      <ResetPanel title="Password updated">
        <p role="status" className="text-sm leading-relaxed text-muted">
          Your password has been changed. This browser remains signed in; use your new password the next time you sign in.
        </p>
        <BackToAccount />
      </ResetPanel>
    )
  }

  if (session && passwordRecovery) {
    return (
      <ResetPanel title="Choose a new password">
        <p className="text-sm leading-relaxed text-muted">Use at least 8 characters and enter it the same way twice.</p>
        <form
          onSubmit={updateForm.handleSubmit(async (values) => {
            setUpdateFailure('')
            try {
              await updatePassword(values.password)
              clearPasswordRecovery()
              setPasswordUpdated(true)
            } catch (cause) {
              setUpdateFailure(cause instanceof Error ? cause.message : 'Your password could not be updated. Try again.')
            }
          })}
          className="flex flex-col gap-4"
        >
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            error={updateForm.formState.errors.password?.message}
            {...updateForm.register('password')}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={updateForm.formState.errors.confirmPassword?.message}
            {...updateForm.register('confirmPassword')}
          />
          {updateFailure && <p role="alert" className="text-sm font-semibold text-danger">{updateFailure}</p>}
          <Button type="submit" disabled={updateForm.formState.isSubmitting}>
            {updateForm.formState.isSubmitting ? 'Updating password…' : 'Update password'}
          </Button>
        </form>
      </ResetPanel>
    )
  }

  return (
    <ResetPanel title="Reset your password">
      <p className="text-sm leading-relaxed text-muted">
        Enter the email address on your account. If it exists, we’ll send a link to choose a new password. If a link did not open the password form, request a fresh one below.
      </p>
      <form
        onSubmit={requestForm.handleSubmit(async (values) => {
          setRequestNotice('')
          setRequestFailure('')
          try {
            await requestPasswordReset(values.email)
            setRequestNotice('If an account exists for this address, a reset email has been requested. Check your inbox and spam folder.')
          } catch (cause) {
            setRequestFailure(cause instanceof Error ? cause.message : 'We could not request a reset email. Try again.')
          }
        })}
        className="flex flex-col gap-4"
      >
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          error={requestForm.formState.errors.email?.message}
          {...requestForm.register('email')}
        />
        {requestFailure && <p role="alert" className="text-sm font-semibold text-danger">{requestFailure}</p>}
        {requestNotice && <p role="status" className="rounded-2xl bg-brand-100 p-3.5 text-sm leading-relaxed text-brand-900">{requestNotice}</p>}
        <Button type="submit" disabled={requestForm.formState.isSubmitting}>
          {requestForm.formState.isSubmitting ? 'Sending request…' : 'Send reset link'}
        </Button>
      </form>
      <BackToAccount />
    </ResetPanel>
  )
}

function ResetPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] items-center justify-center bg-ground px-5 py-8">
      <section className="w-full rounded-3xl border-[1.5px] border-line bg-white p-5 shadow-sm sm:p-7">
        <Link to="/" className="text-sm font-extrabold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900">
          OJAH
        </Link>
        <h1 className="mt-5 text-2xl font-extrabold text-brand-900">{title}</h1>
        <div className="mt-3 flex flex-col gap-4">{children}</div>
      </section>
    </main>
  )
}

function BackToAccount() {
  return (
    <Link
      to="/account"
      className="flex min-h-11 items-center justify-center text-sm font-bold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
    >
      Back to account
    </Link>
  )
}
