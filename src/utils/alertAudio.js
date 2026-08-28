export const alertMessages = {
  english: 'Alert from Zone A. A wild animal has been detected. Please check the monitoring dashboard and respond safely.',
  tamil: 'மண்டலம் ஏ-இலிருந்து எச்சரிக்கை. ஒரு காட்டு விலங்கு கண்டறியப்பட்டுள்ளது. கண்காணிப்பு பலகையைச் சரிபார்த்து பாதுகாப்பாக செயல்படுங்கள்.',
}

const selectVoice = (language) => window.speechSynthesis?.getVoices().find((voice) => voice.lang.toLowerCase().startsWith(language.toLowerCase()))

export function speakBilingualAlert() {
  if (!('speechSynthesis' in window)) throw new Error('Speech playback is not supported by this browser')
  window.speechSynthesis.cancel()
  const tamil = new SpeechSynthesisUtterance(alertMessages.tamil)
  tamil.lang = 'ta-IN'
  tamil.voice = selectVoice('ta') || null
  tamil.rate = 0.88
  const english = new SpeechSynthesisUtterance(alertMessages.english)
  english.lang = 'en-IN'
  english.voice = selectVoice('en-IN') || selectVoice('en') || null
  english.rate = 0.92
  tamil.onend = () => window.speechSynthesis.speak(english)
  window.speechSynthesis.speak(tamil)
}

export function stopAlertSpeech() {
  window.speechSynthesis?.cancel()
}

export async function playWarningPattern() {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) throw new Error('Warning sound is not supported by this browser')
  const context = new AudioContext()
  await context.resume()
  const now = context.currentTime
  const pulses = [0, 0.42, 0.84]
  pulses.forEach((offset) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(720, now + offset)
    gain.gain.setValueAtTime(0.0001, now + offset)
    gain.gain.exponentialRampToValueAtTime(0.16, now + offset + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.26)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now + offset)
    oscillator.stop(now + offset + 0.28)
  })
  window.setTimeout(() => context.close(), 1500)
}
