import { useLiveQuery } from 'dexie-react-hooks'
import { db, guardarAjuste } from '../../db/db'
import type { HorarioMarcial, SesionMarcial } from '../../db/types'
import { diaSemana, hoy, sumarDias, type Fecha } from '../../lib/fechas'

export async function guardarHorario(h: HorarioMarcial) {
  await guardarAjuste('horario', h)
}

export function useSesiones() {
  return useLiveQuery(() => db.marciales.orderBy('fecha').toArray(), [], [] as SesionMarcial[])
}
export function useSesion(fecha: Fecha) {
  return useLiveQuery(() => db.marciales.where('fecha').equals(fecha).first(), [fecha])
}

/** Guarda (o sustituye) la sesión de un día */
export async function guardarSesion(s: SesionMarcial) {
  const previa = await db.marciales.where('fecha').equals(s.fecha).first()
  if (previa) await db.marciales.put({ ...s, id: previa.id })
  else await db.marciales.add(s)
}
export async function borrarSesion(fecha: Fecha) {
  await db.marciales.where('fecha').equals(fecha).delete()
}

export interface Asistencia {
  /** Días programados (o con sesión extra) del mes hasta hoy */
  programados: number
  asistidos: number
  porcentaje: number
  racha: number
  pendientes: Fecha[]
}

/** Estadísticas de asistencia del mes de `ref` y racha actual */
export function calcularAsistencia(sesiones: SesionMarcial[], horario: HorarioMarcial, desde: Fecha, ref = hoy()): Asistencia {
  const porFecha = new Map(sesiones.map((s) => [s.fecha, s]))
  const mes = ref.slice(0, 7)
  let programados = 0
  let asistidos = 0
  const inicio = `${mes}-01` > desde ? `${mes}-01` : desde
  for (let f = inicio; f <= ref; f = sumarDias(f, 1)) {
    const s = porFecha.get(f)
    if (horario[diaSemana(f)] || s) {
      if (f === ref && !s) continue // hoy sin responder no cuenta aún
      programados++
      if (s?.asistio) asistidos++
    }
  }
  // Racha: sesiones programadas seguidas a las que has ido (hacia atrás)
  let racha = 0
  for (let i = 0, f = ref; i < 365 && f >= desde; i++, f = sumarDias(f, -1)) {
    const s = porFecha.get(f)
    const tocaba = !!horario[diaSemana(f)] || !!s
    if (!tocaba) continue
    if (s?.asistio) racha++
    else if (f === ref && !s) continue
    else break
  }
  // Días de la última semana sin responder
  const pendientes: Fecha[] = []
  for (let i = 1; i <= 6; i++) {
    const f = sumarDias(ref, -i)
    if (f < desde) break
    if (horario[diaSemana(f)] && !porFecha.has(f)) pendientes.push(f)
  }
  return { programados, asistidos, porcentaje: programados ? Math.round((asistidos / programados) * 100) : 0, racha, pendientes }
}
