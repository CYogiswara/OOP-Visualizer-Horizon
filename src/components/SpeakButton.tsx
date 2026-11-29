import { useEffect, useState } from 'react'
import { canSpeak, speak, stopSpeaking } from '../speech'

export function SpeakButton({ text, label = 'Bacakan' }: { text: string; label?: string }) {
  const [playing, setPlaying] = useState(false)

  useEffect(() => () => stopSpeaking(), [])

  if (!canSpeak) return null   

  return (
    <button
      type="button"
      onClick={() => {
        if (playing) {
          stopSpeaking()
          setPlaying(false)
        } else {
          setPlaying(true)
          speak(text, () => setPlaying(false))
        }
      }}
      aria-label={playing ? 'Hentikan suara' : label}
      title={playing ? 'Hentikan' : label}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs
        ${playing ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-stone-300 text-stone-600 hover:border-indigo-400'}`}
    >
      {playing ? '■ Stop' : '🔊 Dengar'}
    </button>
  )
}