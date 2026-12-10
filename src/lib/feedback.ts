/** Sonido de golpe de boxeo y vibración al tocar. Se pueden activar o desactivar en Perfil. */
import { useSyncExternalStore } from 'react'
import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { desbloquearAudio, contextoAudio } from './sonido'

const nativa = Capacitor.isNativePlatform()

export interface PreferenciasFeedback { golpe: boolean; vibracion: boolean }
const CLAVE = 'iron:feedback'
const DEFECTO: PreferenciasFeedback = { golpe: true, vibracion: true }
const oyentes = new Set<() => void>()
let actual: PreferenciasFeedback = leer()

function leer(): PreferenciasFeedback {
  try { return { ...DEFECTO, ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') } } catch { return DEFECTO }
}
export function preferencias() { return actual }
export function cambiarPreferencias(c: Partial<PreferenciasFeedback>) {
  actual = { ...actual, ...c }
  try { localStorage.setItem(CLAVE, JSON.stringify(actual)) } catch { /* sin almacenamiento */ }
  oyentes.forEach((f) => f())
}
export function usePreferencias() {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => actual)
}

/** Sintetiza un golpe: impacto grave + chasquido de guante */
export function sonidoGolpe(fuerza = 1) {
  desbloquearAudio()
  const ctx = contextoAudio()
  if (!ctx) return
  const t = ctx.currentTime
  const salida = ctx.createGain()
  salida.gain.value = 0.9 * fuerza
  salida.connect(ctx.destination)
  // Cuerpo: seno que cae de 150 a 45 Hz
  const o = ctx.createOscillator()
  const go = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(150, t)
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
  go.gain.setValueAtTime(0.0001, t)
  go.gain.exponentialRampToValueAtTime(1, t + 0.004)
  go.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
  o.connect(go).connect(salida)
  o.start(t)
  o.stop(t + 0.2)
  // Chasquido: ruido filtrado muy corto
  const n = Math.floor(ctx.sampleRate * 0.09)
  const buf = ctx.createBuffer(1, n, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3)
  const ruido = ctx.createBufferSource()
  ruido.buffer = buf
  const filtro = ctx.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.frequency.value = 1400
  filtro.Q.value = 0.8
  const gr = ctx.createGain()
  gr.gain.value = 0.7
  ruido.connect(filtro).connect(gr).connect(salida)
  ruido.start(t)
}

export function vibrar(ms: number | number[] = 10) {
  if (!actual.vibracion) return
  if (nativa) {
    // En la app nativa de iPhone se usa el motor háptico real
    const fuerte = Array.isArray(ms) || ms >= 15
    void Haptics.impact({ style: fuerte ? ImpactStyle.Heavy : ImpactStyle.Light }).catch(() => {})
    return
  }
  try { navigator.vibrate?.(ms) } catch { /* sin vibración */ }
}

/** Respuesta a una acción importante: golpe + vibración */
export function impacto() {
  if (actual.golpe) sonidoGolpe()
  vibrar(18)
}
/** Toque ligero */
export function toque() {
  vibrar(8)
}
