import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'gold' | 'ghost' | 'danger'
}

const tones: Record<NonNullable<ButtonProps['tone']>, string> = {
  gold: 'bg-gold text-ink hover:brightness-110',
  ghost: 'bg-transparent text-parchment ring-1 ring-gold/40 hover:ring-gold',
  danger: 'bg-transparent text-rose-300 ring-1 ring-rose-400/40 hover:ring-rose-300',
}

export function Button({
  tone = 'gold',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`press px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
      {...props}
    />
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
        {label}
      </span>
      {children}
    </label>
  )
}
