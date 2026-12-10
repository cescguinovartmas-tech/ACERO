import type { HorarioMarcial, Perfil } from '../../db/types'
import { buscarPorPatron, type Patron } from './ejercicios'
import type { DiaRutina, EjercicioRutina, Rutina } from './tipos'

/**
 * Genera la rutina semanal según objetivo, nivel, días, duración, material
 * y los días de artes marciales (menos volumen de pierna, más tren superior y core).
 */

type TipoDia = 'torso' | 'pierna' | 'full' | 'empuje' | 'tiron'

const PLANTILLAS: Record<TipoDia, { nombre: string; enfoque: string; patrones: Patron[] }> = {
  torso: { nombre: 'Torso', enfoque: 'Pecho, espalda, hombro y brazos', patrones: ['empuje-h', 'tiron-v', 'empuje-v', 'tiron-h', 'elevacion-lateral', 'biceps', 'triceps', 'hombro-post', 'core-rot'] },
  pierna: { nombre: 'Pierna y core', enfoque: 'Pierna con volumen controlado + core', patrones: ['rodilla', 'cadera', 'unilateral', 'femoral', 'core', 'gemelo', 'core-rot', 'gluteo'] },
  full: { nombre: 'Cuerpo completo', enfoque: 'Básicos de todo el cuerpo', patrones: ['rodilla', 'empuje-h', 'tiron-v', 'cadera', 'empuje-v', 'tiron-h', 'core', 'elevacion-lateral', 'biceps'] },
  empuje: { nombre: 'Empuje', enfoque: 'Pecho, hombro y tríceps', patrones: ['empuje-h', 'empuje-v', 'empuje-h', 'elevacion-lateral', 'aislamiento-pecho', 'triceps', 'core'] },
  tiron: { nombre: 'Tirón', enfoque: 'Espalda, hombro posterior y bíceps', patrones: ['tiron-v', 'tiron-h', 'tiron-h', 'hombro-post', 'biceps', 'biceps', 'core-rot'] },
}

/** Patrones de pierna pesada que se quitan en días pegados a artes marciales */
const PATRONES_PIERNA: Patron[] = ['rodilla', 'cadera', 'unilateral', 'femoral', 'gluteo', 'gemelo']

export function firmaPerfil(p: Perfil, h: HorarioMarcial) {
  return JSON.stringify([p.objetivo, p.nivel, [...p.diasGym].sort(), p.duracionSesionMin, p.material, h])
}

function maxEjercicios(min: number) {
  return min <= 45 ? 5 : min <= 60 ? 6 : min <= 75 ? 7 : 8
}

function esquemaReps(p: Perfil, patron: Patron, posicion: number): Omit<EjercicioRutina, 'ejercicioId'> {
  const principal = posicion < 2 && !patron.startsWith('core')
  const accesorio = ['elevacion-lateral', 'biceps', 'triceps', 'hombro-post', 'aislamiento-pecho', 'gemelo', 'femoral'].includes(patron)
  const core = patron.startsWith('core')
  let series = p.nivel === 'principiante' ? 3 : p.nivel === 'avanzado' && principal ? 4 : 3
  let [repsMin, repsMax] = principal ? [6, 10] : accesorio ? [10, 15] : [8, 12]
  if (p.objetivo === 'rendimiento' && principal) [repsMin, repsMax] = [4, 6]
  if (p.objetivo === 'ganar' && principal && p.nivel !== 'principiante') series = 4
  if (core) [repsMin, repsMax] = [10, 15]
  if (p.objetivo === 'perder' && !principal) series = Math.min(series, 3)
  const descansoSeg = principal ? (p.objetivo === 'rendimiento' ? 180 : 150) : core || accesorio ? 60 : 90
  const rir = principal ? 2 : 1
  return { series, repsMin, repsMax, descansoSeg, rir }
}

function tiposPorDias(n: number): TipoDia[] {
  switch (n) {
    case 1: return ['full']
    case 2: return ['full', 'full']
    case 3: return ['torso', 'pierna', 'full']
    case 4: return ['torso', 'pierna', 'torso', 'full']
    case 5: return ['empuje', 'tiron', 'pierna', 'torso', 'full']
    default: return ['empuje', 'tiron', 'pierna', 'empuje', 'tiron', 'pierna', 'torso'].slice(0, n) as TipoDia[]
  }
}

