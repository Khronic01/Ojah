import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'soft'
  size?: 'md' | 'sm'
}

const variants = {
  primary: 'bg-accent text-ink font-extrabold',
  secondary: 'bg-white border-[1.5px] border-line text-ink font-bold',
  soft: 'bg-brand-100 text-brand-900 font-bold',
}

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...rest }: Props) {
  const sizing = size === 'md' ? 'min-h-14 w-full rounded-2xl text-base' : 'min-h-11 rounded-xl px-4 text-sm'
  return (
    <button
      type={type}
      className={`${sizing} ${variants[variant]} transition-opacity disabled:opacity-60 ${className}`}
      {...rest}
    />
  )
}
