const toLocalISODate = (date) => {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

const dateDaysAgo = (days) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return toLocalISODate(date)
}

export const todayDate = dateDaysAgo(0)

export const detectionHistory = [
  { id: 1, animal: 'Elephant', category: 'Wild', confidence: 94, date: todayDate, time: '10:42 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: false },
  { id: 2, animal: 'Dog', category: 'Safe', confidence: 91, date: todayDate, time: '10:31 PM', status: 'Safe' },
  { id: 3, animal: 'Deer', category: 'Wild', confidence: 89, date: todayDate, time: '9:55 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 4, animal: 'Cattle', category: 'Safe', confidence: 96, date: todayDate, time: '9:30 PM', status: 'Safe' },
  { id: 5, animal: 'Monkey', category: 'Wild', confidence: 87, date: todayDate, time: '9:15 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: false },
  { id: 6, animal: 'Goat', category: 'Safe', confidence: 93, date: todayDate, time: '8:48 PM', status: 'Safe' },
  { id: 7, animal: 'Dog', category: 'Safe', confidence: 88, date: todayDate, time: '7:22 PM', status: 'Safe' },
  { id: 8, animal: 'Wild Boar', category: 'Wild', confidence: 92, date: dateDaysAgo(1), time: '11:18 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 9, animal: 'Cattle', category: 'Safe', confidence: 95, date: dateDaysAgo(1), time: '8:04 PM', status: 'Safe' },
  { id: 10, animal: 'Elephant', category: 'Wild', confidence: 90, date: dateDaysAgo(1), time: '6:37 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 11, animal: 'Goat', category: 'Safe', confidence: 86, date: dateDaysAgo(1), time: '4:21 PM', status: 'Safe' },
  { id: 12, animal: 'Dog', category: 'Safe', confidence: 97, date: dateDaysAgo(2), time: '10:12 PM', status: 'Safe' },
  { id: 13, animal: 'Deer', category: 'Wild', confidence: 85, date: dateDaysAgo(2), time: '7:49 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 14, animal: 'Cattle', category: 'Safe', confidence: 92, date: dateDaysAgo(2), time: '3:15 PM', status: 'Safe' },
  { id: 15, animal: 'Monkey', category: 'Wild', confidence: 88, date: dateDaysAgo(3), time: '9:02 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 16, animal: 'Goat', category: 'Safe', confidence: 90, date: dateDaysAgo(3), time: '6:44 PM', status: 'Safe' },
  { id: 17, animal: 'Dog', category: 'Safe', confidence: 94, date: dateDaysAgo(3), time: '2:27 PM', status: 'Safe' },
  { id: 18, animal: 'Wild Boar', category: 'Wild', confidence: 91, date: dateDaysAgo(4), time: '11:09 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 19, animal: 'Cattle', category: 'Safe', confidence: 89, date: dateDaysAgo(4), time: '8:53 PM', status: 'Safe' },
  { id: 20, animal: 'Elephant', category: 'Wild', confidence: 96, date: dateDaysAgo(5), time: '10:25 PM', status: 'Alert', alertType: 'Wildlife Alert', acknowledged: true },
  { id: 21, animal: 'Goat', category: 'Safe', confidence: 87, date: dateDaysAgo(5), time: '5:38 PM', status: 'Safe' },
  { id: 22, animal: 'Dog', category: 'Safe', confidence: 93, date: dateDaysAgo(6), time: '9:47 PM', status: 'Safe' },
  { id: 23, animal: 'Cattle', category: 'Safe', confidence: 98, date: dateDaysAgo(6), time: '4:16 PM', status: 'Safe' },
  { id: 24, animal: 'Goat', category: 'Safe', confidence: 90, date: dateDaysAgo(7), time: '7:05 PM', status: 'Safe' },
]

const wildCount = detectionHistory.filter(({ category }) => category === 'Wild').length
const safeCount = detectionHistory.filter(({ category }) => category === 'Safe').length
const alertsToday = detectionHistory.filter(({ status, date }) => status === 'Alert' && date === todayDate).length

export const dashboardStats = [
  { label: 'Total Detections', value: detectionHistory.length, icon: 'scan', to: '/history' },
  { label: 'Wild Animals', value: wildCount, icon: 'wild', tone: 'amber', to: '/history?category=wild' },
  { label: 'Safe Animals', value: safeCount, icon: 'safe', tone: 'green', to: '/history?category=safe' },
  { label: 'Alerts Today', value: alertsToday, icon: 'alert', tone: 'red', to: '/alerts?period=today' },
]

export const systemStatus = { overall: 'Monitoring', camera: 'Online', aiModel: 'Active', protectionSystem: 'Standby' }
export const latestDetection = { ...detectionHistory[0], status: 'Wildlife Alert' }
export const recentDetections = detectionHistory.slice(0, 5)
export const animalClasses = { wild: ['Elephant', 'Wild Boar', 'Deer', 'Monkey'], safe: ['Cattle', 'Goat', 'Dog'] }
