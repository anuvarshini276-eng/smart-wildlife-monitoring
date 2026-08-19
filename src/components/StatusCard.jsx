import { ArrowUpRight, BellRing, PawPrint, ScanSearch, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const icons = { scan: ScanSearch, wild: PawPrint, safe: ShieldCheck, alert: BellRing }
const tones = { default: 'bg-slate-100 text-slate-700', amber: 'bg-amber-100 text-amber-700', green: 'bg-emerald-100 text-emerald-700', red: 'bg-red-100 text-red-700' }

export default function StatusCard({ label, value, icon, tone = 'default', to }) {
  const Icon = icons[icon]
  return <Link to={to} aria-label={`${label}: ${value}. View details`} className="group block cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-md focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-400">
    <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><div className={`grid size-11 place-items-center rounded-xl ${tones[tone]}`}><Icon size={22} aria-hidden="true" /></div></div>
    <span className="mt-4 flex items-center gap-1 text-xs font-semibold text-forest-600">View details <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></span>
  </Link>
}
