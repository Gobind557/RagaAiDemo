import { NotificationTester } from '../../../features/notifications/NotificationTester'


export function AlertPanel() {
  return (
    <div className="panel alertPanel">

      <div className="alertPanelBody">
        <NotificationTester />
      </div>
    </div>
  )
}