/** Carga de pierna que trae cada día por las artes marciales: mismo día o día anterior */
function cargaMarcial(dia: number, h: HorarioMarcial) {
  const hoy = h[dia]
  const ayer = h[(dia + 6) % 7]
  const peso = (d: typeof hoy) => (d === 'muaythai' ? 2 : d ? 1 : 0)
  return peso(hoy) * 1.5 + peso(ayer)
}

export function generarRutina(p: Perfil, h: HorarioMarcial): Rutina {
  const dias = [...p.diasGym].sort()
  const tipos = tiposPorDias(dias.length)
  // Asignar los días de pierna a los días con menos carga marcial
  const conPierna = tipos.map((t, i) => ({ t, i })).filter((x) => x.t === 'pierna')
  if (conPierna.length) {
    const porCarga = [...dias].sort((a, b) => cargaMarcial(a, h) - cargaMarcial(b, h))
    const elegidos = porCarga.slice(0, conPierna.length).sort()
    const resto = dias.filter((d) => !elegidos.includes(d))
    const asignacion: { dia: number; t: TipoDia }[] = []
    const noPierna = tipos.filter((t) => t !== 'pierna')
    elegidos.forEach((d) => asignacion.push({ dia: d, t: 'pierna' }))
    resto.forEach((d, i) => asignacion.push({ dia: d, t: noPierna[i] }))
    asignacion.sort((a, b) => a.dia - b.dia)
    // Evitar pierna en dos días seguidos si es posible: ya ordenado por carga
    return construir(p, h, asignacion)
  }
  return construir(p, h, dias.map((d, i) => ({ dia: d, t: tipos[i] })))
}

function construir(p: Perfil, h: HorarioMarcial, asignacion: { dia: number; t: TipoDia }[]): Rutina {
  const max = maxEjercicios(p.duracionSesionMin)
  const contador: Partial<Record<TipoDia, number>> = {}
  const diasRutina: DiaRutina[] = asignacion.map(({ dia, t }) => {
    const plantilla = PLANTILLAS[t]
    contador[t] = (contador[t] ?? 0) + 1
    const repetida = asignacion.filter((a) => a.t === t).length > 1
    const letra = repetida ? ` ${String.fromCharCode(64 + contador[t]!)}` : ''
    const carga = cargaMarcial(dia, h)
    let patrones = [...plantilla.patrones]
    // Días pegados a muay thai/boxeo: fuera la pierna pesada en full body, más core
    if (carga >= 2 && t !== 'pierna') patrones = patrones.filter((x) => !PATRONES_PIERNA.includes(x) || x === 'gluteo')
    if (carga >= 2 && t === 'pierna') patrones = patrones.filter((x) => x !== 'unilateral')
    if (carga >= 1 && !patrones.includes('core')) patrones.push('core')
    // En la variante B se cambian algunos básicos por variantes
    const usados: string[] = []
    const ejercicios: EjercicioRutina[] = []
    for (const patron of patrones) {
      if (ejercicios.length >= max) break
      const excluir = contador[t]! > 1 ? [...usados, ...primeraVariante(patron, p)] : usados
      const e = buscarPorPatron(patron, p.material, excluir) ?? buscarPorPatron(patron, p.material, usados)
      if (!e) continue
      usados.push(e.id)
      const esquema = esquemaReps(p, patron, ejercicios.length)
      // Pierna con menos volumen por las artes marciales
      if (PATRONES_PIERNA.includes(patron) && Object.values(h).some(Boolean)) esquema.series = Math.max(2, esquema.series - 1)
      ejercicios.push({ ejercicioId: e.id, ...esquema })
    }
    return { id: `d${dia}`, diaSemana: dia, nombre: plantilla.nombre + letra, enfoque: plantilla.enfoque, ejercicios }
  })
  return { dias: diasRutina, firma: firmaPerfil(p, h), editada: false, creada: new Date().toISOString() }
}

function primeraVariante(patron: Patron, p: Perfil): string[] {
  const e = buscarPorPatron(patron, p.material)
  // Solo se varía en patrones con alternativa; los básicos principales se mantienen
  return e && !e.basico ? [e.id] : []
}
