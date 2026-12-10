import type { Perfil } from '../../db/types'
import type { Macros } from '../nutricion/calculos'
import { ALIMENTO, alimentoExcluido, type Alimento } from './alimentos'
import { RECETAS, type Receta, type Slot } from './recetas'

export interface IngredienteMenu { id: string; g: number }
export interface ComidaMenu {
  slot: Slot
  recetaId: string
  ingredientes: IngredienteMenu[]
  macros: Macros
  estado: 'propuesta' | 'aprobada'
  /** null = sin marcar · true = comida · false = no comida */
  comida: boolean | null
}
export interface Menu {
  fecha: string
  comidas: ComidaMenu[]
  aceptado: boolean
  creado: string
  /** Objetivo con el que se calcularon las cantidades */
  objetivo: Macros
}

export const RECETA = new Map(RECETAS.map((r) => [r.id, r]))
export const NOMBRE_SLOT: Record<Slot, string> = { desayuno: 'Desayuno', comida: 'Comida', merienda: 'Merienda', cena: 'Cena', snack: 'Snack de entreno' }
export const ORDEN_SLOT: Slot[] = ['desayuno', 'comida', 'merienda', 'snack', 'cena']

/** Reparto de las kcal del día entre comidas */
export function reparto(slots: Slot[]): Record<Slot, number> {
  const base: Record<Slot, number> = slots.includes('snack')
    ? { desayuno: 0.22, comida: 0.31, merienda: 0.12, snack: 0.1, cena: 0.25 }
    : { desayuno: 0.25, comida: 0.35, merienda: 0.14, snack: 0, cena: 0.26 }
  const suma = slots.reduce((t, s) => t + base[s], 0)
  return Object.fromEntries(ORDEN_SLOT.map((s) => [s, slots.includes(s) ? base[s] / suma : 0])) as Record<Slot, number>
}

// ---------- Macros ----------
const al = (id: string): Alimento => ALIMENTO.get(id)!

export function macrosDe(ings: IngredienteMenu[]): Macros {
  const m = { kcal: 0, proteina: 0, carbohidratos: 0, grasas: 0 }
  for (const { id, g } of ings) {
    const x = al(id)
    if (!x) continue
    m.kcal += (x.kcal * g) / 100
    m.proteina += (x.p * g) / 100
    m.carbohidratos += (x.c * g) / 100
    m.grasas += (x.g * g) / 100
  }
  return { kcal: Math.round(m.kcal), proteina: Math.round(m.proteina), carbohidratos: Math.round(m.carbohidratos), grasas: Math.round(m.grasas) }
}
export function sumarMacros(lista: Macros[]): Macros {
  return lista.reduce((t, m) => ({ kcal: t.kcal + m.kcal, proteina: t.proteina + m.proteina, carbohidratos: t.carbohidratos + m.carbohidratos, grasas: t.grasas + m.grasas }), { kcal: 0, proteina: 0, carbohidratos: 0, grasas: 0 })
}

// ---------- Filtros ----------
export function recetaPermitida(r: Receta, perfil: Perfil, rechazadas: string[]): boolean {
  if (rechazadas.includes(r.id)) return false
  if (r.minutos > Math.max(perfil.tiempoCocinaMin, 5)) return false
  const terminos = [...perfil.noMeGusta, ...perfil.alergias]
  return !r.ingredientes.some(([id]) => alimentoExcluido(al(id), terminos))
}

// ---------- Escalado ----------
/** Condimentos que no se escalan */
const FIJOS = new Set(['soja-salsa', 'cacao'])
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

function redondearCantidad(id: string, g: number): number {
  const x = al(id)
  if (x.unidad?.entera) return Math.max(1, Math.round(g / x.unidad.g)) * x.unidad.g
  if (x.unidad && x.unidad.g >= 50) return Math.max(0.5, Math.round((g / x.unidad.g) * 2) / 2) * x.unidad.g
  if (x.unidad) return Math.max(1, Math.round(g / x.unidad.g)) * x.unidad.g
  if (g < 60) return Math.max(5, Math.round(g / 5) * 5)
  return Math.round(g / 10) * 10
}

