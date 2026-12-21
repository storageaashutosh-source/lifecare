import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import YouthCare from './pages/YouthCare'
import ElderCare from './pages/ElderCare'
import ConditionCare from './pages/ConditionCare'
import GeneralCare from './pages/GeneralCare'
import Assistant from './pages/Assistant'
import Documents from './pages/Documents'
import Directory from './pages/Directory'
import Profile from './pages/Profile'
import ReportAccess from './pages/ReportAccess'
import { useAuth } from './context/AuthContext'

function Protected({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/onboarding" element={<Protected><Onboarding /></Protected>} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/youth" element={<Protected><YouthCare /></Protected>} />
          <Route path="/elder" element={<Protected><ElderCare /></Protected>} />
          <Route path="/condition" element={<Protected><ConditionCare /></Protected>} />
          <Route path="/general" element={<Protected><GeneralCare /></Protected>} />
          <Route path="/assistant" element={<Protected><Assistant /></Protected>} />
          <Route path="/documents" element={<Protected><Documents /></Protected>} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/report-access" element={<ReportAccess />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
