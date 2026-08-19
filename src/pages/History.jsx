import { AlertTriangle, CheckCircle2, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { detectionHistory } from '../data/mockData'

const displayDate = (date) => new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${date}T00:00:00`))

export default function History() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  const category = rawCategory?.toLowerCase()
  const rawConfidence = searchParams.get('confidence')
  const confidence = ['80', '90', '95'].includes(rawConfidence) ? Number(rawConfidence) : null
  const records = detectionHistory.filter((record) => {
    const matchesCategory = category ? record.category.toLowerCase() === category : true
    const matchesConfidence = confidence ? record.confidence >= confidence : true
    return matchesCategory && matchesConfidence
  })
  const filterLabel = rawCategory ? `${rawCategory.charAt(0).toUpperCase()}${rawCategory.slice(1).toLowerCase()} animals` : 'All detections'
  const categoryUrl = (nextCategory) => {
    const params = new URLSearchParams()
    if (nextCategory) params.set('category', nextCategory)
    if (confidence) params.set('confidence', String(confidence))
    const query = params.toString()
    return query ? `/history?${query}` : '/history'
  }
  const filters = [
    { label: 'All', to: categoryUrl(), active: !rawCategory },
    { label: 'Wild Animals', to: categoryUrl('wild'), active: category === 'wild' },
    { label: 'Safe Animals', to: categoryUrl('safe'), active: category === 'safe' },
  ]

  const handleConfidenceChange = (event) => {
    const params = new URLSearchParams(searchParams)
    if (event.target.value) params.set('confidence', event.target.value)
    else params.delete('confidence')
    setSearchParams(params)
  }

  return <div>
    <div><h1 className="text-3xl font-bold tracking-tight">Detection History</h1><p className="mt-2 text-slate-500">Review wildlife and safe-animal records from the monitoring zone.</p></div>
    <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div><p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Category</p><nav aria-label="Filter detection history by category" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {filters.map((filter) => <Link key={filter.label} to={filter.to} aria-current={filter.active ? 'page' : undefined} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition ${filter.active ? 'bg-forest-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>{filter.label}</Link>)}
        </nav></div>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Confidence</span><select value={confidence ?? ''} onChange={handleConfidenceChange} className="h-[46px] min-w-40 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100"><option value="">Any confidence</option><option value="80">80% and above</option><option value="90">90% and above</option><option value="95">95% and above</option></select></label>
      </div>
      {(rawCategory || confidence) && <Link to="/history" className="w-fit text-sm font-semibold text-forest-600 hover:text-forest-800">Clear All Filters</Link>}
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-2"><span className="rounded-full bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-700">Category: {filterLabel}</span>{confidence && <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">Confidence: {confidence}%+</span>}<span className="ml-1 text-sm text-slate-500">{records.length} matching {records.length === 1 ? 'result' : 'results'}</span></div>
    {records.length ? <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{['Animal', 'Category', 'Confidence', 'Date', 'Time', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{records.map((record) => <tr key={record.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-semibold">{record.animal}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.category === 'Wild' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{record.category}</span></td><td className="px-5 py-4 text-slate-600">{record.confidence}%</td><td className="px-5 py-4 text-slate-600">{displayDate(record.date)}</td><td className="px-5 py-4 text-slate-600">{record.time}</td><td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${record.status === 'Alert' ? 'text-red-700' : 'text-emerald-700'}`}>{record.status === 'Alert' ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}{record.status}</span></td></tr>)}</tbody></table></div></section> : <section className="mt-5 grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><div><SearchX className="mx-auto text-slate-400" size={36} /><h2 className="mt-3 font-bold">No matching detections</h2><p className="mt-1 text-sm text-slate-500">Try changing or clearing the active filters.</p><Link to="/history" className="mt-4 inline-flex rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700">Clear All Filters</Link></div></section>}
  </div>
}
