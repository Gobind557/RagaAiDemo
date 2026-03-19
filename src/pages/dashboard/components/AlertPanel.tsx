import { NotificationTester } from '../../../features/notifications/NotificationTester'
import { SectionHeader } from './SectionHeader'

export function AlertPanel() {
  return (
    <div className="panel alertPanel">
      <SectionHeader title="Live Alerts" subtitle="Service Worker notification demo" />
      <div className="alertPanelBody">
        <NotificationTester />
      </div>
    </div>
  )
}

