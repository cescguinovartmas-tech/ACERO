import type { Material } from '../../db/types'

export type Grupo = 'pecho' | 'espalda' | 'hombro' | 'biceps' | 'triceps' | 'cuadriceps' | 'femoral' | 'gluteo' | 'gemelo' | 'core'

export type Patron =
  | 'empuje-h' | 'empuje-v' | 'tiron-h' | 'tiron-v' | 'aislamiento-pecho' | 'elevacion-lateral' | 'hombro-post'
  | 'biceps' | 'triceps' | 'rodilla' | 'cadera' | 'unilateral' | 'femoral' | 'gluteo' | 'gemelo' | 'core' | 'core-rot'

export interface Ejercicio {
  id: string
  nombre: string
  grupo: Grupo
  patron: Patron
  /** Dónde se puede hacer */
  material: Material[]
  /** Ejercicio básico multiarticular: sube de 2,5 en 2,5 kg */
  basico?: boolean
  /** Carga fuerte de pierna (se evita tras muay thai intenso) */
  piernaPesada?: boolean
  /** Sin peso externo: la progresión es por repeticiones */
  pesoCorporal?: boolean
}

export const NOMBRE_GRUPO: Record<Grupo, string> = {
  pecho: 'Pecho', espalda: 'Espalda', hombro: 'Hombro', biceps: 'Bíceps', triceps: 'Tríceps',
  cuadriceps: 'Cuádriceps', femoral: 'Femoral', gluteo: 'Glúteo', gemelo: 'Gemelo', core: 'Core',
}

const G: Material[] = ['gimnasio']
const GM: Material[] = ['gimnasio', 'mancuernas']
const T: Material[] = ['gimnasio', 'mancuernas', 'casa']

