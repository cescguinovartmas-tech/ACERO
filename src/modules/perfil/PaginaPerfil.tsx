import { useState, type ComponentType } from 'react'
import type { Perfil } from '../../db/types'
import { Boton, Interruptor, Modal, Pagina, Tarjeta, claseInput } from '../../ui'
import { cambiarPreferencias, sonidoGolpe, usePreferencias } from '../../lib/feedback'
import { CopiaSeguridad } from './CopiaSeguridad'
import { guardarPerfil, registrarPeso, usePerfil, usePesoActual, usePesos } from './datos'
import { SeccionComida, SeccionDatos, SeccionGimnasio, SeccionObjetivo, validar, type Borrador } from './secciones'
import { calcularObjetivoDia, TEXTO_OBJETIVO } from '../nutricion/calculos'
import { GraficaPeso } from './GraficaPeso'
import { DIAS_CORTO, fechaCorta, hoy } from '../../lib/fechas'

type Seccion = { titulo: string; C: ComponentType<{ p: Borrador; set: (c: Borrador) => void }> }
const SECCIONES: Record<string, Seccion> = {
  datos: { titulo: 'Tus datos', C: SeccionDatos },
  objetivo: { titulo: 'Objetivo', C: SeccionObjetivo },
  gimnasio: { titulo: 'Gimnasio', C: SeccionGimnasio },
  comida: { titulo: 'Comida', C: SeccionComida },
}

function Editor({ perfil, clave, onCerrar }: { perfil: Perfil; clave: string; onCerrar: () => void }) {
  const [p, setP] = useState<Borrador>(perfil)
  const [error, setError] = useState<string | null>(null)
  const { titulo, C } = SECCIONES[clave]
  return (
    <Modal abierto titulo={titulo} onCerrar={onCerrar}>
      <C p={p} set={(c) => { setP({ ...p, ...c }); setError(null) }} />
      {error && <p className="mt-3 text-sm text-peligro">{error}</p>}
      <Boton
        grande
        className="mt-5 w-full"
        onClick={async () => {
          const e = validar(p)
          if (e) return setError(e)
          await guardarPerfil(p as Perfil)
          if (p.pesoKg !== perfil.pesoKg && p.pesoKg) await registrarPeso(p.pesoKg)
          onCerrar()
        }}
      >
        Guardar
      </Boton>
    </Modal>
  )
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-borde py-2 last:border-0">
      <span className="text-suave">{etiqueta}</span>
      <span className="text-right">{valor}</span>
    </div>
  )
}

