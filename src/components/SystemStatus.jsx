import { Activity, Bell, Camera, Cpu, Shield } from 'lucide-react'
const rows = [['Overall', 'overall', Activity], ['Camera', 'camera', Camera], ['AI Model', 'aiModel', Cpu], ['Deterrent System', 'protectionSystem', Shield], ['Notification Service', 'notificationService', Bell]]
export default function SystemStatus({ status }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h2 className="text-xs font-bold tracking-[0.16em] text-slate-500">SYSTEM STATUS</h2><div className="mt-5 divide-y divide-slate-100">{rows.map(([label, key, Icon]) => <div key={key} className="flex items-center justify-between py-3 first:pt-0 last:pb-0"><div className="flex items-center gap-3 text-sm font-medium text-slate-700"><Icon size={18} className="text-slate-400" />{label}</div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{status[key]}</span></div>)}</div></section>
}
