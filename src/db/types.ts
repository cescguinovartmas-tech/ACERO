import type { Fecha } from '../lib/fechas'

export type Sexo = 'hombre' | 'mujer'
export type Objetivo = 'ganar' | 'perder' | 'recomposicion' | 'mantener' | 'rendimiento'
export type Nivel = 'principiante' | 'intermedio' | 'avanzado'
export type Material = 'gimnasio' | 'mancuernas' | 'casa'
export type Disciplina = 'boxeo' | 'muaythai' | 'otro'

export interface Perfil {
  sexo: Sexo
  edad: number
  alturaCm: number
  pesoKg: number
  pesoObjetivoKg?: number
  objetivo: Objetivo
  nivel: Nivel
  /** 0 = lunes … 6 = domingo */
  diasGym: number[]
  duracionSesionMin: number
  material: Material
  noMeGusta: string[]
  alergias: string[]
  tiempoCocinaMin: number
  /** Nivel de actividad fuera del deporte (trabajo, pasos) */
  actividadDiaria: 'sedentaria' | 'ligera' | 'activa'
  creado: string
}

export interface RegistroPeso {
  id?: number
  fecha: Fecha
  kg: number
}

/** Horario semanal de artes marciales: índice 0 = lunes */
export type HorarioMarcial = (Disciplina | null)[]

export interface SesionMarcial {
  id?: number
  fecha: Fecha
  disciplina: Disciplina
  asistio: boolean
  duracionMin?: number
  intensidad?: number
  sparring?: boolean
  notas?: string
}

export interface Ajuste {
  clave: string
  valor: unknown
}
