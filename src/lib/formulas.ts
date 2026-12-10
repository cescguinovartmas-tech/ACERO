/** 1RM estimado (Epley) */
export function epley(kg: number, reps: number): number {
  if (!kg || !reps) return 0
  if (reps === 1) return kg
  return kg * (1 + reps / 30)
}
export const redondear = (n: number, paso = 0.5) => Math.round(n / paso) * paso
export function formatoKg(n: number) {
  return (Math.round(n * 10) / 10).toLocaleString('es-ES')
}
export function formatoDuracion(ms: number) {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = s % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${p(m)}:${p(ss)}` : `${p(m)}:${p(ss)}`
}
