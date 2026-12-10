import { useMemo, useState } from 'react'
import type { Disciplina } from '../../db/types'
import { Boton, Modal, Tarjeta } from '../../ui'
import { Calendario, type Marca } from '../../ui/Calendario'
import { aFecha, DIAS, diaSemana, hoy, sumarDias } from '../../lib/fechas'
import { useHorario, usePerfil } from '../perfil/datos'
import { CheckAsistencia } from './CheckAsistencia'
import { calcularAsistencia, guardarHorario, guardarSesion, useSesiones } from './datos'
import { NOMBRE_DISCIPLINA } from './horario'
import { TemporizadorRounds } from './TemporizadorRounds'

export function PaginaMarciales() {
  const horario = useHorario()
  const sesiones = useSesiones()
  const [editarHorario, setEditarHorario] = useState(false)
  const [diaSel, setDiaSel] = useState<string | null>(null)
  const [extra, setExtra] = useState(false)
  const perfil = usePerfil()
  const h = hoy()
  const desde = perfil ? aFecha(new Date(perfil.creado)) : h
  const a = calcularAsistencia(sesiones, horario, desde)

  const marcas = useMemo(() => {
    const m: Record<string, Marca> = {}
    // Previstos: los próximos 60 días
    for (let i = 0; i < 60; i++) {
      const f = sumarDias(h, i)
      if (horario[diaSemana(f)]) m[f] = 'previsto'
    }
    // Pasados sin respuesta en los últimos 60 días cuentan como falta
    for (let i = 1; i < 60; i++) {
      const f = sumarDias(h, -i)
      if (f < desde) break
      if (horario[diaSemana(f)]) m[f] = 'falta'
    }
    for (const s of sesiones) m[s.fecha] = s.asistio ? 'ok' : 'falta'
    return m
  }, [sesiones, horario, h, desde])

  const hoyProgramado = !!horario[diaSemana(h)] || sesiones.some((s) => s.fecha === h)

  return (
    <>
      {hoyProgramado ? (
        <CheckAsistencia horario={horario} />
      ) : (
        <Tarjeta titulo="Hoy no hay artes marciales">
          <Boton variante="secundario" className="w-full" onClick={() => setExtra(true)}>+ He entrenado igualmente</Boton>
        </Tarjeta>
      )}
      {a.pendientes.map((f) => <CheckAsistencia key={f} horario={horario} fecha={f} compacto />)}

      <TemporizadorRounds />

      <Tarjeta titulo="Asistencia">
        <div className="mb-4 grid grid-cols-3 gap-2 text-center">
          <Dato valor={`${a.porcentaje}%`} texto="Este mes" />
          <Dato valor={`${a.asistidos}/${a.programados}`} texto="Clases" />
          <Dato valor={`${a.racha}`} texto="Racha 🔥" />
        </div>
        <Calendario marcas={marcas} onDia={(f) => f <= h && setDiaSel(f)} />
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-suave">
          <span><i className="mr-1 inline-block h-3 w-3 rounded bg-ok align-middle" />Entrenado</span>
          <span><i className="mr-1 inline-block h-3 w-3 rounded bg-peligro/40 align-middle" />Faltado</span>
          <span><i className="mr-1 inline-block h-3 w-3 rounded border border-borde align-middle" />Previsto</span>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Mi horario" accion={<button className="min-h-11 px-2 font-medium text-acento" onClick={() => setEditarHorario(true)}>Editar</button>}>
        {DIAS.map((d, i) => (
          <div key={d} className="flex justify-between border-b border-borde py-2 last:border-0">
            <span className="text-suave">{d}</span>
            <span className={horario[i] ? 'font-medium' : 'text-suave'}>{horario[i] ? NOMBRE_DISCIPLINA[horario[i]!] : 'Descanso'}</span>
          </div>
        ))}
      </Tarjeta>

      <Modal abierto={editarHorario} onCerrar={() => setEditarHorario(false)} titulo="Mi horario">
        {DIAS.map((d, i) => (
          <div key={d} className="mb-3">
            <p className="mb-1 text-sm text-suave">{d}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {([null, 'boxeo', 'muaythai', 'otro'] as (Disciplina | null)[]).map((v) => (
                <button key={String(v)} onClick={() => { const n = [...horario]; n[i] = v; void guardarHorario(n) }}
                  className={`min-h-11 rounded-lg border text-sm ${horario[i] === v ? 'border-acento bg-acento/15 text-texto' : 'border-borde bg-placa-2 text-suave'}`}>
                  {v ? NOMBRE_DISCIPLINA[v] : 'Nada'}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="text-sm text-suave">La rutina del gimnasio se adapta a este horario.</p>
      </Modal>

      <Modal abierto={!!diaSel} onCerrar={() => setDiaSel(null)} titulo="Ese día">
        {diaSel && <CheckAsistencia key={diaSel} horario={horario} fecha={diaSel} />}
        {diaSel && !horario[diaSemana(diaSel)] && !sesiones.some((s) => s.fecha === diaSel) && (
          <Boton variante="secundario" className="w-full" onClick={async () => { await guardarSesion({ fecha: diaSel, disciplina: 'otro', asistio: true, duracionMin: 60, intensidad: 6 }) }}>+ Añadir entreno ese día</Boton>
        )}
      </Modal>

      <Modal abierto={extra} onCerrar={() => setExtra(false)} titulo="Entreno extra">
        <div className="grid grid-cols-3 gap-2">
          {(['boxeo', 'muaythai', 'otro'] as Disciplina[]).map((d) => (
            <Boton key={d} variante="secundario" onClick={async () => { await guardarSesion({ fecha: aFecha(new Date()), disciplina: d, asistio: true, duracionMin: 75, intensidad: 7 }); setExtra(false) }}>{NOMBRE_DISCIPLINA[d]}</Boton>
          ))}
        </div>
        <p className="mt-3 text-sm text-suave">Luego puedes ajustar duración, intensidad y notas.</p>
      </Modal>
    </>
  )
}

function Dato({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div className="rounded-xl bg-placa-2 p-3">
      <p className="num font-display text-3xl font-bold">{valor}</p>
      <p className="text-xs text-suave">{texto}</p>
    </div>
  )
}