function Macros({ perfil, peso }: { perfil: Perfil; peso: number }) {
  const casos = [
    { nombre: 'Descanso', o: calcularObjetivoDia(perfil, peso) },
    { nombre: 'Artes marciales', o: calcularObjetivoDia(perfil, peso, { marcial: { disciplina: 'boxeo' } }) },
    { nombre: 'Gimnasio', o: calcularObjetivoDia(perfil, peso, { gym: {} }) },
    { nombre: 'Doble', o: calcularObjetivoDia(perfil, peso, { marcial: { disciplina: 'muaythai' }, gym: {} }) },
  ]
  return (
    <Tarjeta titulo="Calorías y macros">
      <p className="mb-3 text-sm text-suave">
        Mantenimiento: <b className="num text-texto">{casos[0].o.mantenimiento} kcal</b>. Objetivo: <b className="text-texto">{TEXTO_OBJETIVO[perfil.objetivo]}</b>. Cambian cada día según lo que entrenes.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm num">
          <thead>
            <tr className="text-suave">
              <th className="py-1 text-left font-normal">Día</th>
              <th className="text-right font-normal">kcal</th>
              <th className="text-right font-normal">Prot</th>
              <th className="text-right font-normal">Carb</th>
              <th className="text-right font-normal">Grasa</th>
            </tr>
          </thead>
          <tbody>
            {casos.map(({ nombre, o }) => (
              <tr key={nombre} className="border-t border-borde">
                <td className="py-2">{nombre}</td>
                <td className="text-right font-semibold text-acento">{o.kcal}</td>
                <td className="text-right">{o.proteina} g</td>
                <td className="text-right">{o.carbohidratos} g</td>
                <td className="text-right">{o.grasas} g</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Tarjeta>
  )
}

function Peso({ perfil }: { perfil: Perfil }) {
  const pesos = usePesos()
  const [kg, setKg] = useState('')
  const ultimo = pesos[pesos.length - 1]
  const primero = pesos[0]
  const cambio = ultimo && primero ? ultimo.kg - primero.kg : 0
  return (
    <Tarjeta titulo="Peso corporal" accion={ultimo && <span className="num text-suave">{ultimo.kg} kg · {fechaCorta(ultimo.fecha)}</span>}>
      <GraficaPeso datos={pesos.slice(-60)} objetivo={perfil.pesoObjetivoKg} />
      {pesos.length > 1 && (
        <p className="mt-2 text-sm text-suave">
          Desde el inicio: <b className={`num ${cambio <= 0 ? 'text-ok' : 'text-aviso'}`}>{cambio > 0 ? '+' : ''}{cambio.toFixed(1)} kg</b>
          {perfil.pesoObjetivoKg && ultimo && <> · Te faltan <b className="num text-texto">{Math.abs(ultimo.kg - perfil.pesoObjetivoKg).toFixed(1)} kg</b></>}
        </p>
      )}
      <form
        className="mt-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const n = Number(kg.replace(',', '.'))
          if (n >= 35 && n <= 200) {
            await registrarPeso(n, hoy())
            setKg('')
          }
        }}
      >
        <input className={`${claseInput} num`} inputMode="decimal" placeholder="Peso de hoy (kg)" value={kg} onChange={(e) => setKg(e.target.value)} />
        <Boton className="shrink-0">Guardar</Boton>
      </form>
    </Tarjeta>
  )
}

function Ajustes() {
  const p = usePreferencias()
  return (
    <Tarjeta titulo="Sonido y vibración">
      <Interruptor etiqueta="Sonido de golpe de boxeo 🥊" detalle="Al confirmar acciones, marcar series y en los rounds" activo={p.golpe} onCambio={(golpe) => { cambiarPreferencias({ golpe }); if (golpe) sonidoGolpe() }} />
      <Interruptor etiqueta="Vibración" detalle="En la app nativa de iPhone y en Android" activo={p.vibracion} onCambio={(vibracion) => cambiarPreferencias({ vibracion })} />
      <Boton variante="secundario" className="mt-3 w-full" onClick={() => sonidoGolpe()}>Probar golpe</Boton>
      <p className="mt-2 text-xs text-suave">En iPhone, si no oyes nada, revisa que el interruptor de silencio no esté activado.</p>
    </Tarjeta>
  )
}

export function PaginaPerfil() {
  const perfil = usePerfil()
  const peso = usePesoActual(perfil)
  const [editar, setEditar] = useState<string | null>(null)
  if (!perfil || !peso) return null
  const editarBtn = (c: string) => <button className="min-h-11 px-2 font-medium text-acento" onClick={() => setEditar(c)}>Editar</button>
  return (
    <Pagina titulo="Perfil">
      <Tarjeta titulo="Objetivo" accion={editarBtn('objetivo')}>
        <p className="font-display text-3xl font-bold uppercase text-acento">{TEXTO_OBJETIVO[perfil.objetivo]}</p>
        <p className="mt-1 text-sm text-suave">Si lo cambias, se recalculan calorías, menús y rutina.</p>
      </Tarjeta>
      <Macros perfil={perfil} peso={peso} />
      <Peso perfil={perfil} />
      <Tarjeta titulo="Tus datos" accion={editarBtn('datos')}>
        <Fila etiqueta="Sexo" valor={perfil.sexo === 'hombre' ? 'Hombre' : 'Mujer'} />
        <Fila etiqueta="Edad" valor={`${perfil.edad} años`} />
        <Fila etiqueta="Altura" valor={`${perfil.alturaCm} cm`} />
        <Fila etiqueta="Peso objetivo" valor={perfil.pesoObjetivoKg ? `${perfil.pesoObjetivoKg} kg` : '—'} />
        <Fila etiqueta="Actividad diaria" valor={{ sedentaria: 'Baja', ligera: 'Media', activa: 'Alta' }[perfil.actividadDiaria]} />
      </Tarjeta>
      <Tarjeta titulo="Gimnasio" accion={editarBtn('gimnasio')}>
        <Fila etiqueta="Nivel" valor={perfil.nivel[0].toUpperCase() + perfil.nivel.slice(1)} />
        <Fila etiqueta="Días" valor={perfil.diasGym.map((d) => DIAS_CORTO[d]).join(' · ')} />
        <Fila etiqueta="Sesión" valor={`${perfil.duracionSesionMin} min`} />
        <Fila etiqueta="Material" valor={{ gimnasio: 'Gimnasio completo', mancuernas: 'Mancuernas', casa: 'En casa' }[perfil.material]} />
      </Tarjeta>
      <Tarjeta titulo="Comida" accion={editarBtn('comida')}>
        <Fila etiqueta="No me gusta" valor={perfil.noMeGusta.join(', ') || '—'} />
        <Fila etiqueta="Alergias" valor={perfil.alergias.join(', ') || '—'} />
        <Fila etiqueta="Tiempo de cocina" valor={`${perfil.tiempoCocinaMin} min máx.`} />
      </Tarjeta>
      <Ajustes />
      <CopiaSeguridad />
      {editar && <Editor perfil={perfil} clave={editar} onCerrar={() => setEditar(null)} />}
    </Pagina>
  )
}
