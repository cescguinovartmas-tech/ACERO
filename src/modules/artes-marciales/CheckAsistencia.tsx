import { useState } from 'react'
import type { Disciplina, HorarioMarcial, SesionMarcial } from '../../db/types'
import { Boton, Opciones, Tarjeta } from '../../ui'
import { diaSemana, fechaLarga, hoy, type Fecha } from '../../lib/fechas'
import { borrarSesion, guardarSesion, useSesion } from './datos'
import { NOMBRE_DISCIPLINA } from './horario'

/** "¿Has ido a entrenar hoy?" con detalles opcionales. Sirve para hoy o para un día pasado. */
export function CheckAsistencia({ horario, fecha = hoy(), compacto }: { horario: HorarioMarcial; fecha?: Fecha; compacto?: boolean }) {
  const sesion = useSesion(fecha)
  const [editando, setEditando] = useState(false)
  const programada = horario[diaSemana(fecha)]
  const disciplina: Disciplina = sesion?.disciplina ?? programada ?? 'otro'
  const esHoy = fecha === hoy()
  const titulo = `${NOMBRE_DISCIPLINA[disciplina]}${esHoy ? ' hoy' : ` · ${fechaLarga(fecha)}`}`

  if (!programada && !sesion) return null

  if (sesion && !editando)
    return (
      <Tarjeta titulo={titulo} accion={<button className="min-h-11 px-2 font-medium text-acento" onClick={() => setEditando(true)}>Cambiar</button>}>
        {sesion.asistio ? (
          <p>
            <span className="text-ok">✓ Entrenado</span>
            <span className="text-suave">
              {sesion.duracionMin ? ` · ${sesion.duracionMin} min` : ''}
              {sesion.intensidad ? ` · intensidad ${sesion.intensidad}/10` : ''}
              {sesion.sparring ? ' · sparring' : ''}
            </span>
          </p>
        ) : (
          <p className="text-peligro">✗ {esHoy ? 'Hoy no vas' : 'No fuiste'}</p>
        )}
        {sesion.notas && <p className="mt-1 text-sm text-suave">{sesion.notas}</p>}
      </Tarjeta>
    )

  return (
    <Tarjeta titulo={titulo}>
      <Formulario
        fecha={fecha}
        disciplina={disciplina}
        inicial={sesion}
        compacto={compacto}
        onHecho={() => setEditando(false)}
        onBorrar={sesion ? async () => { await borrarSesion(fecha); setEditando(false) } : undefined}
      />
    </Tarjeta>
  )
}

function Formulario({ fecha, disciplina, inicial, onHecho, onBorrar, compacto }: { fecha: Fecha; disciplina: Disciplina; inicial?: SesionMarcial; onHecho: () => void; onBorrar?: () => void; compacto?: boolean }) {
  const [si, setSi] = useState(inicial?.asistio ?? false)
  const [s, setS] = useState<SesionMarcial>(inicial ?? { fecha, disciplina, asistio: true, duracionMin: 75, intensidad: 7, sparring: false })
  const esHoy = fecha === hoy()

  if (!si)
    return (
      <>
        <p className="mb-3 text-lg">{esHoy ? '¿Has ido a entrenar hoy?' : '¿Fuiste a entrenar?'}</p>
        <div className="grid grid-cols-2 gap-2">
          <Boton grande variante="ok" onClick={() => setSi(true)}>Sí</Boton>
          <Boton grande variante="peligro" onClick={async () => { await guardarSesion({ fecha, disciplina, asistio: false }); onHecho() }}>No</Boton>
        </div>
        {onBorrar && <Boton variante="fantasma" className="mt-2 w-full" onClick={onBorrar}>Dejar sin responder</Boton>}
      </>
    )

  return (
    <div className="flex flex-col gap-4">
      {!compacto && (
        <Opciones<Disciplina> columnas={3} valor={s.disciplina} onCambio={(disciplina) => setS({ ...s, disciplina })}
          opciones={[{ valor: 'boxeo', etiqueta: 'Boxeo' }, { valor: 'muaythai', etiqueta: 'Muay thai' }, { valor: 'otro', etiqueta: 'Otro' }]} />
      )}
      <div>
        <p className="mb-1.5 text-sm text-suave">Duración (opcional)</p>
        <Opciones<number> columnas={4} valor={s.duracionMin} onCambio={(duracionMin) => setS({ ...s, duracionMin })} opciones={[45, 60, 75, 90].map((m) => ({ valor: m, etiqueta: `${m}′` }))} />
      </div>
      <div>
        <p className="mb-1.5 text-sm text-suave">Intensidad: <b className="text-texto">{s.intensidad}/10</b></p>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => setS({ ...s, intensidad: n })}
              className={`num h-11 rounded-lg text-sm ${n <= (s.intensidad ?? 0) ? (n >= 8 ? 'bg-peligro text-black' : 'bg-acento text-black') : 'bg-placa-2 text-suave'}`}>{n}</button>
          ))}
        </div>
      </div>
      <label className="flex min-h-12 items-center justify-between rounded-xl bg-placa-2 px-3">
        <span>¿Hubo sparring?</span>
        <input type="checkbox" className="h-6 w-6 accent-[#ff5a1f]" checked={!!s.sparring} onChange={(e) => setS({ ...s, sparring: e.target.checked })} />
      </label>
      <textarea className="rounded-xl border border-borde bg-placa-2 p-3 outline-none focus:border-acento" rows={2} placeholder="Notas: qué trabajaste, sensaciones, molestias…"
        value={s.notas ?? ''} onChange={(e) => setS({ ...s, notas: e.target.value })} />
      <Boton grande onClick={async () => { await guardarSesion({ ...s, fecha, asistio: true }); onHecho() }}>Guardar</Boton>
      <Boton variante="fantasma" onClick={() => setSi(false)}>Atrás</Boton>
    </div>
  )
}
