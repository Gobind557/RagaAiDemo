import { Activity, Clock, ShieldAlert, Users, type LucideIcon } from 'lucide-react'
import { SectionHeader } from './dashboard/components/SectionHeader'
import { ActivityItem, type ActivityItemData } from './dashboard/components/ActivityItem'
import { DashboardKpiCard, type DashboardKpiTrend } from './dashboard/components/DashboardKpiCard'
import { AlertPanel } from './dashboard/components/AlertPanel'

const kpis: Array<{
  id: string
  label: string
  value: string
  icon: LucideIcon
  trend: DashboardKpiTrend
  vsText: string
}> = [
  {
    id: 'active-patients',
    label: 'Active Patients',
    value: '312',
    icon: Users,
    trend: { value: '+4.1% WoW', direction: 'up', tone: 'good' },
    vsText: 'vs last week',
  },
  {
    id: 'care-plans',
    label: 'Open Care Plans',
    value: '68',
    icon: Activity,
    trend: { value: '+6% 30d', direction: 'up', tone: 'good' },
    vsText: 'vs last week',
  },
  {
    id: 'response-time',
    label: 'Avg Response Time',
    value: '2h 14m',
    icon: Clock,
    trend: { value: '-18m', direction: 'down', tone: 'good' },
    vsText: 'vs last week',
  },
  {
    id: 'critical-alerts',
    label: 'Critical Alerts',
    value: '3',
    icon: ShieldAlert,
    trend: { value: '+1 since yesterday', direction: 'up', tone: 'bad' },
    vsText: 'vs last week',
  },
]

const activityItems: ActivityItemData[] = [
  {
    id: 'a1',
    initials: 'JW',
    name: 'James Wilson',
    condition: 'COPD Exacerbation',
    action: 'Admitted',
    timestamp: '18m ago',
    risk: 'high',
    statusLabel: 'Admitted',
    statusTone: 'bad',
  },
  {
    id: 'a2',
    initials: 'EP',
    name: 'Ethan Patel',
    condition: 'Hypertension',
    action: 'Re-custed',
    timestamp: '45m ago',
    risk: 'moderate',
    statusLabel: 'Admitted',
    statusTone: 'warn',
  },
  {
    id: 'a3',
    initials: 'OD',
    name: 'Olivia Davis',
    condition: 'Care Plan updated',
    action: 'Care Plan',
    timestamp: '2h ago',
    risk: 'low',
    statusLabel: 'Admitted',
    statusTone: 'good',
  },
  {
    id: 'a4',
    initials: 'NJ',
    name: 'Noah Johnson',
    condition: 'Discharge checklist',
    action: 'Completed',
    timestamp: 'Yesterday',
    risk: 'moderate',
    statusLabel: 'Admitted',
    statusTone: 'warn',
  },
]

export default function DashboardPage() {
  return (
    <div className="dashboardPage">
      <SectionHeader
        title="Healthcare Operations"
        subtitle="B2B dashboard view: patient workflow, alerts, and analytics in one place."
      />

      <div className="dashboardKpiGrid dashboardKpiGrid4">
        {kpis.map((k) => (
          <DashboardKpiCard
            key={k.id}
            icon={k.icon}
            label={k.label}
            value={k.value}
            trend={k.trend}
            vsText={k.vsText}
          />
        ))}
      </div>

      <div className="dashboardMainGrid">
        <div className="panel activityPanel">
          <div className="activityPanelHeader">
            <div className="activityPanelTitle">Activity Feed</div>
            <div className="activityPanelSubtitle">Operation events and workflow outcomes.</div>
          </div>

          <div className="activityList" role="list" aria-label="Activity feed">
            {activityItems.map((item) => (
              <ActivityItem key={item.id} item={item} />
            ))}
          </div>
        </div>

        <AlertPanel />
      </div>
    </div>
  )
}

