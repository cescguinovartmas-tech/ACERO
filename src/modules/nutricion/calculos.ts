import type { Disciplina, Objetivo, Perfil } from '../../db/types'

/** Entreno real (o previsto) de un día, usado para ajustar calorías */
export interface EntrenoDia {
  marcial?: { disciplina: Disciplina; duracionMin?: number; intensidad?: number }
  gym?: { duracionMin?: number }
}

export interface Macros {
  kcal: number
  proteina: number
  carbohidratos: number
  grasas: number
}

export interface ObjetivoDia extends Macros {
  tipoDia: 'descanso' | 'marcial' | 'gym' | 'doble'
  mantenimiento: number
  gastoEjercicio: number
}

/** Mifflin-St Jeor */
export function metabolismoBasal(p: Pick<Perfil, 'sexo' | 'edad' | 'alturaCm'>, pesoKg: number): number {
  return 10 * pesoKg + 6.25 * p.alturaCm - 5 * p.edad + (p.sexo === 'hombre' ? 5 : -161)
}

/** Factor de actividad fuera del deporte (el deporte se suma aparte, según el día) */
export const FACTOR_ACTIVIDAD = { sedentaria: 1.25, ligera: 1.375, activa: 1.5 } as const

export const AJUSTE_OBJETIVO: Record<Objetivo, number> = {
  ganar: 300,
  perder: -400,
  recomposicion: -150,
  mantener: 0,
  rendimiento: 100,
}

export const PROTEINA_G_KG: Record<Objetivo, number> = {
  ganar: 2.0,
  perder: 2.2,
  recomposicion: 2.2,
  mantener: 1.8,
  rendimiento: 2.0,
}

export const TEXTO_OBJETIVO: Record<Objetivo, string> = {
  ganar: 'Ganar masa muscular',
  perder: 'Perder grasa',
  recomposicion: 'Recomposición',
  mantener: 'Mantener',
  rendimiento: 'Rendimiento en combate',
}

/** kcal gastadas en artes marciales: MET según intensidad (1-10) */
export function gastoMarcial(pesoKg: number, duracionMin = 75, intensidad = 7): number {
  const met = 4 + intensidad * 0.5 // 1 → 4,5 MET · 10 → 9 MET (media de la clase, con pausas)
  return met * pesoKg * (duracionMin / 60) * 0.75 // se descuenta el gasto basal ya contado
}

/** kcal gastadas en una sesión de fuerza */
export function gastoGym(pesoKg: number, duracionMin = 60): number {
  return 3.5 * pesoKg * (duracionMin / 60) * 0.8
}

const r5 = (n: number) => Math.round(n / 5) * 5

export function calcularObjetivoDia(perfil: Perfil, pesoKg: number, entreno: EntrenoDia = {}): ObjetivoDia {
  const basal = metabolismoBasal(perfil, pesoKg)
  const mantenimiento = basal * FACTOR_ACTIVIDAD[perfil.actividadDiaria]
  let gastoEjercicio = 0
  if (entreno.marcial) gastoEjercicio += gastoMarcial(pesoKg, entreno.marcial.duracionMin, entreno.marcial.intensidad)
  if (entreno.gym) gastoEjercicio += gastoGym(pesoKg, entreno.gym.duracionMin ?? perfil.duracionSesionMin)

  const entrena = gastoEjercicio > 0
  // En días de descanso se baja un poco más (unas 100 kcal) para compensar el resto de la semana
  const ajusteDescanso = entrena ? 0 : -100
  // En pérdida de grasa no se "come de vuelta" todo el ejercicio, solo un 75 %
  const factorEjercicio = perfil.objetivo === 'perder' ? 0.75 : 1
  const kcal = Math.max(1200, mantenimiento + gastoEjercicio * factorEjercicio + AJUSTE_OBJETIVO[perfil.objetivo] + ajusteDescanso)

  const proteina = PROTEINA_G_KG[perfil.objetivo] * pesoKg
  const grasas = (entrena ? 0.8 : 1.0) * pesoKg
  const carbohidratos = Math.max(50, (kcal - proteina * 4 - grasas * 9) / 4)

  const tipoDia = entreno.marcial && entreno.gym ? 'doble' : entreno.marcial ? 'marcial' : entreno.gym ? 'gym' : 'descanso'
  return {
    tipoDia,
    mantenimiento: r5(mantenimiento),
    gastoEjercicio: r5(gastoEjercicio),
    kcal: r5(proteina * 4 + grasas * 9 + carbohidratos * 4),
    proteina: Math.round(proteina),
    grasas: Math.round(grasas),
    carbohidratos: Math.round(carbohidratos),
  }
}
