import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, BellRing, CheckCircle2, Languages, LoaderCircle, Phone, Plus, RadioTower, Trash2, UserRound, Volume2, VolumeX } from 'lucide-react'
import { api } from '../services/api'
import { alertMessages, playWarningPattern, speakBilingualAlert, stopAlertSpeech } from '../utils/alertAudio'

const blankContact = { name: '', role: 'Farm Owner', phone: '', language: 'Tamil + English', enabled: true }

export default function Settings() {
  const [contacts, setContacts] = useState([])
  const [form, setForm] = useState(blankContact)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [callTest, setCallTest] = useState({ state: 'Idle', detail: 'No simulated call in progress' })
  const timers = useRef([])

  useEffect(() => {
    let active = true
    api.contacts()
      .then((response) => { if (active) setContacts(response.contacts) })
      .catch((requestError) => { if (active) setError(`${requestError.message}. Start the backend to manage contacts.`) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false; timers.current.forEach((timer) => window.clearTimeout(timer)) }
  }, [])

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const response = await api.createContact({ ...form, priority: contacts.length + 1 })
      setContacts((current) => [...current, response.contact]); setForm(blankContact); setNotice('Emergency contact saved locally.')
    } catch (requestError) { setError(requestError.message) }
    finally { setSaving(false) }
  }

  const toggleContact = async (contact) => {
    setError(''); setNotice('')
    try {
      const response = await api.updateContact(contact.id, { ...contact, enabled: !contact.enabled })
      setContacts((current) => current.map((item) => item.id === contact.id ? response.contact : item))
      setNotice(`${contact.name} ${response.contact.enabled ? 'enabled' : 'paused'}.`)
    } catch (requestError) { setError(requestError.message) }
  }

  const removeContact = async (contact) => {
    if (!window.confirm(`Remove ${contact.name} from emergency contacts?`)) return
    setError(''); setNotice('')
    try { await api.deleteContact(contact.id); setContacts((current) => current.filter((item) => item.id !== contact.id)); setNotice('Emergency contact removed.') }
    catch (requestError) { setError(requestError.message) }
  }

  const simulateCallSequence = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer)); timers.current = []
    const enabled = contacts.filter((contact) => contact.enabled).sort((a, b) => a.priority - b.priority)
    if (!enabled.length) { setCallTest({ state: 'Blocked', detail: 'Add and enable at least one contact.' }); return }
    const first = enabled[0]
    setCallTest({ state: 'Queued', detail: `${first.name} · ${first.phone}` })
    timers.current.push(window.setTimeout(() => setCallTest({ state: 'Calling', detail: `Simulating bilingual call to ${first.name}` }), 1000))
    timers.current.push(window.setTimeout(() => setCallTest({ state: 'Completed', detail: 'Simulation completed — no real call was placed' }), 2800))
  }

  const testSpeech = () => { try { speakBilingualAlert(); setNotice('Playing Tamil followed by English in this browser.') } catch (audioError) { setError(audioError.message) } }
  const testWarning = async () => { try { await playWarningPattern(); setNotice('Played a short browser warning pattern.') } catch (audioError) { setError(audioError.message) } }

  return <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600">Stage 4 · Software only</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Settings & Emergency Response</h1><p className="mt-2 max-w-3xl text-slate-500">Manage local emergency contacts and preview bilingual alerts. No real call, SMS, siren, fence, or deterrent is connected.</p>
    {(error || notice) && <div className={`mt-5 flex items-start gap-2 rounded-xl border p-3 text-sm font-semibold ${error ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{error ? <AlertTriangle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}<span>{error || notice}</span></div>}
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold">Emergency contacts</h2><p className="mt-1 text-sm text-slate-500">Stored in the local backend database and ordered by priority.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">Simulation only</span></div>
      <form onSubmit={submit} className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2"><label className="text-xs font-bold uppercase tracking-wide text-slate-500">Name<input required minLength={2} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Owner or worker name" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-forest-500" /></label><label className="text-xs font-bold uppercase tracking-wide text-slate-500">Role<select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"><option>Farm Owner</option><option>Farm Worker</option><option>Security</option><option>Emergency Contact</option></select></label><label className="text-xs font-bold uppercase tracking-wide text-slate-500 sm:col-span-2">Phone number<input required minLength={7} value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} placeholder="+91 98765 43210" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-forest-500" /></label><div className="flex items-center gap-2 text-xs font-semibold text-slate-600"><Languages size={16} />Tamil + English voice message</div><button disabled={saving} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest-700 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-50">{saving ? <LoaderCircle className="animate-spin" size={17} /> : <Plus size={17} />}Add Contact</button></form>
      <div className="mt-5 space-y-3">{loading ? <div className="grid min-h-32 place-items-center text-slate-500"><LoaderCircle className="animate-spin" /></div> : contacts.length ? contacts.map((contact) => <article key={contact.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><div className={`grid size-10 place-items-center rounded-xl ${contact.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}><UserRound size={19} /></div><div><div className="flex items-center gap-2"><h3 className="font-bold">{contact.name}</h3><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold">Priority {contact.priority}</span></div><p className="mt-0.5 text-xs text-slate-500">{contact.role} · {contact.phone}</p></div></div><div className="flex items-center gap-2"><button onClick={() => toggleContact(contact)} className={`rounded-lg px-3 py-2 text-xs font-bold ${contact.enabled ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>{contact.enabled ? 'Enabled' : 'Paused'}</button><button onClick={() => removeContact(contact)} aria-label={`Remove ${contact.name}`} className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div></article>) : <div className="rounded-2xl border border-dashed border-slate-300 p-7 text-center text-sm text-slate-500"><Phone className="mx-auto mb-2" size={25} />No contacts saved yet.</div>}</div>
    </section><div className="space-y-6"><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-violet-50 text-violet-700"><Languages size={21} /></div><div><h2 className="font-bold">Bilingual voice preview</h2><p className="text-xs text-slate-500">Tamil first, followed by English</p></div></div><div className="mt-5 space-y-3 text-sm"><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold text-slate-500">TAMIL</p><p className="mt-1 leading-relaxed">{alertMessages.tamil}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold text-slate-500">ENGLISH</p><p className="mt-1 leading-relaxed">{alertMessages.english}</p></div></div><div className="mt-4 flex flex-wrap gap-2"><button onClick={testSpeech} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white"><Volume2 size={17} />Play Voice Preview</button><button onClick={stopAlertSpeech} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600"><VolumeX size={17} />Stop</button></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-700"><BellRing size={21} /></div><div><h2 className="font-bold">Local warning preview</h2><p className="text-xs text-slate-500">Short browser audio pattern only</p></div></div><button onClick={testWarning} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950"><RadioTower size={17} />Test Warning Sound</button></section>
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><p className="text-xs font-bold uppercase tracking-wide text-blue-700">Contact call simulation</p><div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white p-3"><div><p className="font-bold text-slate-800">{callTest.state}</p><p className="mt-0.5 text-xs text-slate-500">{callTest.detail}</p></div><Phone className="shrink-0 text-blue-700" size={21} /></div><button onClick={simulateCallSequence} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"><Phone size={16} />Run Call Simulation</button><p className="mt-3 text-xs leading-relaxed text-blue-900">This changes only the on-screen state. No number is dialled.</p></section>
    </div></div>
  </div>
}
