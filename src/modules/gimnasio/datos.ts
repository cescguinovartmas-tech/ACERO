import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { db, guardarAjuste, leerAjuste } from '../../db/db'
import type { HorarioMarcial, Perfil } from '../../db/types'
import { epley, redondear } from '../../lib/formulas'
import { diaSemana, hoy, sumarDias } from '../../lib/fechas'
import { ejercicio } from './ejercicios'
import { firmaPerfil, generarRutina } from './generador'
import type { DiaRutina, EjercicioRegistro, EjercicioRutina, Entreno, Rutina } from './tipos'

const tabla = () => db.entrenos as unknown as import('dexie').EntityTable<Entreno, 'id'>

// ---------- Rutina ----------
export async function guardarRutina(r: Rutina) {
  await guardarAjuste('rutina', r)
}

/** Rutina actual; se genera (o regenera si cambió el perfil y no la has editado a mano) */
export function useRutina(perfil: Perfil | null | undefined, horario: HorarioMarcial) {
  const rutina = useLiveQuery(async () => (await leerAjuste<Rutina>('rutina')) ?? null)
  const firma = perfil ? firmaPerfil(perfil, horario) : ''
  useEffect(() => {
    if (!perfil || rutina === undefined) return
    if (rutina === null || (rutina.firma !== firma && !rutina.editada)) void guardarRutina(generarRutina(perfil, horario))
  }, [perfil, horario, rutina, firma])
  return { rutina: rutina ?? undefined, desactualizada: !!rutina && rutina.firma !== firma }
}

export function diaDeRutina(r: Rutina | undefined, fecha = hoy()): DiaRutina | undefined {
  return r?.dias.find((d) => d.diaSemana === diaSemana(fecha))
}
export function proximoDia(r: Rutina | undefined, fecha = hoy()): { dia: DiaRutina; enDias: number } | undefined {
  if (!r?.dias.length) return
  for (let i = 0; i < 7; i++) {
    const d = r.dias.find((x) => x.diaSemana === diaSemana(sumarDias(fecha, i)))
    if (d) return { dia: d, enDias: i }
  }
}

// ---------- Historial ----------
export function useEntrenos() {
  return useLiveQuery(() => tabla().orderBy('fecha').reverse().toArray(), [], [] as Entreno[])
}

/** Última vez que se hizo un ejercicio (antes de la fecha dada) */
export async function ultimoRegistro(ejercicioId: string, antesDe?: number): Promise<EjercicioRegistro | undefined> {
  const todos = await tabla().orderBy('inicio').reverse().toArray()
  for (const e of todos) {
    if (antesDe && e.inicio >= antesDe) continue
    const r = e.ejercicios.find((x) => x.ejercicioId === ejercicioId && x.series.some((s) => s.hecha))
    if (r) return r
  }
}

export interface Sugerencia {
  kg: number | null
  reps: number | null
  texto?: string
  sube?: boolean
}

/** Sobrecarga progresiva: si completaste todo en el tope de reps, sube peso (o reps) */
export function sugerir(objetivo: Omit<EjercicioRutina, 'ejercicioId'> | undefined, previo: EjercicioRegistro | undefined, ejercicioId: string): Sugerencia {
  const hechas = previo?.series.filter((s) => s.hecha && s.reps) ?? []
  if (!hechas.length) return { kg: null, reps: objetivo?.repsMin ?? null }
  const e = ejercicio(ejercicioId)
  const kgMax = Math.max(...hechas.map((s) => s.kg ?? 0))
  const repsTop = Math.min(...hechas.filter((s) => (s.kg ?? 0) === kgMax).map((s) => s.reps ?? 0))
  if (!objetivo) return { kg: kgMax || null, reps: repsTop }
  const completo = hechas.length >= objetivo.series && hechas.every((s) => (s.reps ?? 0) >= objetivo.repsMax)
  if (completo) {
    if (e.pesoCorporal && !kgMax) return { kg: null, reps: repsTop + 1, texto: `+1 rep (${repsTop + 1})`, sube: true }
    const inc = e.basico ? 2.5 : kgMax < 20 ? 1 : 2
    return { kg: redondear(kgMax + inc, 0.5), reps: objetivo.repsMin, texto: `Sube a ${redondear(kgMax + inc, 0.5)} kg`, sube: true }
  }
  return { kg: kgMax || null, reps: Math.min(objetivo.repsMax, repsTop + 1), texto: repsTop < objetivo.repsMax ? `Intenta ${Math.min(objetivo.repsMax, repsTop + 1)} reps` : undefined }
}

