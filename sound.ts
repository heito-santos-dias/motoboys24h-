// Alerta sonoro gerado pelo próprio navegador (Web Audio API): não depende de arquivos externos.
type AudioCtor = typeof AudioContext

let ctx: AudioContext | null = null

/** Precisa ser chamada dentro de um clique (regra dos navegadores de celular). */
export function unlockAudio(): boolean {
  try {
    const Ctor: AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: AudioCtor }).webkitAudioContext
    if (!ctx) ctx = new Ctor()
    if (ctx.state === 'suspended') void ctx.resume()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    g.gain.value = 0.0001
    o.connect(g)
    g.connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.05)
    return true
  } catch {
    return false
  }
}

export function playAlert() {
  if (!ctx) return
  const c = ctx
  if (c.state === 'suspended') void c.resume()
  const notes = [880, 1175, 880, 1175, 880, 1175]
  notes.forEach((freq, i) => {
    const t = c.currentTime + i * 0.22
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'square'
    o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    o.connect(g)
    g.connect(c.destination)
    o.start(t)
    o.stop(t + 0.21)
  })
  if ('vibrate' in navigator) navigator.vibrate([300, 120, 300, 120, 500])
}
