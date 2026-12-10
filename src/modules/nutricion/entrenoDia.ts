import { useLiveQuery } from 'dexie-react-hooks'
import { db, leerAjuste } from '../../db/db'
import type { HorarioMarcial, Perfil, SesionMarcial } from '../../db/types'
import { diaSemana, type Fecha } from '../../lib/fechas'
import { HORARIO_DEFECTO } from '../artes-marciales/horario'
import type { Entreno, Rutina } from '../gimnasio/tipos'
import { calcularObjetivoDia, type EntrenoDia } from './calculos'

/** Plan del día: lo que has dicho que vas a saltarte o mover */
export interface PlanDia {
  gymOmitido?: boolean
  /** Día de rutina que haces hoy aunque no tocara (movido desde otro día) */
  gymExtra?: string
  /** Si el gimnasio se movió, a qué día */
  movidoA?: string
  revisado?: boolean
}
export const clavePlan = (f: Fecha) => `plan:${f}`

/** Entreno real o previsto de un día: lo que ya registraste manda; si no, el horario y la rutina */
export async function entrenoDelDia(fecha: Fecha): Promise<EntrenoDia & { previsto: { marcial: boolean; gym: boolean } }> {
  const horario = (await leerAjuste<HorarioMarcial>('horario')) ?? HORARIO_DEFECTO
  const rutina = await leerAjuste<Rutina>('rutina')
  const plan = (await leerAjuste<PlanDia>(clavePlan(fecha))) ?? {}
  const sesion: SesionMarcial | undefined = await db.marciales.where('fecha').equals(fecha).first()
  const entrenos = (await db.entrenos.where('fecha').equals(fecha).toArray()) as Entreno[]
  const enCurso = await leerAjuste<Entreno | null>('entrenoEnCurso')

  const r: EntrenoDia = {}
  const prevMarcial = !!horario[diaSemana(fecha)]
  if (sesion) {
    if (sesion.asistio) r.marcial = { disciplina: sesion.disciplina, duracionMin: sesion.duracionMin, intensidad: sesion.intensidad }
  } else if (prevMarcial) r.marcial = { disciplina: horario[diaSemana(fecha)]! }

  const prevGym = (!!rutina?.dias.some((d) => d.diaSemana === diaSemana(fecha)) && !plan.gymOmitido) || !!plan.gymExtra
  if (entrenos.length) {
    const min = entrenos.reduce((t, e) => t + ((e.fin ?? e.inicio) - e.inicio) / 60000, 0)
    r.gym = { duracionMin: Math.max(30, Math.round(min)) }
  } else if (enCurso?.fecha === fecha || prevGym) r.gym = {}
  return { ...r, previsto: { marcial: prevMarcial, gym: prevGym } }
}

export function useObjetivoDia(perfil: Perfil | null | undefined, pesoKg: number | undefined, fecha: Fecha) {
  return useLiveQuery(async () => {
    if (!perfil || !pesoKg) return undefined
    const e = await entrenoDelDia(fecha)
    return { ...calcularObjetivoDia(perfil, pesoKg, e), entreno: e }
  }, [perfil, pesoKg, fecha])
}
