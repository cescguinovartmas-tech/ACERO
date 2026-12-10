import type { Fecha } from '../../lib/fechas'

export interface EjercicioRutina {
  ejercicioId: string
  series: number
  repsMin: number
  repsMax: number
  descansoSeg: number
  rir: number
}

export interface DiaRutina {
  id: string
  /** 0 = lunes … 6 = domingo */
  diaSemana: number
  nombre: string
  enfoque: string
  ejercicios: EjercicioRutina[]
}

export interface Rutina {
  dias: DiaRutina[]
  /** Firma del perfil con la que se generó; si cambia, se regenera */
  firma: string
  editada: boolean
  creada: string
}

export interface SerieRegistro {
  kg: number | null
  reps: number | null
  hecha: boolean
}

export interface EjercicioRegistro {
  ejercicioId: string
  objetivo?: Omit<EjercicioRutina, 'ejercicioId'>
  notas?: string
  series: SerieRegistro[]
}

export interface Entreno {
  id?: number
  fecha: Fecha
  inicio: number
  fin?: number
  diaRutinaId?: string
  nombre: string
  ejercicios: EjercicioRegistro[]
  /** Calculado al terminar */
  volumen?: number
  records?: string[]
}
