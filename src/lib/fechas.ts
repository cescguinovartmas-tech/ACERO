/** Utilidades de fecha. Todas las fechas se guardan como 'AAAA-MM-DD' en hora local. */
export type Fecha = string

const pad = (n: number) => String(n).padStart(2, '0')

export function aFecha(d: Date): Fecha {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export function hoy(): Fecha {
  return aFecha(new Date())
}
export function deFecha(f: Fecha): Date {
  const [y, m, d] = f.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function sumarDias(f: Fecha, n: number): Fecha {
  const d = deFecha(f)
  d.setDate(d.getDate() + n)
  return aFecha(d)
}
/** 0 = lunes … 6 = domingo */
export function diaSemana(f: Fecha): number {
  return (deFecha(f).getDay() + 6) % 7
}
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const DIAS_CORTO = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function fechaLarga(f: Fecha): string {
  const d = deFecha(f)
  return `${DIAS[diaSemana(f)]} ${d.getDate()} de ${MESES[d.getMonth()]}`
}
export function fechaCorta(f: Fecha): string {
  const d = deFecha(f)
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`
}
export function nombreMes(mes: number) {
  return MESES[mes]
}
/** Lunes de la semana de f */
export function inicioSemana(f: Fecha): Fecha {
  return sumarDias(f, -diaSemana(f))
}