/**
 * Escala una receta para acercarse a kcal y proteína objetivo.
 * Fuentes de proteína y el resto se escalan por separado; las verduras se quedan igual.
 */
export function escalar(r: Receta, kcal: number, prot: number): IngredienteMenu[] {
  const grupos = { p: [0, 0], x: [0, 0], f: [0, 0] } as Record<'p' | 'x' | 'f', [number, number]>
  const grupo = (id: string): 'p' | 'x' | 'f' => {
    const c = al(id).cat
    return FIJOS.has(id) || c === 'verdura' ? 'f' : c === 'proteina' || c === 'lacteo' ? 'p' : 'x'
  }
  for (const [id, g] of r.ingredientes) {
    const x = al(id)
    const k = grupo(id)
    grupos[k][0] += (x.kcal * g) / 100
    grupos[k][1] += (x.p * g) / 100
  }
  const [Kp, Pp] = grupos.p, [Kx, Px] = grupos.x, [Kf, Pf] = grupos.f
  const K = kcal - Kf, P = prot - Pf
  let fp = 1, fx = 1
  const det = Kp * Px - Kx * Pp
  if (Kp > 0 && Kx > 0 && Math.abs(det) > 1e-6) {
    fp = (K * Px - Kx * P) / det
    fx = (Kp * P - K * Pp) / det
  } else {
    fp = fx = K / Math.max(1, Kp + Kx)
  }
  fp = clamp(fp, 0.6, 2.2)
  if (Kx > 0) fx = clamp((K - fp * Kp) / Kx, 0.4, 2.0)
  else fx = 1
  return r.ingredientes.map(([id, g]) => {
    const k = grupo(id)
    const f = k === 'p' ? fp : k === 'x' ? fx : 1
    return { id, g: redondearCantidad(id, g * f) }
  })
}

function comidaPara(r: Receta, slot: Slot, objetivo: Macros, peso: number): ComidaMenu {
  const ingredientes = escalar(r, objetivo.kcal * peso, objetivo.proteina * peso)
  return { slot, recetaId: r.id, ingredientes, macros: macrosDe(ingredientes), estado: 'propuesta', comida: null }
}

function error(total: Macros, o: Macros) {
  return Math.abs(total.kcal - o.kcal) / o.kcal + 1.5 * Math.max(0, o.proteina - total.proteina) / o.proteina + 0.5 * Math.max(0, total.proteina - o.proteina * 1.15) / o.proteina + 0.3 * Math.abs(total.grasas - o.grasas) / Math.max(1, o.grasas)
}

export interface OpcionesMenu {
  perfil: Perfil
  objetivo: Macros
  slots: Slot[]
  rechazadas: string[]
  favoritos: string[]
  /** Recetas usadas recientemente (se evitan) */
  recientes: string[]
}

function candidatas(slot: Slot, o: OpcionesMenu) {
  const lista = RECETAS.filter((r) => r.slots.includes(slot) && recetaPermitida(r, o.perfil, o.rechazadas))
  // Si los filtros son muy estrictos, se relaja el tiempo de cocina
  return lista.length ? lista : RECETAS.filter((r) => r.slots.includes(slot) && recetaPermitida(r, { ...o.perfil, tiempoCocinaMin: 60 }, o.rechazadas))
}

function elegir<T>(lista: T[], peso: (x: T) => number): T {
  const pesos = lista.map(peso)
  let t = Math.random() * pesos.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lista.length; i++) if ((t -= pesos[i]) <= 0) return lista[i]
  return lista[lista.length - 1]
}

