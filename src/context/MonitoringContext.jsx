import { useEffect, useMemo, useRef, useState } from 'react'
import { detectionHistory as initialHistory, todayDate } from '../data/mockData'
import { evaluateDetection, simulationScenarios } from '../utils/detectionRules'
import { api } from '../services/api'
import { MonitoringContext } from './monitoringContext'

const normalizeInitial = (record) => ({
  ...record,
  status: record.status === 'Alert' ? 'Wildlife Alert' : 'Safe Detection',
  alertStatus: record.status === 'Alert' ? (record.acknowledged ? 'Acknowledged' : 'Created') : 'Not Required',
  callStatus: record.status === 'Alert' ? 'Completed' : 'Not Required',
  safetyDecision: record.status === 'Alert' ? 'Wild animal detected — eligible for operator review' : 'Safe/domestic animal — no action required',
  deterrentRequest: record.status === 'Alert' ? 'Eligible for Review' : 'Not Required',
  fenceState: 'De-energized', alertType: record.status === 'Alert' ? 'Wildlife' : null,
})
const baselineHistory = initialHistory.map(normalizeInitial)

const localDate = () => {
  const now = new Date(); const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

const localDateFrom = (date) => {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function MonitoringProvider({ children }) {
  const [mode, setModeState] = useState('demo')
  const [backendStatus, setBackendStatus] = useState({ state: 'unchecked', modelReady: false, modelVersion: null, message: '' })
  const [monitoringState, setMonitoringState] = useState('Idle')
  const [sessionStart, setSessionStart] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [history, setHistory] = useState(baselineHistory)
  const [currentDetection, setCurrentDetection] = useState(null)
  const [scenarioIndex, setScenarioIndex] = useState(0)
  const detectionTimer = useRef(null)
  const callTimers = useRef(new Map())

  const toFrontendRecord = (detection) => {
    const timestamp = new Date(detection.timestamp)
    const confidence = Math.round(detection.confidence * 100)
    const rules = evaluateDetection({ animal: detection.className, confidence })
    const blocked = detection.alertRecommendation?.startsWith('Blocked')
    return {
      id: `real-${detection.id}`,
      backendId: detection.id,
      animal: detection.className,
      confidence,
      category: detection.category,
      ...rules,
      ...(blocked ? { deterrentRequest: 'Blocked', safetyDecision: detection.alertRecommendation } : {}),
      callStatus: 'Not Connected',
      date: localDateFrom(timestamp),
      time: timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      boundingBox: detection.boundingBox,
      modelVersion: detection.modelVersion,
      reviewStatus: detection.reviewStatus,
      alertRecommendation: detection.alertRecommendation,
      realDetection: true,
    }
  }

  const checkBackend = async () => {
    setBackendStatus((status) => ({ ...status, state: 'checking', message: '' }))
    try {
      const [health, model] = await Promise.all([api.health(), api.modelStatus()])
      const next = { state: health.status === 'online' && model.ready ? 'online' : 'unavailable', modelReady: model.ready, modelVersion: model.modelVersion, message: model.error || '' }
      setBackendStatus(next)
      return next
    } catch (error) {
      const next = { state: 'offline', modelReady: false, modelVersion: null, message: error.message }
      setBackendStatus(next)
      return next
    }
  }

  const syncBackendHistory = async () => {
    try {
      const response = await api.detections(100)
      const records = response.detections.map(toFrontendRecord)
      setHistory((current) => [...records, ...current.filter((record) => !record.realDetection)])
    } catch {
      // The visible backend status already communicates an unavailable service.
    }
  }

  useEffect(() => {
    if (!sessionStart || !['Monitoring', 'Alert', 'Detection Processing'].includes(monitoringState)) return undefined
    const timer = setInterval(() => setElapsedSeconds(Math.floor((Date.now() - sessionStart) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [sessionStart, monitoringState])

  const startMonitoring = () => { if (!sessionStart || monitoringState === 'Stopped') { setSessionStart(Date.now()); setElapsedSeconds(0) } setMonitoringState('Monitoring') }
  const stopMonitoring = () => { if (detectionTimer.current) window.clearTimeout(detectionTimer.current); detectionTimer.current = null; setMonitoringState('Stopped') }
  const simulateNextDetection = () => {
    if (mode !== 'demo' || !['Monitoring', 'Alert'].includes(monitoringState)) return
    setMonitoringState('Detection Processing')
    const scenario = simulationScenarios[scenarioIndex % simulationScenarios.length]
    setScenarioIndex((index) => index + 1)
    detectionTimer.current = window.setTimeout(() => {
      const now = new Date(); const rules = evaluateDetection(scenario)
      const detection = { id: `sim-${Date.now()}`, ...scenario, ...rules, date: localDate(), time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), sessionGenerated: true }
      setHistory((records) => [detection, ...records]); setCurrentDetection(detection)
      setMonitoringState(rules.alertStatus === 'Created' ? 'Alert' : 'Monitoring')
      if (rules.callStatus === 'Queued') {
        const callingTimer = window.setTimeout(() => updateDetection(detection.id, { callStatus: 'Calling' }), 1200)
        const completedTimer = window.setTimeout(() => { updateDetection(detection.id, { callStatus: 'Completed' }); callTimers.current.delete(detection.id) }, 2800)
        callTimers.current.set(detection.id, [callingTimer, completedTimer])
      }
      detectionTimer.current = null
    }, 450)
  }
  const setMode = async (nextMode) => {
    stopMonitoring()
    setCurrentDetection(null)
    setModeState(nextMode)
    if (nextMode === 'real') {
      const status = await checkBackend()
      if (status.state === 'online') await syncBackendHistory()
    }
  }
  const detectImage = async (file) => {
    if (mode !== 'real') throw new Error('Switch to Real Mode before running the model')
    setMonitoringState('Detection Processing')
    try {
      const response = await api.detectImage(file)
      const records = response.detections.map(toFrontendRecord)
      setHistory((current) => [...records, ...current.filter((record) => !records.some((item) => item.id === record.id))])
      setCurrentDetection(records[0] || null)
      setMonitoringState(records.some((record) => record.alertStatus === 'Created') ? 'Alert' : 'Monitoring')
      setBackendStatus((status) => ({ ...status, state: 'online', message: '' }))
      return { ...response, records }
    } catch (error) {
      setMonitoringState('Stopped')
      setBackendStatus((status) => ({ ...status, state: 'offline', message: error.message }))
      throw error
    }
  }
  const updateDetection = (id, changes) => {
    setHistory((records) => records.map((record) => record.id === id ? { ...record, ...changes } : record))
    setCurrentDetection((record) => record?.id === id ? { ...record, ...changes } : record)
  }
  const failCall = (id) => {
    callTimers.current.get(id)?.forEach((timer) => window.clearTimeout(timer))
    callTimers.current.delete(id)
    updateDetection(id, { callStatus: 'Failed' })
  }
  const retryCall = (id) => {
    callTimers.current.get(id)?.forEach((timer) => window.clearTimeout(timer))
    updateDetection(id, { callStatus: 'Queued' })
    const callingTimer = window.setTimeout(() => updateDetection(id, { callStatus: 'Calling' }), 1200)
    const completedTimer = window.setTimeout(() => { updateDetection(id, { callStatus: 'Completed' }); callTimers.current.delete(id) }, 2800)
    callTimers.current.set(id, [callingTimer, completedTimer])
  }
  const acknowledgeAlert = (id) => updateDetection(id, { acknowledged: true, alertStatus: 'Acknowledged' })
  const resetSimulation = () => { if (detectionTimer.current) window.clearTimeout(detectionTimer.current); callTimers.current.forEach((timers) => timers.forEach((timer) => window.clearTimeout(timer))); callTimers.current.clear(); detectionTimer.current = null; setMonitoringState('Idle'); setSessionStart(null); setElapsedSeconds(0); setHistory(baselineHistory); setCurrentDetection(null); setScenarioIndex(0) }

  const alerts = useMemo(() => history.filter((record) => record.alertStatus === 'Created' || record.alertStatus === 'Acknowledged'), [history])
  const dashboardStats = useMemo(() => [
    { label: 'Total Detections', value: history.length, icon: 'scan', to: '/history' },
    { label: 'Wild Animals', value: history.filter((r) => r.category === 'Wild').length, icon: 'wild', tone: 'amber', to: '/history?category=wild' },
    { label: 'Safe Animals', value: history.filter((r) => r.category === 'Safe').length, icon: 'safe', tone: 'green', to: '/history?category=safe' },
    { label: 'Alerts Today', value: alerts.filter((r) => r.date === todayDate).length, icon: 'alert', tone: 'red', to: '/alerts?period=today' },
  ], [history, alerts])
  const systemStatus = { overall: monitoringState === 'Detection Processing' ? 'Monitoring' : monitoringState, camera: mode === 'demo' ? 'Simulated' : 'Image Upload', aiModel: mode === 'demo' ? 'Simulated' : backendStatus.state === 'online' ? 'Connected' : 'Unavailable', protectionSystem: 'Not Connected', notificationService: mode === 'demo' ? 'Simulated' : 'Not Connected' }
  const value = { mode, setMode, backendStatus, checkBackend, monitoringState, sessionStart, elapsedSeconds, history, alerts, currentDetection, dashboardStats, systemStatus, startMonitoring, stopMonitoring, simulateNextDetection, detectImage, failCall, retryCall, acknowledgeAlert, resetSimulation }
  return <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>
}
