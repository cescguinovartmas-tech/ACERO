import { useLiveQuery } from 'dexie-react-hooks'
import { db, guardarAjuste, leerAjuste } from '../../db/db'
import type { HorarioMarcial, Perfil } from '../../db/types'
import { hoy } from '../../lib/fechas'
import { HORARIO_DEFECTO } from '../artes-marciales/horario'

/** undefined = cargando · null = sin perfil */
export function usePerfil(): Perfil | null | undefined {
  return useLiveQuery(async () => (await leerAjuste<Perfil>('perfil')) ?? null)
}

export async function guardarPerfil(p: Perfil) {
  await guardarAjuste('perfil', p)
}

export function usePesos() {
  return useLiveQuery(() => db.pesos.orderBy('fecha').toArray(), [], [])
}

/** Peso más reciente registrado (o el del perfil) */
export function usePesoActual(perfil: Perfil | null | undefined): number | undefined {
  const ultimo = useLiveQuery(() => db.pesos.orderBy('fecha').last())
  return ultimo?.kg ?? perfil?.pesoKg
}

export async function registrarPeso(kg: number, fecha = hoy()) {
  const existente = await db.pesos.where('fecha').equals(fecha).first()
  if (existente) await db.pesos.update(existente.id!, { kg })
  else await db.pesos.add({ fecha, kg })
}

export function useHorario(): HorarioMarcial {
  return useLiveQuery(async () => (await leerAjuste<HorarioMarcial>('horario')) ?? HORARIO_DEFECTO, [], HORARIO_DEFECTO)
}