// ---------- Entreno en curso ----------
export function useEntrenoEnCurso() {
  return useLiveQuery(async () => (await leerAjuste<Entreno | null>('entrenoEnCurso')) ?? null)
}
export async function guardarEnCurso(e: Entreno | null) {
  await guardarAjuste('entrenoEnCurso', e)
}

export async function empezarEntreno(dia: DiaRutina | undefined, extra?: { quitarPiernaPesada?: boolean }): Promise<Entreno> {
  const ahora = Date.now()
  let ejercicios = dia?.ejercicios ?? []
  if (extra?.quitarPiernaPesada) {
    ejercicios = ejercicios.map((x) => (ejercicio(x.ejercicioId).piernaPesada ? { ...x, series: Math.max(2, x.series - 1), rir: x.rir + 1 } : x))
  }
  const registros: EjercicioRegistro[] = []
  for (const er of ejercicios) {
    const { ejercicioId, ...objetivo } = er
    const previo = await ultimoRegistro(ejercicioId)
    const s = sugerir(objetivo, previo, ejercicioId)
    registros.push({ ejercicioId, objetivo, series: Array.from({ length: objetivo.series }, () => ({ kg: s.kg, reps: s.reps, hecha: false })) })
  }
  const e: Entreno = { fecha: hoy(), inicio: ahora, diaRutinaId: dia?.id, nombre: dia?.nombre ?? 'Entreno libre', ejercicios: registros }
  await guardarEnCurso(e)
  return e
}

export function volumen(e: Pick<Entreno, 'ejercicios'>) {
  return e.ejercicios.reduce((t, x) => t + x.series.filter((s) => s.hecha).reduce((a, s) => a + (s.kg ?? 0) * (s.reps ?? 0), 0), 0)
}

/** Mejores marcas de un ejercicio en una lista de entrenos */
export function mejores(entrenos: Entreno[], ejercicioId: string) {
  let peso = 0, rm = 0, reps = 0, vol = 0
  for (const e of entrenos)
    for (const x of e.ejercicios)
      if (x.ejercicioId === ejercicioId) {
        let v = 0
        for (const s of x.series)
          if (s.hecha) {
            peso = Math.max(peso, s.kg ?? 0)
            rm = Math.max(rm, epley(s.kg ?? 0, s.reps ?? 0))
            reps = Math.max(reps, s.reps ?? 0)
            v += (s.kg ?? 0) * (s.reps ?? 0)
          }
        vol = Math.max(vol, v)
      }
  return { peso, rm, reps, vol }
}

/** Termina el entreno: calcula volumen y récords y lo guarda en el historial */
export async function terminarEntreno(e: Entreno): Promise<Entreno> {
  const anteriores = await tabla().toArray()
  const records: string[] = []
  for (const x of e.ejercicios) {
    if (!x.series.some((s) => s.hecha)) continue
    const antes = mejores(anteriores, x.ejercicioId)
    const ahora = mejores([e], x.ejercicioId)
    const yaHecho = anteriores.some((a) => a.ejercicios.some((y) => y.ejercicioId === x.ejercicioId && y.series.some((s) => s.hecha)))
    if (!yaHecho) continue
    const n = ejercicio(x.ejercicioId).nombre
    if (ahora.peso > antes.peso) records.push(`${n}: ${ahora.peso} kg`)
    else if (ahora.rm > antes.rm + 0.1) records.push(`${n}: 1RM est. ${Math.round(ahora.rm)} kg`)
    else if (!ahora.peso && ahora.reps > antes.reps) records.push(`${n}: ${ahora.reps} reps`)
  }
  const final: Entreno = {
    ...e,
    fin: Date.now(),
    ejercicios: e.ejercicios.filter((x) => x.series.some((s) => s.hecha)),
    volumen: Math.round(volumen(e)),
    records,
  }
  final.id = await tabla().add(final)
  await guardarEnCurso(null)
  return final
}

export async function borrarEntreno(id: number) {
  await tabla().delete(id)
}
