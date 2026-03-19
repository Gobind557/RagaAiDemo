import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './RequireAuth'
import { AppLayout } from './AppLayout'

const LoginPage = lazy(() => import('../pages/LoginPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'))
const PatientDetailsPage = lazy(() => import('../pages/PatientDetailsPage'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="centeredScreen">
            <div className="spinner" />
            <div style={{ marginTop: 12 }}>Loading module...</div>
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="patients" element={<PatientDetailsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

