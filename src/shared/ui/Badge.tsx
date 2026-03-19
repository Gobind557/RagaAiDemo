import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'good' | 'warn' | 'bad'

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: BadgeTone
  children: ReactNode
}) {
  return <span className={`badge badge_${tone}`}>{children}</span>
}

