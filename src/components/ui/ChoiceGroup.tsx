import { useId } from 'react'

type Option<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  legend: string
  value: T | ''
  onChange: (value: T) => void
  options: Option<T>[]
  /** Chips wrap and fill green when chosen; segments share one row and are tinted. */
  variant?: 'chip' | 'segment'
}

/** Accessible single-choice control built on real radio inputs. */
export function ChoiceGroup<T extends string>({ legend, value, onChange, options, variant = 'segment' }: Props<T>) {
  const name = useId()
  const layout = variant === 'chip' ? 'flex flex-wrap gap-2' : 'flex gap-2'
  const item =
    variant === 'chip'
      ? 'min-h-11 rounded-full px-4 has-checked:border-brand-900 has-checked:bg-brand-900 has-checked:text-white'
      : 'min-h-[52px] flex-1 rounded-2xl px-2 has-checked:border-brand-900 has-checked:bg-brand-100 has-checked:text-brand-900'
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className={variant === 'chip' ? 'sr-only' : 'mb-1.5 text-[13px] font-bold text-[#3d4f46]'}>{legend}</legend>
      <div className={layout}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center justify-center border-[1.5px] border-line bg-white text-center text-[13.5px] font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-900 ${item}`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
