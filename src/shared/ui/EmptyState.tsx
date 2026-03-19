export function EmptyState({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="emptyState">
      <div className="emptyTitle">{title}</div>
      {description ? <div className="emptyDesc">{description}</div> : null}
    </div>
  )
}

