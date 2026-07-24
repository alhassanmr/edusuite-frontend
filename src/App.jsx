import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Auth pages
import LoginPage from './pages/LoginPage'
import SchoolRegistrationPage from './pages/SchoolRegistrationPage'

// Admin pages
import DashboardPage from './pages/DashboardPage'
import StudentsPage from './pages/StudentsPage'
import TeachersPage from './pages/TeachersPage'
import ParentsPage from './pages/ParentsPage'
import ClassesPage from './pages/ClassesPage'
import AttendancePage from './pages/AttendancePage'
import FeesPage from './pages/FeesPage'
import ExamsPage from './pages/ExamsPage'
import NoticesPage from './pages/NoticesPage'
import TimetablePage from './pages/TimetablePage'
import SettingsPage from './pages/SettingsPage'
import UsersPage from './pages/UsersPage'
import PaymentCallbackPage from './pages/PaymentCallbackPage'

// Role portals
import ParentPortal from './pages/portal/ParentPortal'
import StudentPortal from './pages/portal/StudentPortal'
import TeacherPortal from './pages/portal/TeacherPortal'

/** Where each role lands after login */
function homeFor(role) {
  switch (role) {
    case 'PARENT': return '/portal/parent'
    case 'STUDENT': return '/portal/student'
    case 'TEACHER': return '/portal/teacher'
    default: return '/dashboard'
  }
}

function RequireRole({ roles, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return children
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to={homeFor(user.role)} replace />
  return children
}

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={homeFor(user.role)} replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><SchoolRegistrationPage /></PublicRoute>} />

      {/* Payment callback (any authenticated role) */}
      <Route path="/payment/callback" element={<PaymentCallbackPage />} />

      {/* Role portals */}
      <Route path="/portal/parent" element={<RequireRole roles={['PARENT']}><ParentPortal /></RequireRole>} />
      <Route path="/portal/student" element={<RequireRole roles={['STUDENT']}><StudentPortal /></RequireRole>} />
      <Route path="/portal/teacher" element={<RequireRole roles={['TEACHER']}><TeacherPortal /></RequireRole>} />

      {/* Admin (school management) */}
      <Route path="/dashboard" element={<RequireRole roles={['ADMIN']}><DashboardPage /></RequireRole>} />
      <Route path="/students" element={<RequireRole roles={['ADMIN']}><StudentsPage /></RequireRole>} />
      <Route path="/teachers" element={<RequireRole roles={['ADMIN']}><TeachersPage /></RequireRole>} />
      <Route path="/parents" element={<RequireRole roles={['ADMIN']}><ParentsPage /></RequireRole>} />
      <Route path="/classes" element={<RequireRole roles={['ADMIN']}><ClassesPage /></RequireRole>} />
      <Route path="/attendance" element={<RequireRole roles={['ADMIN']}><AttendancePage /></RequireRole>} />
      <Route path="/fees" element={<RequireRole roles={['ADMIN']}><FeesPage /></RequireRole>} />
      <Route path="/exams" element={<RequireRole roles={['ADMIN']}><ExamsPage /></RequireRole>} />
      <Route path="/notices" element={<RequireRole roles={['ADMIN']}><NoticesPage /></RequireRole>} />
      <Route path="/timetable" element={<RequireRole roles={['ADMIN']}><TimetablePage /></RequireRole>} />
      <Route path="/users" element={<RequireRole roles={['ADMIN']}><UsersPage /></RequireRole>} />
      <Route path="/settings" element={<RequireRole roles={['ADMIN']}><SettingsPage /></RequireRole>} />

      {/* Redirects */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}
