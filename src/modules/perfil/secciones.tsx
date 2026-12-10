import type { Material, Nivel, Objetivo, Perfil, Sexo } from '../../db/types'
import { Campo, Opciones, claseInput } from '../../ui'
import { ListaChips } from '../../ui/ListaChips'
import { DIAS_CORTO } from '../../lib/fechas'
import { useHorario } from './datos'
import { NOMBRE_DISCIPLINA } from '../artes-marciales/horario'

export type Borrador = Partial<Perfil>
type Props = { p: Borrador; set: (c: Borrador) => void }

function Numero({ valor, onCambio, sufijo, min, max, paso = 1 }: { valor?: number; onCambio: (n?: number) => void; sufijo: string; min: number; max: number; paso?: number }) {
  return (
    <div className="relative">
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={paso}
        className={`${claseInput} pr-12 num`}
        value={valor ?? ''}
        onChange={(e) => onCambio(e.target.value === '' ? undefined : Number(e.target.value.replace(',', '.')))}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-suave">{sufijo}</span>
    </div>
  )
}

export function SeccionDatos({ p, set }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Campo etiqueta="Sexo">
        <Opciones<Sexo> valor={p.sexo} onCambio={(sexo) => set({ sexo })} opciones={[{ valor: 'hombre', etiqueta: 'Hombre' }, { valor: 'mujer', etiqueta: 'Mujer' }]} />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Edad"><Numero valor={p.edad} onCambio={(edad) => set({ edad })} sufijo="años" min={14} max={90} /></Campo>
        <Campo etiqueta="Altura"><Numero valor={p.alturaCm} onCambio={(alturaCm) => set({ alturaCm })} sufijo="cm" min={130} max={220} /></Campo>
        <Campo etiqueta="Peso actual"><Numero valor={p.pesoKg} onCambio={(pesoKg) => set({ pesoKg })} sufijo="kg" min={35} max={200} paso={0.1} /></Campo>
        <Campo etiqueta="Peso objetivo (opcional)"><Numero valor={p.pesoObjetivoKg} onCambio={(pesoObjetivoKg) => set({ pesoObjetivoKg })} sufijo="kg" min={35} max={200} paso={0.1} /></Campo>
      </div>
      <Campo etiqueta="Actividad fuera del deporte">
        <Opciones
          columnas={3}
          valor={p.actividadDiaria}
          onCambio={(actividadDiaria) => set({ actividadDiaria })}
          opciones={[
            { valor: 'sedentaria', etiqueta: 'Baja', detalle: 'Oficina' },
            { valor: 'ligera', etiqueta: 'Media', detalle: 'Camino algo' },
            { valor: 'activa', etiqueta: 'Alta', detalle: 'De pie' },
          ]}
        />
      </Campo>
    </div>
  )
}

export const OPCIONES_OBJETIVO: { valor: Objetivo; etiqueta: string; detalle: string }[] = [
  { valor: 'ganar', etiqueta: 'Ganar músculo', detalle: 'Superávit ligero, más volumen' },
  { valor: 'perder', etiqueta: 'Perder grasa', detalle: 'Déficit moderado, proteína alta' },
  { valor: 'recomposicion', etiqueta: 'Recomposición', detalle: 'Perder grasa manteniendo músculo' },
  { valor: 'mantener', etiqueta: 'Mantener', detalle: 'Calorías de mantenimiento' },
  { valor: 'rendimiento', etiqueta: 'Rendimiento en combate', detalle: 'Energía para entrenar y competir' },
]

export function SeccionObjetivo({ p, set }: Props) {
  return <Opciones<Objetivo> columnas={1} valor={p.objetivo} onCambio={(objetivo) => set({ objetivo })} opciones={OPCIONES_OBJETIVO} />
}

