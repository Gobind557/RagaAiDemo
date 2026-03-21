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

      <div className="activityMain">
        <div className="activityName">{item.name}</div>
        <div className="activityCondition">{item.condition}</div>
        <div className="activityActionRow">
          <span className="activityAction">{item.action}</span>
        </div>
      </div>

      <div className="activityStatus">
        <span className={`statusPill status_${item.statusTone}`}>{item.statusLabel}</span>
      </div>

      <div className="activityRight">
        <span className="activityTimestamp">{item.timestamp}</span>
        <RiskBadge risk={item.risk} />
      </div>
    </div>
  )
}

