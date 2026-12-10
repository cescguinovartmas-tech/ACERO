import type { Disciplina, HorarioMarcial } from '../../db/types'

export const HORARIO_DEFECTO: HorarioMarcial = ['boxeo', 'muaythai', 'boxeo', 'muaythai', null, null, null]

export const NOMBRE_DISCIPLINA: Record<Disciplina, string> = {
  boxeo: 'Boxeo',
  muaythai: 'Muay thai',
  otro: 'Otro',
}
