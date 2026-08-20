const WILD_CLASSES = ['Elephant', 'Wild Boar', 'Deer', 'Monkey']
const SAFE_CLASSES = ['Cattle', 'Goat', 'Dog']

export function getCategory(className) {
  if (WILD_CLASSES.includes(className)) return 'Wild'
  if (SAFE_CLASSES.includes(className)) return 'Safe'
  return className === 'Human' ? 'Human' : 'Unknown'
}

export function evaluateDetection({ animal, confidence }) {
  const category = getCategory(animal)
  const common = { category, fenceState: 'De-energized', acknowledged: false }

  if (category === 'Human') return { ...common, status: 'Emergency Safety Alert', safetyDecision: 'Highest safety priority — deterrent blocked', deterrentRequest: 'Blocked', alertStatus: 'Created', callStatus: 'Queued', alertType: 'Human Safety' }
  if (category === 'Unknown') return { ...common, status: 'Manual Review Required', safetyDecision: 'Unknown class — manual review required', deterrentRequest: 'Blocked', alertStatus: 'Created', callStatus: 'Not Required', alertType: 'Manual Review' }
  if (confidence < 80) return { ...common, status: 'Low Confidence', safetyDecision: 'Confidence below 80% — manual review required', deterrentRequest: 'Blocked', alertStatus: 'Created', callStatus: 'Not Required', alertType: 'Low Confidence' }
  if (category === 'Safe') return { ...common, status: 'Safe Detection', safetyDecision: 'Safe/domestic animal — no action required', deterrentRequest: 'Not Required', alertStatus: 'Not Required', callStatus: 'Not Required', alertType: null }
  return { ...common, status: 'Wildlife Alert', safetyDecision: 'Wild animal detected — eligible for operator review', deterrentRequest: 'Eligible for Review', alertStatus: 'Created', callStatus: 'Queued', alertType: 'Wildlife' }
}

export const simulationScenarios = [
  { animal: 'Elephant', confidence: 94 }, { animal: 'Dog', confidence: 92 },
  { animal: 'Human', confidence: 97 }, { animal: 'Unknown', confidence: 68 },
  { animal: 'Deer', confidence: 73 }, { animal: 'Wild Boar', confidence: 89 },
  { animal: 'Cattle', confidence: 95 }, { animal: 'Monkey', confidence: 86 }, { animal: 'Goat', confidence: 91 },
]
