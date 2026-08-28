import { BarChart3, Bell, Binoculars, History, LayoutDashboard, PawPrint, Settings, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
const links = [
  ['/', 'Dashboard', LayoutDashboard], ['/live', 'Live Monitoring', Binoculars], ['/history', 'Detection History', History],
  ['/analytics', 'Analytics', BarChart3], ['/alerts', 'Alerts', Bell], ['/animals', 'Animal Classes', PawPrint], ['/settings', 'Settings', Settings],
]
export default function Sidebar({ open, onClose }) {
  return <>{open && <button className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-forest-900 text-white transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300"><PawPrint size={22} /></div><div><p className="font-semibold leading-tight">Smart Wildlife</p><p className="text-xs text-emerald-100/65">Monitoring System</p></div></div><button className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button></div>
      <nav className="flex-1 space-y-1 p-4" aria-label="Primary navigation">{links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-white text-forest-900 shadow-sm' : 'text-emerald-50/75 hover:bg-white/10 hover:text-white'}`}><Icon size={19} />{label}</NavLink>)}</nav>
      <div className="m-4 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-emerald-50/65"><p className="font-semibold text-emerald-200">Stage 4 · Software Preview</p><p className="mt-1 leading-relaxed">AI, contacts, and alert audio are software-only. No hardware is connected.</p></div>
    </aside></>
}
