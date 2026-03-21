import { NavLink, Outlet } from 'react-router-dom'
import { useAuthStore } from '../features/auth/auth.store'
import { ServiceWorkerNavigateBridge } from '../features/notifications/ServiceWorkerNavigateBridge'
import './AppLayout.css'

export function AppLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const loading = useAuthStore((s) => s.loading)

  return (
    <div className="appShell">
      <ServiceWorkerNavigateBridge />
      <aside className="sidebar">
        <div className="brand">
          <div className="brandMark" />
          <div className="brandText">RagaAi Health</div>
        </div>

        <nav className="nav">
          <NavLink className="navItem" to="/" end>
            Dashboard
          </NavLink>
          <NavLink className="navItem" to="/analytics">
            Analytics
          </NavLink>
          <NavLink className="navItem" to="/patients">
            Patients
          </NavLink>
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbarLeft">
            <div className="topbarTitle">B2B Healthcare SaaS</div>
          </div>
          <div className="topbarRight">
            <div className="userPill" title={user?.email ?? ''}>
              {user?.email ?? 'Signed in'}
            </div>
            <button
              className="btn btnSecondary"
              onClick={() => logout()}
              disabled={loading}
              type="button"
            >
              {loading ? 'Signing out...' : 'Logout'}
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

