import { db, leerAjuste } from '../../db/db'
import type { HorarioMarcial, SesionMarcial } from '../../db/types'
import { diaSemana, hoy, inicioSemana, sumarDias, type Fecha } from '../../lib/fechas'
import { HORARIO_DEFECTO } from '../artes-marciales/horario'
import { menus } from '../alimentacion/datos'
import { sumarMacros, type Menu } from '../alimentacion/generador'
import type { Entreno, Rutina } from '../gimnasio/tipos'
import { clavePlan, type PlanDia } from '../nutricion/entrenoDia'

export interface Resumen {
  rachaEntreno: number
  rachaDieta: number
  semana: { entrenos: number; pesoMedio: number | null; kcalMedia: number | null }
  ultimos7: { fecha: Fecha; kcal: number; objetivo: number }[]
}

const dietaCumplida = (m: Menu | undefined) => {
  if (!m) return false
  const comido = sumarMacros(m.comidas.filter((c) => c.comida === true).map((c) => c.macros)).kcal
  return comido >= m.objetivo.kcal * 0.85 && comido <= m.objetivo.kcal * 1.12
}

export async function calcularResumen(desde: Fecha): Promise<Resumen> {
  const h = hoy()
  const horario = (await leerAjuste<HorarioMarcial>('horario')) ?? HORARIO_DEFECTO
  const rutina = await leerAjuste<Rutina>('rutina')
  const sesiones = new Map((await db.marciales.toArray()).map((s: SesionMarcial) => [s.fecha, s]))
  const entrenos = (await db.entrenos.toArray()) as Entreno[]
  const diasGym = new Set(entrenos.map((e) => e.fecha))
  const listaMenus = new Map((await menus().toArray()).map((m) => [m.fecha, m]))

  // Racha de entreno: días con algo previsto en los que cumpliste todo
  let rachaEntreno = 0
  for (let f = h; f >= desde; f = sumarDias(f, -1)) {
    const plan = (await leerAjuste<PlanDia>(clavePlan(f))) ?? {}
    const sesion = sesiones.get(f)
    const tocaMarcial = !!horario[diaSemana(f)]
    const tocaGym = (!!rutina?.dias.some((d) => d.diaSemana === diaSemana(f)) && !plan.gymOmitido) || !!plan.gymExtra
    const marcialOk = sesion?.asistio || (!tocaMarcial && !sesion)
    const gymOk = diasGym.has(f) || !tocaGym
    const algo = tocaMarcial || tocaGym || sesion?.asistio || diasGym.has(f)
    if (!algo) continue
    if (marcialOk && gymOk) rachaEntreno++
    else if (f === h) continue // hoy aún puede cumplirse
    else break
  }

  let rachaDieta = 0
  for (let f = h; f >= desde; f = sumarDias(f, -1)) {
    if (dietaCumplida(listaMenus.get(f))) rachaDieta++
    else if (f === h) continue
    else break
  }

  const lunes = inicioSemana(h)
  const pesos = (await db.pesos.where('fecha').between(lunes, h, true, true).toArray()).map((p) => p.kg)
  const kcalDias: number[] = []
  const ultimos7: Resumen['ultimos7'] = []
  for (let i = 6; i >= 0; i--) {
    const f = sumarDias(h, -i)
    const m = listaMenus.get(f)
    const kcal = m ? sumarMacros(m.comidas.filter((c) => c.comida === true).map((c) => c.macros)).kcal : 0
    ultimos7.push({ fecha: f, kcal, objetivo: m?.objetivo.kcal ?? 0 })
    if (f >= lunes && kcal > 0) kcalDias.push(kcal)
  }
  const entrenosSemana = entrenos.filter((e) => e.fecha >= lunes).length + [...sesiones.values()].filter((s) => s.fecha >= lunes && s.asistio).length

  return {
    rachaEntreno,
    rachaDieta,
    semana: {
      entrenos: entrenosSemana,
      pesoMedio: pesos.length ? Math.round((pesos.reduce((a, b) => a + b, 0) / pesos.length) * 10) / 10 : null,
      kcalMedia: kcalDias.length ? Math.round(kcalDias.reduce((a, b) => a + b, 0) / kcalDias.length) : null,
    },
    ultimos7,
  }
}
