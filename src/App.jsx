import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/landing/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import { useAuth } from './context/AuthContext'
import UserLayout from './layouts/UserLayout'
import Overview from './pages/user/Overview'
import PhasePending from './pages/user/PhasePending'
import PropertiesPage from './pages/user/PropertiesPage'
import PropertyDetail from './pages/user/PropertyDetail'
import DocumentsPage from './pages/user/DocumentsPage'
import AnalysisPage from './pages/user/AnalysisPage'
import VerificationPage from './pages/user/VerificationPage'
import SharingPage from './pages/user/SharingPage'
import ActivityPage from './pages/user/ActivityPage'
import SettingsPage from './pages/user/SettingsPage'
import SharedViewPage from './pages/sharing/SharedViewPage'

// Temporary landing spot until Phase 3 (user dashboard) and Phase 7 (admin dashboard).
function AdminPending({ area }) {
  const { user, logout } = useAuth()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-semibold">Signed in as {user?.name}</h1>
      <p className="max-w-md text-espresso">The {area} dashboard is built in the next phase. Authentication and routing are working.</p>
      <button className="btn-outline" onClick={logout}>Sign out</button>
    </div>
  )
}
function Protected({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/share/:token" element={<SharedViewPage />} />
      <Route path="/app" element={<Protected role="user"><UserLayout /></Protected>}>
        <Route index element={<Overview />} />
        <Route path="properties" element={<PropertiesPage />} />
        <Route path="properties/:id" element={<PropertyDetail />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="analysis" element={<AnalysisPage />} />
        <Route path="verification" element={<VerificationPage />} />
        <Route path="sharing" element={<SharingPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<PhasePending />} />
      </Route>
      <Route path="/admin/*" element={<Protected role="admin"><AdminPending area="admin" /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
