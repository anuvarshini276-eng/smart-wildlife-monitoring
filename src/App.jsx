import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import LiveMonitoring from './pages/LiveMonitoring'
import History from './pages/History'
import Analytics from './pages/Analytics'
import Alerts from './pages/Alerts'
import Animals from './pages/Animals'
import Settings from './pages/Settings'
import Login from './pages/Login'
import { useAuth } from './hooks/useAuth'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { operator, logout } = useAuth()

  if (!operator) return <Routes><Route path="/login" element={<Login />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>

  return <div className="min-h-screen bg-stone-50 text-slate-900">
    <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <div className="lg:pl-72"><Navbar onMenuClick={() => setSidebarOpen(true)} operator={operator} onLogout={logout} />
      <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8"><Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/" element={<Dashboard />} /><Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="/live" element={<LiveMonitoring />} /><Route path="/history" element={<History />} />
        <Route path="/analytics" element={<Analytics />} /><Route path="/alerts" element={<Alerts />} />
        <Route path="/animals" element={<Animals />} /><Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></main>
    </div>
  </div>
}
export default App
