import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Ban, Camera, CheckCircle2, Clock3, Cpu, ImageUp, LoaderCircle, Phone, Play, RefreshCcw, Server, Shield, Square } from 'lucide-react'
import { useMonitoring } from '../hooks/useMonitoring'

const formatDuration = (seconds) => [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
const stateTone = { Idle: 'bg-slate-100 text-slate-700', Monitoring: 'bg-emerald-100 text-emerald-800', 'Detection Processing': 'bg-blue-100 text-blue-800', Alert: 'bg-red-100 text-red-800', Stopped: 'bg-amber-100 text-amber-800' }
const backendTone = { online: 'bg-emerald-100 text-emerald-800', checking: 'bg-blue-100 text-blue-800', offline: 'bg-red-100 text-red-800', unavailable: 'bg-amber-100 text-amber-800', unchecked: 'bg-slate-100 text-slate-700' }

function DetectionDetails({ detection, mode, failCall, retryCall }) {
  if (!detection) return <div className="grid min-h-80 place-items-center text-center text-slate-400"><div><CheckCircle2 className="mx-auto" size={38} /><p className="mt-3 text-sm">{mode === 'demo' ? 'Start monitoring, then simulate a detection.' : 'Upload an image to run real YOLO detection.'}</p></div></div>
  return <div className="mt-5"><div className="flex items-start justify-between gap-3"><div><h2 className="text-2xl font-bold">{detection.animal}</h2><p className="mt-1 text-sm text-slate-500">Detected at {detection.time}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${detection.category === 'Wild' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{detection.category}</span></div>
    <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">{[
      ['Confidence', `${detection.confidence}%`], ['Status', detection.status], ['Safety Decision', detection.safetyDecision],
      ['Deterrent Request', detection.deterrentRequest], ['Alert Status', detection.alertStatus],
      ['Phone Call', mode === 'real' ? 'Stage 4' : detection.callStatus], ['Fence State', detection.fenceState], ['Hardware', 'Not Connected'],
    ].map(([term, detail]) => <div key={term} className={term === 'Safety Decision' ? 'col-span-2 rounded-xl bg-slate-50 p-3' : 'rounded-xl bg-slate-50 p-3'}><dt className="text-xs text-slate-500">{term}</dt><dd className="mt-1 font-semibold text-slate-800">{detail}</dd></div>)}</dl>
    {detection.deterrentRequest === 'Blocked' && <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700"><Ban size={16} className="shrink-0" />{detection.safetyDecision}</div>}
    {mode === 'real' && <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs font-semibold text-blue-800">Model: {detection.modelVersion}. This is an alert recommendation only; no physical action is triggered.</div>}
    {mode === 'demo' && ['Queued', 'Calling', 'Completed', 'Failed'].includes(detection.callStatus) && <div className="mt-5 border-t border-slate-100 pt-4"><p className="text-xs font-bold text-slate-500">AUTOMATIC SIMULATED CALL WORKFLOW</p><div className="mt-3 flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-xs font-semibold text-blue-800"><Phone size={16} />Call automatically progresses: Queued → Calling → Completed</div>{['Queued', 'Calling'].includes(detection.callStatus) && <button onClick={() => failCall(detection.id)} className="mt-3 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Simulate Failed Call</button>}{detection.callStatus === 'Failed' && <button onClick={() => retryCall(detection.id)} className="mt-3 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700">Retry Simulated Call</button>}<p className="mt-2 text-xs text-slate-500">Simulation only — no real call was made</p></div>}
  </div>
}

function ImageDetectionPanel({ previewUrl, result, processing }) {
  if (!previewUrl) return <div className="text-center text-slate-400"><ImageUp className="mx-auto" size={52} /><p className="mt-4 font-semibold">Select a JPG, PNG, or WebP image</p><p className="mt-1 text-xs">Maximum upload size: 10 MB</p></div>
  return <div className="relative inline-block max-h-[520px] max-w-full"><img src={previewUrl} alt="Selected wildlife scene" className="block max-h-[520px] max-w-full object-contain" />{result?.detections.map((detection, index) => {
    const left = detection.boundingBox.x / result.imageWidth * 100
    const top = detection.boundingBox.y / result.imageHeight * 100
    const width = detection.boundingBox.width / result.imageWidth * 100
    const height = detection.boundingBox.height / result.imageHeight * 100
    return <div key={`${detection.id}-${index}`} className="absolute border-2 border-amber-400" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}><span className="absolute -top-6 left-[-2px] whitespace-nowrap bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">{detection.className} · {Math.round(detection.confidence * 100)}%</span></div>
  })}{processing && <div className="absolute inset-0 grid place-items-center bg-slate-950/65"><div className="text-center text-white"><LoaderCircle className="mx-auto animate-spin" size={38} /><p className="mt-3 text-sm font-bold">Running YOLO model…</p></div></div>}</div>
}

export default function LiveMonitoring() {
  const { mode, setMode, backendStatus, checkBackend, monitoringState, elapsedSeconds, currentDetection, startMonitoring, stopMonitoring, simulateNextDetection, detectImage, failCall, retryCall, resetSimulation } = useMonitoring()
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  const active = ['Monitoring', 'Alert'].includes(monitoringState)
  const processing = monitoringState === 'Detection Processing'

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  const chooseFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file); setPreviewUrl(URL.createObjectURL(file)); setResult(null); setError('')
  }
  const runDetection = async () => {
    if (!selectedFile) return
    setError('')
    try { setResult(await detectImage(selectedFile)) } catch (requestError) { setError(requestError.message) }
  }
  const reset = () => { if (window.confirm('Reset the demo simulation and restore the original records?')) { resetSimulation(); setResult(null); setError('') } }

  return <div>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold tracking-tight">Live Monitoring</h1><span className={`rounded-full px-3 py-1 text-xs font-bold ${mode === 'real' ? 'bg-blue-100 text-blue-800' : 'bg-violet-100 text-violet-800'}`}>{mode === 'real' ? 'Real AI Mode' : 'Demo Mode'}</span></div><p className="mt-2 max-w-2xl text-slate-500">{mode === 'real' ? 'Upload an image and run your trained YOLO11 wildlife model through the local backend.' : 'Deterministic frontend simulation for testing without the model or backend.'}</p></div>{mode === 'demo' && <button onClick={reset} className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><RefreshCcw size={16} />Reset Demo</button>}</div>

    <section className="mt-5 flex w-fit rounded-xl border border-slate-200 bg-white p-1 shadow-sm"><button onClick={() => setMode('demo')} className={`rounded-lg px-4 py-2 text-sm font-bold ${mode === 'demo' ? 'bg-forest-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>Demo Mode</button><button onClick={() => setMode('real')} className={`rounded-lg px-4 py-2 text-sm font-bold ${mode === 'real' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>Real AI Mode</button></section>

    <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      ['Monitoring Status', monitoringState, Shield],
      [mode === 'real' ? 'Input' : 'Camera', mode === 'real' ? 'Image Upload' : 'Simulated', Camera],
      ['AI Model', mode === 'real' ? backendStatus.state : 'Simulated', mode === 'real' ? Server : Cpu],
      ['Session Duration', formatDuration(elapsedSeconds), Clock3],
    ].map(([label, value, Icon]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon size={20} /></div><div><p className="text-xs font-medium text-slate-500">{label}</p><p className={`mt-1 w-fit rounded-full px-2 py-0.5 text-sm font-bold ${label === 'Monitoring Status' ? stateTone[monitoringState] : label === 'AI Model' && mode === 'real' ? backendTone[backendStatus.state] : 'bg-transparent text-slate-800'}`}>{value}</p></div></div></article>)}</section>

    {mode === 'real' && backendStatus.state !== 'online' && <section className="mt-5 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">Backend/model is not available</p><p className="mt-1 text-xs">{backendStatus.message || 'Start the Python backend, then retry. The system remains in a safe state.'}</p></div><button onClick={checkBackend} disabled={backendStatus.state === 'checking'} className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold shadow-sm disabled:opacity-50"><RefreshCcw size={14} className={backendStatus.state === 'checking' ? 'animate-spin' : ''} />Retry Connection</button></section>}

    <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.9fr]"><section className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-lg"><div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-slate-300"><span>ZONE A · {mode === 'real' ? 'UPLOADED IMAGE' : 'NORTH FARM BOUNDARY'}</span><span>{new Date().toLocaleTimeString()}</span></div><div className="relative grid min-h-[390px] place-items-center overflow-hidden bg-[linear-gradient(rgba(148,163,184,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.08)_1px,transparent_1px)] bg-[size:42px_42px] p-5">
      {mode === 'real' ? <ImageDetectionPanel previewUrl={previewUrl} result={result} processing={processing} /> : currentDetection ? <div className="relative w-full max-w-sm border-2 border-amber-400 p-8 text-center text-white"><span className="absolute -top-7 left-0 bg-amber-400 px-2 py-1 text-xs font-bold text-slate-950">{currentDetection.animal} · {currentDetection.confidence}%</span><AlertTriangle className="mx-auto text-amber-300" size={46} /><p className="mt-3 text-lg font-bold">Demo detection overlay</p></div> : <div className="text-center text-slate-400"><Camera className="mx-auto" size={52} /><p className="mt-4 font-semibold">Waiting for demo detection</p></div>}
    </div><div className="border-t border-white/10 px-5 py-3 text-center text-xs font-semibold text-slate-300">{mode === 'real' ? result ? `${result.detections.length} detection(s) · ${result.inferenceMs} ms CPU inference` : 'Real image input — no live camera or hardware connected' : 'Simulated Camera Feed — No real camera connected'}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><p className="text-xs font-bold tracking-[0.16em] text-slate-500">CURRENT DETECTION</p>{mode === 'real' && result?.detections.length === 0 ? <div className="grid min-h-80 place-items-center text-center"><div><CheckCircle2 className="mx-auto text-emerald-600" size={38} /><h2 className="mt-3 font-bold">No supported animal detected</h2><p className="mt-1 text-sm text-slate-500">No history record or alert was created.</p></div></div> : <DetectionDetails detection={currentDetection} mode={mode} failCall={failCall} retryCall={retryCall} />}</section></div>

    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">{mode === 'demo' ? <div className="flex flex-wrap gap-3"><button onClick={startMonitoring} disabled={active || processing} className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-40"><Play size={17} />Start Monitoring</button><button onClick={stopMonitoring} disabled={!active && !processing} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><Square size={16} />Stop Monitoring</button><button onClick={simulateNextDetection} disabled={!active} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"><AlertTriangle size={17} />Simulate Next Detection</button><p className="basis-full text-xs text-slate-500">Deterministic sequence: wild → safe → human → unknown → low confidence → additional animal classes.</p></div> : <div><div className="flex flex-wrap gap-3"><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} className="hidden" /><button onClick={() => fileInput.current?.click()} disabled={processing} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"><ImageUp size={17} />Choose Image</button><button onClick={runDetection} disabled={!selectedFile || processing || backendStatus.state !== 'online'} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40">{processing ? <LoaderCircle size={17} className="animate-spin" /> : <Cpu size={17} />}{processing ? 'Detecting…' : 'Detect Animals'}</button>{selectedFile && <span className="self-center text-sm text-slate-500">{selectedFile.name}</span>}</div>{error && <p className="mt-3 text-sm font-semibold text-red-700">{error}</p>}<p className="mt-3 text-xs text-slate-500">Runs locally on your trained seven-class model. Real calls, alarms, camera streaming, and fence control are not part of Stage 3.</p></div>}</section>
  </div>
}
