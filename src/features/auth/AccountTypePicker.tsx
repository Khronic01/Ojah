import { useId, useState } from 'react'
import { Icon } from '../../components/Icon'

export type AccountType = 'customer' | 'business' | 'runner'

const accountTypes: AccountType[] = ['customer', 'business', 'runner']

const options: Record<AccountType, { label: string; description: string; icon: 'user' | 'briefcase' | 'package' }> = {
  customer: { label: 'Customer', description: 'Request errands after account approval.', icon: 'user' },
  business: { label: 'Vendor / business', description: 'Apply for a business account.', icon: 'briefcase' },
  runner: { label: 'Runner', description: 'Apply to take on OJAH errands.', icon: 'package' },
}

function CardContent({ accountType, selected }: { accountType: AccountType; selected: boolean }) {
  const option = options[accountType]

  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
        selected ? 'bg-white text-brand-900' : 'bg-brand-100 text-brand-900'
      }`}>
        <Icon name={option.icon} size={21} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-sm font-extrabold text-ink">{option.label}</span>
        <span className="mt-0.5 block text-xs leading-snug text-muted">{option.description}</span>
      </span>
    </span>
  )
}

export function AccountTypePicker({
  value,
  onChange,
  error,
  initiallyCollapsed = false,
}: {
  value: AccountType | null
  onChange: (value: AccountType) => void
  error?: string
  initiallyCollapsed?: boolean
}) {
  const radioName = useId()
  const [isChoosing, setIsChoosing] = useState(!initiallyCollapsed)

  return (
    <div className="flex flex-col gap-2">
      {value && !isChoosing ? (
        <div className="flex items-stretch gap-2">
          <div className="flex min-h-[76px] flex-1 items-center rounded-2xl border-[1.5px] border-brand-900 bg-brand-100 p-3">
            <CardContent accountType={value} selected />
          </div>
          <button
            type="button"
            onClick={() => setIsChoosing(true)}
            className="flex min-h-11 shrink-0 items-center self-center rounded-xl border-[1.5px] border-line bg-white px-3 text-xs font-bold text-brand-900 transition-colors hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
          >
            Change
          </button>
        </div>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Choose an account type</legend>
          <div className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-3">
            {accountTypes.map((accountType) => (
              <label
                key={accountType}
                className="flex min-h-[76px] cursor-pointer items-center rounded-2xl border-[1.5px] border-line bg-white p-3 transition-colors has-checked:border-brand-900 has-checked:bg-brand-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-900"
              >
                <input
                  type="radio"
                  name={radioName}
                  value={accountType}
                  checked={value === accountType}
                  onChange={() => {
                    onChange(accountType)
                    setIsChoosing(false)
                  }}
                  className="sr-only"
                />
                <CardContent accountType={accountType} selected={value === accountType} />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error && <p role="alert" className="text-[12.5px] font-semibold text-danger">{error}</p>}
    </div>
  )
}
