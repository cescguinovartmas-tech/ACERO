/** Pitidos con Web Audio (sin archivos). Se desbloquea con el primer toque del usuario. */
let ctx: AudioContext | null = null

export function desbloquearAudio() {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    /* sin audio */
  }
}

export function contextoAudio() {
  return ctx
}

export function pitido(veces = 1, frecuencia = 880, duracion = 0.18) {
  desbloquearAudio()
  if (!ctx) return
  const t0 = ctx.currentTime
  for (let i = 0; i < veces; i++) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'square'
    o.frequency.value = frecuencia
    const t = t0 + i * (duracion + 0.12)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracion)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + duracion + 0.02)
  }
  try {
    navigator.vibrate?.(veces > 1 ? [200, 100, 200] : 200)
  } catch {
    /* sin vibración */
  }
}