/** Biblioteca. El orden importa: el generador elige el primero compatible con tu material. */
export const EJERCICIOS: Ejercicio[] = [
  // Pecho
  { id: 'press-banca', nombre: 'Press banca con barra', grupo: 'pecho', patron: 'empuje-h', material: G, basico: true },
  { id: 'press-banca-mancuernas', nombre: 'Press banca con mancuernas', grupo: 'pecho', patron: 'empuje-h', material: GM, basico: true },
  { id: 'flexiones', nombre: 'Flexiones', grupo: 'pecho', patron: 'empuje-h', material: T, pesoCorporal: true },
  { id: 'press-inclinado-mancuernas', nombre: 'Press inclinado con mancuernas', grupo: 'pecho', patron: 'empuje-h', material: GM },
  { id: 'press-inclinado-barra', nombre: 'Press inclinado con barra', grupo: 'pecho', patron: 'empuje-h', material: G, basico: true },
  { id: 'fondos', nombre: 'Fondos en paralelas', grupo: 'pecho', patron: 'empuje-h', material: G, pesoCorporal: true },
  { id: 'aperturas-polea', nombre: 'Cruce de poleas', grupo: 'pecho', patron: 'aislamiento-pecho', material: G },
  { id: 'aperturas-mancuernas', nombre: 'Aperturas con mancuernas', grupo: 'pecho', patron: 'aislamiento-pecho', material: GM },
  { id: 'contractora', nombre: 'Contractora (pec deck)', grupo: 'pecho', patron: 'aislamiento-pecho', material: G },
  // Espalda
  { id: 'dominadas', nombre: 'Dominadas', grupo: 'espalda', patron: 'tiron-v', material: G, pesoCorporal: true, basico: true },
  { id: 'jalon-pecho', nombre: 'Jalón al pecho', grupo: 'espalda', patron: 'tiron-v', material: G },
  { id: 'pullover-mancuerna', nombre: 'Pullover con mancuerna', grupo: 'espalda', patron: 'tiron-v', material: GM },
  { id: 'remo-barra', nombre: 'Remo con barra', grupo: 'espalda', patron: 'tiron-h', material: G, basico: true },
  { id: 'remo-mancuerna', nombre: 'Remo con mancuerna a una mano', grupo: 'espalda', patron: 'tiron-h', material: GM },
  { id: 'remo-polea', nombre: 'Remo en polea baja', grupo: 'espalda', patron: 'tiron-h', material: G },
  { id: 'remo-invertido', nombre: 'Remo invertido', grupo: 'espalda', patron: 'tiron-h', material: T, pesoCorporal: true },
  { id: 'remo-banda', nombre: 'Remo con banda elástica', grupo: 'espalda', patron: 'tiron-v', material: T },
  // Hombro
  { id: 'press-militar', nombre: 'Press militar con barra', grupo: 'hombro', patron: 'empuje-v', material: G, basico: true },
  { id: 'press-hombro-mancuernas', nombre: 'Press de hombro con mancuernas', grupo: 'hombro', patron: 'empuje-v', material: GM, basico: true },
  { id: 'flexiones-pica', nombre: 'Flexiones en pica', grupo: 'hombro', patron: 'empuje-v', material: T, pesoCorporal: true },
  { id: 'elevaciones-laterales', nombre: 'Elevaciones laterales', grupo: 'hombro', patron: 'elevacion-lateral', material: GM },
  { id: 'laterales-polea', nombre: 'Elevación lateral en polea', grupo: 'hombro', patron: 'elevacion-lateral', material: G },
  { id: 'laterales-banda', nombre: 'Elevación lateral con banda', grupo: 'hombro', patron: 'elevacion-lateral', material: T },
  { id: 'face-pull', nombre: 'Face pull', grupo: 'hombro', patron: 'hombro-post', material: G },
  { id: 'pajaro', nombre: 'Pájaro con mancuernas', grupo: 'hombro', patron: 'hombro-post', material: GM },
  { id: 'band-pull-apart', nombre: 'Aperturas con banda (pull apart)', grupo: 'hombro', patron: 'hombro-post', material: T },
  // Brazos
  { id: 'curl-barra', nombre: 'Curl con barra', grupo: 'biceps', patron: 'biceps', material: G },
  { id: 'curl-mancuernas', nombre: 'Curl con mancuernas', grupo: 'biceps', patron: 'biceps', material: GM },
  { id: 'curl-martillo', nombre: 'Curl martillo', grupo: 'biceps', patron: 'biceps', material: GM },
  { id: 'curl-banda', nombre: 'Curl con banda', grupo: 'biceps', patron: 'biceps', material: T },
  { id: 'triceps-polea', nombre: 'Extensión de tríceps en polea', grupo: 'triceps', patron: 'triceps', material: G },
  { id: 'press-frances', nombre: 'Press francés', grupo: 'triceps', patron: 'triceps', material: GM },
  { id: 'extension-tras-nuca', nombre: 'Extensión tras nuca con mancuerna', grupo: 'triceps', patron: 'triceps', material: GM },
  { id: 'fondos-banco', nombre: 'Fondos en banco', grupo: 'triceps', patron: 'triceps', material: T, pesoCorporal: true },
  // Pierna
  { id: 'sentadilla', nombre: 'Sentadilla con barra', grupo: 'cuadriceps', patron: 'rodilla', material: G, basico: true, piernaPesada: true },
  { id: 'sentadilla-goblet', nombre: 'Sentadilla goblet', grupo: 'cuadriceps', patron: 'rodilla', material: GM },
  { id: 'prensa', nombre: 'Prensa de piernas', grupo: 'cuadriceps', patron: 'rodilla', material: G, piernaPesada: true },
  { id: 'sentadilla-libre', nombre: 'Sentadilla sin peso', grupo: 'cuadriceps', patron: 'rodilla', material: T, pesoCorporal: true },
  { id: 'extension-cuadriceps', nombre: 'Extensión de cuádriceps', grupo: 'cuadriceps', patron: 'rodilla', material: G },
  { id: 'zancadas', nombre: 'Zancadas con mancuernas', grupo: 'cuadriceps', patron: 'unilateral', material: GM },
  { id: 'bulgara', nombre: 'Sentadilla búlgara', grupo: 'cuadriceps', patron: 'unilateral', material: T },
  { id: 'peso-muerto', nombre: 'Peso muerto', grupo: 'femoral', patron: 'cadera', material: G, basico: true, piernaPesada: true },
  { id: 'peso-muerto-rumano', nombre: 'Peso muerto rumano', grupo: 'femoral', patron: 'cadera', material: G, basico: true, piernaPesada: true },
  { id: 'rumano-mancuernas', nombre: 'Peso muerto rumano con mancuernas', grupo: 'femoral', patron: 'cadera', material: GM },
  { id: 'buenos-dias-banda', nombre: 'Peso muerto a una pierna', grupo: 'femoral', patron: 'cadera', material: T, pesoCorporal: true },
  { id: 'curl-femoral', nombre: 'Curl femoral en máquina', grupo: 'femoral', patron: 'femoral', material: G },
  { id: 'curl-femoral-suelo', nombre: 'Curl femoral nórdico asistido', grupo: 'femoral', patron: 'femoral', material: T, pesoCorporal: true },
  { id: 'hip-thrust', nombre: 'Hip thrust con barra', grupo: 'gluteo', patron: 'gluteo', material: G, basico: true },
  { id: 'hip-thrust-mancuerna', nombre: 'Hip thrust con mancuerna', grupo: 'gluteo', patron: 'gluteo', material: GM },
  { id: 'puente-gluteo', nombre: 'Puente de glúteo', grupo: 'gluteo', patron: 'gluteo', material: T, pesoCorporal: true },
  { id: 'gemelo-maquina', nombre: 'Elevación de gemelos en máquina', grupo: 'gemelo', patron: 'gemelo', material: G },
  { id: 'gemelo-pie', nombre: 'Elevación de gemelos de pie', grupo: 'gemelo', patron: 'gemelo', material: T },
  // Core
  { id: 'plancha', nombre: 'Plancha', grupo: 'core', patron: 'core', material: T, pesoCorporal: true },
  { id: 'rueda', nombre: 'Rueda abdominal', grupo: 'core', patron: 'core', material: GM, pesoCorporal: true },
  { id: 'elevacion-piernas', nombre: 'Elevación de piernas colgado', grupo: 'core', patron: 'core', material: G, pesoCorporal: true },
  { id: 'dead-bug', nombre: 'Dead bug', grupo: 'core', patron: 'core', material: T, pesoCorporal: true },
  { id: 'pallof', nombre: 'Press Pallof', grupo: 'core', patron: 'core-rot', material: G },
  { id: 'lenador', nombre: 'Leñador en polea', grupo: 'core', patron: 'core-rot', material: G },
  { id: 'giro-ruso', nombre: 'Giro ruso', grupo: 'core', patron: 'core-rot', material: T, pesoCorporal: true },
  { id: 'plancha-lateral', nombre: 'Plancha lateral', grupo: 'core', patron: 'core-rot', material: T, pesoCorporal: true },
]

const POR_ID = new Map(EJERCICIOS.map((e) => [e.id, e]))
export function ejercicio(id: string): Ejercicio {
  return POR_ID.get(id) ?? { id, nombre: id, grupo: 'core', patron: 'core', material: T }
}
export function buscarPorPatron(patron: Patron, material: Material, excluir: string[] = []): Ejercicio | undefined {
  return EJERCICIOS.find((e) => e.patron === patron && e.material.includes(material) && !excluir.includes(e.id))
}
