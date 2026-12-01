import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { signInWithEmail, signUpWithEmail } from '../errands/api'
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
    </form>
  )
}

export function SignUpForm({ disabled, onResult }: AuthFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  })

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        try {
          const { session } = await signUpWithEmail(values.fullName, values.email, values.password)
          onResult({
            action: 'sign-up',
            success: true,
            message: session
              ? 'Your account is ready.'
              : 'Check your email to confirm your address before signing in.',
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
      </fieldset>
    </form>
  )
}
