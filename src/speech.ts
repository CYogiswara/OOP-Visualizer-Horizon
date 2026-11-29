export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

let voices: SpeechSynthesisVoice[] = []
if (canSpeak) {
  voices = speechSynthesis.getVoices()
  // Chrome fills the list later and fires this event when it's ready
  speechSynthesis.addEventListener('voiceschanged', () => {
    voices = speechSynthesis.getVoices()
  })
}

function indonesianVoice(): SpeechSynthesisVoice | undefined {
  const id = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('id'))
  return id.find((v) => v.name.includes('Google')) ?? id[0]
}

export function speak(text: string, onEnd?: () => void) {
  if (!canSpeak) return
  speechSynthesis.cancel()   
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'id-ID'
  const voice = indonesianVoice()
  if (voice) u.voice = voice
  u.rate = 0.95              
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) speechSynthesis.cancel()
}