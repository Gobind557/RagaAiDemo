import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary'
  className?: string
}

export function Button({
  children,
  onClick,
  disabled,
  type = 'button',
  variant = 'primary',
  className = '',
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn ${variant === 'primary' ? 'btnPrimary' : 'btnSecondary'} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

