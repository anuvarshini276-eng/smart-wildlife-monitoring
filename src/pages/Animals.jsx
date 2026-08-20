import { useState } from 'react'
import { AlertTriangle, Ban, CheckCircle2, Info, PawPrint, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { animalClasses } from '../data/mockData'
import { useMonitoring } from '../hooks/useMonitoring'

const options = [
  { id: 'wild', label: 'Wild Animals', icon: AlertTriangle, description: 'Wildlife alert classes' },
  { id: 'safe', label: 'Safe Animals', icon: CheckCircle2, description: 'Domestic animal classes' },
  { id: 'human', label: 'Human', icon: ShieldAlert, description: 'Highest safety priority' },
  { id: 'unknown', label: 'Unknown', icon: Info, description: 'Manual-review fallback' },
]

function AnimalCard({ name, category, count }) {
  const wild = category === 'Wild'
  return <article className={`rounded-2xl border p-5 shadow-sm ${wild ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50'}`}><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-white/80 text-slate-700"><PawPrint size={21} /></div><div><h3 className="font-bold">{name}</h3><span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${wild ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{category}</span></div></div><span className="rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold">{count} detections</span></div><dl className="mt-5 space-y-3 border-t border-black/5 pt-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Confidence rule</dt><dd className="font-bold">80% minimum</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">System response</dt><dd className="text-right font-bold">{wild ? 'Alert + simulated call' : 'Record as safe'}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Model status</dt><dd className="font-bold">Planned · Mock now</dd></div></dl></article>
}

export default function Animals() {
  const [selected, setSelected] = useState(null)
  const { history } = useMonitoring()
  const countFor = (name) => history.filter((record) => record.animal === name).length
  const selectedOption = options.find((option) => option.id === selected)
  const selectedCount = selected === 'wild' || selected === 'safe'
    ? animalClasses[selected].reduce((total, name) => total + countFor(name), 0)
    : countFor(selected === 'human' ? 'Human' : 'Unknown')

  return <div><h1 className="text-3xl font-bold tracking-tight">Animal Classes</h1><p className="mt-2 max-w-3xl text-slate-500">Select a category to view its classes, detection counts, and simulated safety response.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="tablist" aria-label="Animal class categories">{options.map(({ id, label, icon: Icon, description }) => { const active = selected === id; return <button key={id} type="button" role="tab" aria-selected={active} aria-controls="class-details" onClick={() => setSelected(id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${active ? 'border-forest-500 bg-forest-600 text-white' : 'border-slate-200 bg-white text-slate-800'}`}><div className={`grid size-11 shrink-0 place-items-center rounded-xl ${active ? 'bg-white/15' : 'bg-slate-100 text-slate-600'}`}><Icon size={21} /></div><div><p className="font-bold">{label}</p><p className={`mt-0.5 text-xs ${active ? 'text-emerald-50/80' : 'text-slate-500'}`}>{description}</p></div></button> })}</div>

    {selected ? <section id="class-details" role="tabpanel" className="mt-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-forest-600">Selected category</p><h2 className="mt-1 text-2xl font-bold">{selectedOption.label}</h2><p className="mt-1 text-sm text-slate-500">{selectedCount} detections in the current shared history</p></div>{(selected === 'wild' || selected === 'safe') && <Link to={`/history?category=${selected}`} className="w-fit text-sm font-bold text-forest-600 hover:text-forest-800">View filtered history</Link>}</div>

      {(selected === 'wild' || selected === 'safe') && <div className={`mt-5 grid gap-4 sm:grid-cols-2 ${selected === 'wild' ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>{animalClasses[selected].map((name) => <AnimalCard key={name} name={name} category={selected === 'wild' ? 'Wild' : 'Safe'} count={countFor(name)} />)}</div>}

      {selected === 'human' && <article className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-xl bg-white text-red-700"><ShieldAlert size={24} /></div><div><h3 className="text-xl font-bold">Human</h3><p className="text-sm font-semibold text-red-700">Highest safety priority</p></div></div><span className="h-fit w-fit rounded-full bg-white px-3 py-1 text-xs font-bold">{countFor('Human')} detections</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><p className="rounded-xl bg-white/80 p-4 text-sm"><strong>Status:</strong><br />Emergency Safety Alert</p><p className="rounded-xl bg-white/80 p-4 text-sm"><strong>Deterrent request:</strong><br />Blocked</p><p className="rounded-xl bg-white/80 p-4 text-sm"><strong>Fence state:</strong><br />De-energized</p><p className="rounded-xl bg-white/80 p-4 text-sm"><strong>Model status:</strong><br />Future class · Not trained</p></div><p className="mt-4 flex items-start gap-2 text-sm text-red-800"><Ban className="mt-0.5 shrink-0" size={17} />Any deterrent action remains blocked to protect human safety.</p></article>}

      {selected === 'unknown' && <article className="mt-5 rounded-2xl border border-slate-300 bg-slate-100 p-6 shadow-sm"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-xl bg-white text-slate-700"><AlertTriangle size={24} /></div><div><h3 className="text-xl font-bold">Unknown</h3><p className="text-sm font-semibold text-slate-600">Manual review required</p></div></div><span className="h-fit w-fit rounded-full bg-white px-3 py-1 text-xs font-bold">{countFor('Unknown')} detections</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><p className="rounded-xl bg-white p-4 text-sm"><strong>Status:</strong><br />Manual Review Required</p><p className="rounded-xl bg-white p-4 text-sm"><strong>Alert:</strong><br />Created</p><p className="rounded-xl bg-white p-4 text-sm"><strong>Phone call:</strong><br />Not Required</p><p className="rounded-xl bg-white p-4 text-sm"><strong>Deterrent request:</strong><br />Blocked</p></div><p className="mt-4 flex items-start gap-2 text-sm text-slate-700"><Ban className="mt-0.5 shrink-0" size={17} />Unsupported or uncertain classes cannot request a deterrent action.</p></article>}
    </section> : <section className="mt-6 grid min-h-56 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><div><PawPrint className="mx-auto text-slate-400" size={36} /><h2 className="mt-3 font-bold text-slate-800">Choose a category</h2><p className="mt-1 text-sm text-slate-500">Select Wild, Safe, Human, or Unknown above to view its details.</p></div></section>}

    <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"><Info className="mt-0.5 shrink-0" size={19} /><p><strong>Simulation notice:</strong> all class rules and counts are frontend simulations. No trained model or hardware is connected.</p></div>
  </div>
}
