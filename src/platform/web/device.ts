export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

let audio: AudioContext | undefined

/** Call from a tap, or iOS will not allow the sound later. */
export function unlockSound(): void {
  try {
    audio ??= new AudioContext()
    void audio.resume()
  } catch {
    // No sound on this device; the on-screen timer still works.
  }
}

export function beep(): void {
  if (!audio) return
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  tone.frequency.value = 880
  volume.gain.setValueAtTime(0.25, audio.currentTime)
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.6)
  tone.connect(volume).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.6)
}

/** Keeps the screen on while a timer runs, where the phone supports it. Returns how to stop. */
export function keepScreenOn(): () => void {
  let lock: WakeLockSentinel | undefined
  let stopped = false
  const request = () => {
    if (document.visibilityState !== 'visible') return
    navigator.wakeLock?.request('screen').then(
      (next) => (stopped ? void next.release() : void (lock = next)),
      () => {},
    )
  }
  request()
  // iOS releases the lock when the app is left, so ask again on return.
  document.addEventListener('visibilitychange', request)
  return () => {
    stopped = true
    document.removeEventListener('visibilitychange', request)
    void lock?.release()
  }
}