export function SeccionGimnasio({ p, set }: Props) {
  const horario = useHorario()
  const dias = p.diasGym ?? []
  return (
    <div className="flex flex-col gap-4">
      <Campo etiqueta="Experiencia en el gimnasio">
        <Opciones<Nivel>
          columnas={3}
          valor={p.nivel}
          onCambio={(nivel) => set({ nivel })}
          opciones={[
            { valor: 'principiante', etiqueta: 'Principiante' },
            { valor: 'intermedio', etiqueta: 'Intermedio' },
            { valor: 'avanzado', etiqueta: 'Avanzado' },
          ]}
        />
      </Campo>
      <Campo etiqueta="¿Qué días puedes ir al gimnasio?">
        <div className="grid grid-cols-7 gap-1.5">
          {DIAS_CORTO.map((d, i) => {
            const activo = dias.includes(i)
            const marcial = horario[i]
            return (
              <button
                key={d}
                type="button"
                onClick={() => set({ diasGym: activo ? dias.filter((x) => x !== i) : [...dias, i].sort() })}
                className={`flex min-h-16 flex-col items-center justify-center rounded-xl border ${activo ? 'border-acento bg-acento/15 text-texto' : 'border-borde bg-placa-2 text-suave'}`}
              >
                <span className="font-display text-xl font-bold">{d}</span>
                {marcial && <span className="text-[10px] leading-tight">{NOMBRE_DISCIPLINA[marcial].slice(0, 5)}</span>}
              </button>
            )
          })}
        </div>
      </Campo>
      <Campo etiqueta="Duración de cada sesión">
        <Opciones<number>
          columnas={4}
          valor={p.duracionSesionMin}
          onCambio={(duracionSesionMin) => set({ duracionSesionMin })}
          opciones={[45, 60, 75, 90].map((m) => ({ valor: m, etiqueta: `${m} min` }))}
        />
      </Campo>
      <Campo etiqueta="Material disponible">
        <Opciones<Material>
          columnas={1}
          valor={p.material}
          onCambio={(material) => set({ material })}
          opciones={[
            { valor: 'gimnasio', etiqueta: 'Gimnasio completo', detalle: 'Barras, máquinas, poleas' },
            { valor: 'mancuernas', etiqueta: 'Mancuernas y banco' },
            { valor: 'casa', etiqueta: 'En casa', detalle: 'Peso corporal y bandas' },
          ]}
        />
      </Campo>
    </div>
  )
}

export const SUGERENCIAS_NO_GUSTA = ['Pescado', 'Atún', 'Salmón', 'Huevo', 'Brócoli', 'Champiñones', 'Cebolla', 'Legumbres', 'Aguacate', 'Tofu', 'Requesón', 'Pimiento', 'Espinacas', 'Yogur']
export const SUGERENCIAS_ALERGIA = ['Gluten', 'Lactosa', 'Frutos secos', 'Cacahuete', 'Huevo', 'Marisco', 'Pescado', 'Soja']

export function SeccionComida({ p, set }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <Campo etiqueta="Alimentos que NO te gustan">
        <ListaChips valores={p.noMeGusta ?? []} onCambio={(noMeGusta) => set({ noMeGusta })} sugerencias={SUGERENCIAS_NO_GUSTA} placeholder="Escribe un alimento" />
      </Campo>
      <Campo etiqueta="Alergias o intolerancias">
        <ListaChips valores={p.alergias ?? []} onCambio={(alergias) => set({ alergias })} sugerencias={SUGERENCIAS_ALERGIA} placeholder="Escribe una alergia" />
      </Campo>
      <Campo etiqueta="Tiempo máximo para cocinar cada comida">
        <Opciones<number>
          columnas={4}
          valor={p.tiempoCocinaMin}
          onCambio={(tiempoCocinaMin) => set({ tiempoCocinaMin })}
          opciones={[10, 15, 20, 30].map((m) => ({ valor: m, etiqueta: `${m} min` }))}
        />
      </Campo>
    </div>
  )
}

/** Devuelve el primer error del borrador o null si está completo */
export function validar(p: Borrador, paso?: number): string | null {
  const chk = (n: number) => paso === undefined || paso === n
  if (chk(0)) {
    if (!p.sexo) return 'Elige tu sexo'
    if (!p.edad || p.edad < 14 || p.edad > 90) return 'Indica una edad válida'
    if (!p.alturaCm || p.alturaCm < 130 || p.alturaCm > 220) return 'Indica tu altura en cm'
    if (!p.pesoKg || p.pesoKg < 35 || p.pesoKg > 200) return 'Indica tu peso en kg'
    if (!p.actividadDiaria) return 'Elige tu actividad diaria'
  }
  if (chk(1) && !p.objetivo) return 'Elige un objetivo'
  if (chk(2)) {
    if (!p.nivel) return 'Elige tu experiencia'
    if (!p.diasGym?.length) return 'Marca al menos un día de gimnasio'
    if (!p.duracionSesionMin) return 'Elige la duración de la sesión'
    if (!p.material) return 'Elige el material'
  }
  if (chk(3) && !p.tiempoCocinaMin) return 'Elige el tiempo de cocina'
  return null
}
