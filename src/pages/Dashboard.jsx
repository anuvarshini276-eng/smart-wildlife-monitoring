import LatestDetection from '../components/LatestDetection'
import RecentDetections from '../components/RecentDetections'
import StatusCard from '../components/StatusCard'
import SystemStatus from '../components/SystemStatus'
import { useMonitoring } from '../hooks/useMonitoring'

export default function Dashboard() {
  const { dashboardStats, currentDetection, history, systemStatus } = useMonitoring()
  const latest = currentDetection || history[0]
  return <div><div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-forest-600">Monitoring overview</p><h1 className="text-3xl font-bold tracking-tight">Dashboard</h1><p className="mt-2 text-sm text-slate-500 sm:text-base">Shared overview of mock wildlife monitoring and simulation activity.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{dashboardStats.map((stat) => <StatusCard key={stat.label} {...stat} />)}</div><div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.4fr]"><SystemStatus status={systemStatus} /><LatestDetection detection={latest} /></div><div className="mt-6"><RecentDetections detections={history.slice(0, 5)} /></div></div>
}
