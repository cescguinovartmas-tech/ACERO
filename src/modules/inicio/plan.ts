import { useLiveQuery } from 'dexie-react-hooks'
import { guardarAjuste, leerAjuste } from '../../db/db'
import { diaSemana, sumarDias, type Fecha } from '../../lib/fechas'
import { clavePlan, type PlanDia } from '../nutricion/entrenoDia'
import type { DiaRutina, Rutina } from '../gimnasio/tipos'

export function usePlan(fecha: Fecha) {
  return useLiveQuery(async () => (await leerAjuste<PlanDia>(clavePlan(fecha))) ?? {}, [fecha], {} as PlanDia)
}
export async function cambiarPlan(fecha: Fecha, c: Partial<PlanDia> & { movidoA?: Fecha }) {
  const p = (await leerAjuste<PlanDia & { movidoA?: Fecha }>(clavePlan(fecha))) ?? {}
  await guardarAjuste(clavePlan(fecha), { ...p, ...c })
}

/** Día de rutina que toca en una fecha, teniendo en cuenta lo que has saltado o movido */
export function diaConPlan(r: Rutina | undefined, fecha: Fecha, plan: PlanDia): DiaRutina | undefined {
  if (plan.gymExtra) return r?.dias.find((d) => d.id === plan.gymExtra)
  if (plan.gymOmitido) return undefined
  return r?.dias.find((d) => d.diaSemana === diaSemana(fecha))
}

/** Días próximos (hasta 6) a los que mover un entreno: sin gimnasio previsto */
export function diasParaMover(r: Rutina | undefined, desde: Fecha): Fecha[] {
  const res: Fecha[] = []
  for (let i = 1; i <= 6; i++) {
    const f = sumarDias(desde, i)
    if (!r?.dias.some((d) => d.diaSemana === diaSemana(f))) res.push(f)
  }
  return res
}

export async function moverGym(origen: Fecha, destino: Fecha | null, diaId: string) {
  await cambiarPlan(origen, { gymOmitido: true, gymExtra: undefined, movidoA: destino ?? undefined })
  if (destino) await cambiarPlan(destino, { gymExtra: diaId, gymOmitido: false })
}
export async function deshacerMover(origen: Fecha) {
  const p = (await leerAjuste<PlanDia & { movidoA?: Fecha }>(clavePlan(origen))) ?? {}
  if (p.movidoA) await cambiarPlan(p.movidoA, { gymExtra: undefined })
  await cambiarPlan(origen, { gymOmitido: false, movidoA: undefined })
}
