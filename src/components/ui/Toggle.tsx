import type { ButtonHTMLAttributes } from 'react'

export type ToggleProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange'
> & {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  className = '',
  ...props
}: ToggleProps) {
  return (
    <button
      {...props}
      type={props.type ?? 'button'}
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-11 w-14 shrink-0 cursor-pointer items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-full border transition-colors ${
          checked ? 'border-accent bg-accent' : 'border-line bg-surface-2'
        }`}
      />
      <span
        aria-hidden="true"
        className={`relative z-10 ml-1 size-6 rounded-full bg-fg transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
