import { useEffect, useRef, useState } from 'react'

// The old wheel-tick.wav is a 15 ms, 1.5 kHz damped pulse. Recreate it
// locally and give the stylus a lower impact with a brief vinyl crackle.
function makeBank() {
  const ctx = new AudioContext()
  function sample(seconds, wave) {
    const buffer = ctx.createBuffer(1, Math.floor(seconds * ctx.sampleRate), ctx.sampleRate)
    const pcm = buffer.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) pcm[i] = wave(i / ctx.sampleRate)
    return buffer
  }
  const tick = sample(0.015, (t) => 0.22 * Math.sin(3000 * Math.PI * t) * Math.exp(-100 * t))
  const drop = sample(0.13, (t) =>
    0.19 * Math.sin(2 * Math.PI * (145 - 360 * t) * t) * Math.exp(-64 * t) +
    (Math.random() - 0.5) * (0.19 * Math.exp(-330 * t) + 0.026 * Math.exp(-29 * t))
  )
  let last = -1
  function play(needle) {
    if (ctx.state !== 'running' || document.hidden || ctx.currentTime - last < (needle ? 0.1 : 0.055)) return
    last = ctx.currentTime
    const sound = ctx.createBufferSource()
    sound.buffer = needle ? drop : tick
    sound.connect(ctx.destination)
    sound.start()
  }
  return { ctx, play }
}

export function useRecordSounds() {
  const [enabled, setEnabled] = useState(() => localStorage.recordSounds !== 'off')
  const bank = useRef()
  function activate() {
    const { ctx } = (bank.current ??= makeBank())
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  useEffect(() => {
    if (!enabled || !window.AudioContext) return
    // Navigation to this page may already have unlocked audio.
    if (navigator.userActivation?.hasBeenActive) activate()
    const events = ['pointerdown', 'keydown', 'click', 'wheel']
    events.forEach((type) => document.addEventListener(type, activate, true))
    return () => {
      events.forEach((type) => document.removeEventListener(type, activate, true))
      bank.current?.ctx.close()
      bank.current = null
    }
  }, [enabled])
  function toggle() {
    if (!enabled) {
      const preview = (bank.current ??= makeBank())
      preview.ctx.resume().then(() => {
        if (bank.current === preview) preview.play(false)
      }).catch(() => {})
    }
    setEnabled(!enabled)
    localStorage.recordSounds = enabled ? 'off' : 'on'
  }
  return { enabled, toggle, tick: () => bank.current?.play(false), drop: () => bank.current?.play(true) }
}
