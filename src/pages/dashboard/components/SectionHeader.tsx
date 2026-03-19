import type { ReactNode } from 'react'

export function SectionHeader({
  title,
  subtitle,
  right,
}: {
  title: ReactNode
  subtitle?: ReactNode
  right?: ReactNode
}) {
  return (
    <div className="sectionHeader">
      <div className="sectionHeaderLeft">
        <div className="sectionHeaderTitle">{title}</div>
        {subtitle ? <div className="sectionHeaderSubtitle">{subtitle}</div> : null}
      </div>
      {right ? <div className="sectionHeaderRight">{right}</div> : null}
    </div>
  )
}

