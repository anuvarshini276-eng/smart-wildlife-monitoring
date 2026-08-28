import { useState } from 'react'
import { LogIn, PawPrint, ShieldCheck } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { operator, login } = useAuth()
  const [name, setName] = useState('')
  const [role, setRole] = useState('Farm Owner')

  if (operator) return <Navigate to="/" replace />

  const submit = (event) => {
    event.preventDefault()
    if (name.trim().length < 2) return
    login({ name, role })
  }

  return <main className="grid min-h-screen bg-[radial-gradient(circle_at_top_left,#d1fae5,transparent_42%),linear-gradient(135deg,#f8fafc,#ecfdf5)] p-5 lg:grid-cols-[1.05fr_0.95fr]">
    <section className="hidden items-center justify-center p-10 lg:flex"><div className="max-w-xl"><div className="grid size-16 place-items-center rounded-2xl bg-forest-900 text-emerald-300 shadow-xl"><PawPrint size={34} /></div><h1 className="mt-7 text-5xl font-bold leading-tight text-slate-950">Smart Wildlife<br />Monitoring System</h1><p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">Local AI monitoring for safer wildlife detection and farm response planning.</p><div className="mt-8 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-white/70 p-4 text-sm text-emerald-950"><ShieldCheck className="mt-0.5 shrink-0" size={20} /><p><strong>Safety-first preview:</strong> model detections can recommend alerts, but calls, alarms, fences, and deterrent hardware remain disconnected.</p></div></div></section>
    <section className="grid place-items-center"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/80 bg-white p-6 shadow-2xl shadow-emerald-950/10 sm:p-8"><div className="grid size-12 place-items-center rounded-xl bg-forest-900 text-emerald-300 lg:hidden"><PawPrint size={25} /></div><p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-forest-600">Stage 4 software preview</p><h2 className="mt-2 text-3xl font-bold">Operator access</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">Enter a local operator profile to open the monitoring dashboard.</p>
      <label className="mt-7 block text-sm font-bold text-slate-700">Operator name<input value={name} onChange={(event) => setName(event.target.value)} autoFocus required minLength={2} placeholder="Enter your name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-medium outline-none transition focus:border-forest-500 focus:ring-4 focus:ring-emerald-100" /></label>
      <label className="mt-5 block text-sm font-bold text-slate-700">Role<select value={role} onChange={(event) => setRole(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-medium outline-none focus:border-forest-500 focus:ring-4 focus:ring-emerald-100"><option>Farm Owner</option><option>Farm Worker</option><option>Monitoring Operator</option><option>Administrator</option></select></label>
      <button type="submit" disabled={name.trim().length < 2} className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest-700 font-bold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-40"><LogIn size={18} />Open Dashboard</button>
      <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900"><strong>Local demo access:</strong> this is not production authentication. No password or sensitive account information is stored.</p>
    </form></section>
  </main>
}