export function generarMenu(fecha: string, o: OpcionesMenu): Menu {
  const pesos = reparto(o.slots)
  const cands = Object.fromEntries(o.slots.map((s) => [s, candidatas(s, o)])) as Record<Slot, Receta[]>
  const pesoReceta = (r: Receta) => (o.favoritos.includes(r.id) ? 2.5 : 1) * (o.recientes.includes(r.id) ? 0.15 : 1)
  let mejor: { comidas: ComidaMenu[]; err: number } | null = null
  for (let i = 0; i < 250; i++) {
    const usadas = new Set<string>()
    const comidas: ComidaMenu[] = []
    for (const s of o.slots) {
      const lista = cands[s].filter((r) => !usadas.has(r.id))
      if (!lista.length) continue
      const r = elegir(lista, pesoReceta)
      usadas.add(r.id)
      comidas.push(comidaPara(r, s, o.objetivo, pesos[s]))
    }
    const err = error(sumarMacros(comidas.map((c) => c.macros)), o.objetivo) + Math.random() * 0.02
    if (!mejor || err < mejor.err) mejor = { comidas, err }
  }
  return { fecha, comidas: mejor?.comidas ?? [], aceptado: false, creado: new Date().toISOString(), objetivo: o.objetivo }
}

/** Alternativa para una comida con macros parecidos */
export function alternativa(menu: Menu, indice: number, o: OpcionesMenu, excluir: string[]): ComidaMenu | null {
  const actual = menu.comidas[indice]
  const pesos = reparto(menu.comidas.map((c) => c.slot))
  const enMenu = menu.comidas.map((c) => c.recetaId)
  const lista = candidatas(actual.slot, o).filter((r) => !excluir.includes(r.id) && !enMenu.includes(r.id))
  if (!lista.length) return null
  const opciones = lista
    .map((r) => comidaPara(r, actual.slot, o.objetivo, pesos[actual.slot]))
    .map((c) => ({ c, d: Math.abs(c.macros.kcal - actual.macros.kcal) / Math.max(1, actual.macros.kcal) + Math.abs(c.macros.proteina - actual.macros.proteina) / Math.max(1, actual.macros.proteina) }))
    .sort((a, b) => a.d - b.d)
  const top = opciones.slice(0, 4)
  return top[Math.floor(Math.random() * top.length)].c
}

/** Recalcula cantidades de las comidas no tomadas para cuadrar con un nuevo objetivo (p. ej. si faltas a un entreno) */
export function reajustarMenu(menu: Menu, objetivo: Macros): Menu {
  const hechas = menu.comidas.filter((c) => c.comida === true)
  const consumido = sumarMacros(hechas.map((c) => c.macros))
  const pendientes = menu.comidas.filter((c) => c.comida !== true)
  const pesos = reparto(menu.comidas.map((c) => c.slot))
  const pesoPend = pendientes.reduce((t, c) => t + pesos[c.slot], 0) || 1
  const resto = { kcal: Math.max(0, objetivo.kcal - consumido.kcal), proteina: Math.max(0, objetivo.proteina - consumido.proteina), carbohidratos: 0, grasas: 0 }
  const comidas = menu.comidas.map((c) => {
    if (c.comida === true) return c
    const r = RECETA.get(c.recetaId)
    if (!r) return c
    const f = pesos[c.slot] / pesoPend
    const ingredientes = escalar(r, resto.kcal * f, resto.proteina * f)
    return { ...c, ingredientes, macros: macrosDe(ingredientes) }
  })
  return { ...menu, comidas, objetivo }
}

/** Sustituye una comida escalándola para su hueco */
export function comidaConReceta(menu: Menu, slot: Slot, recetaId: string): ComidaMenu {
  const r = RECETA.get(recetaId)!
  const pesos = reparto(menu.comidas.map((c) => c.slot).concat(menu.comidas.some((c) => c.slot === slot) ? [] : [slot]))
  return comidaPara(r, slot, menu.objetivo, pesos[slot])
}

/** Texto de cantidad en medidas caseras */
export function cantidadTexto(id: string, g: number): string {
  const x = al(id)
  if (x.unidad) {
    const n = g / x.unidad.g
    const entero = Math.floor(n)
    const medio = n - entero >= 0.5
    const num = entero === 0 && medio ? '½' : `${entero}${medio ? '½' : ''}`
    const nombre = n > 1 ? x.unidad.pl : x.unidad.s
    return x.unidad.g >= 50 || x.unidad.entera ? `${num} ${nombre}${x.unidad.entera ? '' : ` (${Math.round(g)} g)`}` : `${num} ${nombre} (${Math.round(g)} g)`
  }
  return `${Math.round(g)} g de ${x.nombre}`
}
