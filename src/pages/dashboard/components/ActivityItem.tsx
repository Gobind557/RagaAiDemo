export type ActivityItemData = {
  id: string
  initials: string
  name: string
  condition: string
  action: string
  timestamp: string
  risk: 'high' | 'moderate' | 'low'
  statusLabel: string
  statusTone: 'good' | 'warn' | 'bad'
}

function RiskBadge({ risk }: { risk: ActivityItemData['risk'] }) {
  return <span className={`riskBadge risk_${risk}`}>{risk}</span>
}

export function ActivityItem({ item }: { item: ActivityItemData }) {
  return (
    <div className="activityItem" role="listitem">
      <div className={`activityAvatar activityAvatar_${item.risk}`} aria-hidden="true">
        {item.initials}
      </div>

      <div className="activityBody">
        <div className="activityLine1">
          <div className="activityName">{item.name}</div>
        </div>

        <div className="activityCondition">{item.condition}</div>

        <div className="activityLine2">
          <span className="activityAction">{item.action}</span>
          <span className={`statusPill status_${item.statusTone}`}>{item.statusLabel}</span>
          <span className="activityTimestamp">{item.timestamp}</span>
          <RiskBadge risk={item.risk} />
        </div>
      </div>
    </div>
  )
}

