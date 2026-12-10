import { useLiveQuery } from 'dexie-react-hooks'
import type { EntityTable } from 'dexie'
import { db, guardarAjuste, leerAjuste } from '../../db/db'
import type { Perfil } from '../../db/types'
import { sumarDias, type Fecha } from '../../lib/fechas'
import type { Macros } from '../nutricion/calculos'
import type { Menu, OpcionesMenu } from './generador'
import type { Slot } from './recetas'

export const menus = () => db.menus as unknown as EntityTable<Menu, 'fecha'>
const favs = () => db.favoritos as unknown as EntityTable<{ recetaId: string }, 'recetaId'>

export function useMenu(fecha: Fecha) {
  return useLiveQuery(async () => (await menus().get(fecha)) ?? null, [fecha])
}
export function useMenus() {
  return useLiveQuery(() => menus().orderBy('fecha').reverse().toArray(), [], [] as Menu[])
}
export async function guardarMenu(m: Menu) {
  await menus().put(m)
}

export function useFavoritos() {
  return useLiveQuery(async () => (await favs().toArray()).map((f) => f.recetaId), [], [] as string[])
}
export async function alternarFavorito(recetaId: string) {
  if (await favs().get(recetaId)) await favs().delete(recetaId)
  else await favs().put({ recetaId })
}

export function useRechazadas() {
  return useLiveQuery(async () => (await leerAjuste<string[]>('recetasRechazadas')) ?? [], [], [] as string[])
}
export async function rechazarReceta(id: string) {
  const r = (await leerAjuste<string[]>('recetasRechazadas')) ?? []
  if (!r.includes(id)) await guardarAjuste('recetasRechazadas', [...r, id])
}
export async function recuperarReceta(id: string) {
  const r = (await leerAjuste<string[]>('recetasRechazadas')) ?? []
  await guardarAjuste('recetasRechazadas', r.filter((x) => x !== id))
}

/** Prepara las opciones del generador para una fecha */
export async function opcionesPara(perfil: Perfil, objetivo: Macros, fecha: Fecha, slots: Slot[]): Promise<OpcionesMenu> {
  const rechazadas = (await leerAjuste<string[]>('recetasRechazadas')) ?? []
  const favoritos = (await favs().toArray()).map((f) => f.recetaId)
  const previos = await menus().where('fecha').between(sumarDias(fecha, -3), fecha, true, false).toArray()
  const recientes = previos.flatMap((m) => m.comidas.map((c) => c.recetaId))
  return { perfil, objetivo, slots, rechazadas, favoritos, recientes }
}

export const SLOTS_BASE: Slot[] = ['desayuno', 'comida', 'merienda', 'cena']
