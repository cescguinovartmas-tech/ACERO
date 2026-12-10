import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Boton, Modal } from '../../ui'
import { formatoDuracion, formatoKg } from '../../lib/formulas'
import { desbloquearAudio, pitido } from '../../lib/sonido'
import { impacto } from '../../lib/feedback'
import { ejercicio, NOMBRE_GRUPO } from './ejercicios'
import { guardarEnCurso, sugerir, terminarEntreno, ultimoRegistro, useEntrenoEnCurso, volumen, type Sugerencia } from './datos'
import { SelectorEjercicio } from './SelectorEjercicio'
import type { EjercicioRegistro, Entreno } from './tipos'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function useAhora(intervalo = 1000) {
  const [t, setT] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setT(Date.now()), intervalo)
    return () => clearInterval(id)
  }, [intervalo])
  return t
}

export function PantallaEntreno() {
  const enCurso = useEntrenoEnCurso()
  const navegar = useNavigate()
  const [resumen, setResumen] = useState<Entreno | null>(null)
  if (resumen) return <Resumen e={resumen} onCerrar={() => navegar('/deporte?sub=gimnasio', { replace: true })} />
  if (enCurso === undefined) return null
  if (enCurso === null) {
    return (
      <div className="p-6 text-center">
        <p className="mb-4 text-suave">No hay ningún entreno en curso.</p>
        <Boton onClick={() => navegar('/deporte?sub=gimnasio')}>Ir al gimnasio</Boton>
      </div>
    )
  }
  return <Registro inicial={enCurso} onTerminado={setResumen} />
}

function Registro({ inicial, onTerminado }: { inicial: Entreno; onTerminado: (e: Entreno) => void }) {
  const [e, setE] = useState<Entreno>(inicial)
  const [previos, setPrevios] = useState<Record<string, EjercicioRegistro | undefined>>({})
  const [descanso, setDescanso] = useState<{ fin: number; total: number } | null>(null)
  const [selector, setSelector] = useState(false)
  const [confirmar, setConfirmar] = useState<'terminar' | 'descartar' | null>(null)
  const ahora = useAhora(500)
  const avisado = useRef<number>(0)
  const navegar = useNavigate()

  // Lo que hiciste la última vez en cada ejercicio
  useEffect(() => {
    const faltan = e.ejercicios.map((x) => x.ejercicioId).filter((id) => !(id in previos))
    if (!faltan.length) return
    void Promise.all(faltan.map(async (id) => [id, await ultimoRegistro(id, e.inicio)] as const)).then((pares) =>
      setPrevios((p) => ({ ...p, ...Object.fromEntries(pares) })),
    )
  }, [e.ejercicios, e.inicio, previos])

  // Fin del descanso: aviso sonoro
  const restante = descanso ? Math.max(0, Math.ceil((descanso.fin - ahora) / 1000)) : 0
  useEffect(() => {
    if (descanso && restante === 0 && avisado.current !== descanso.fin) {
      avisado.current = descanso.fin
      pitido(2, 990)
      setTimeout(() => setDescanso(null), 1500)
    }
  }, [restante, descanso])

  function actualizar(nuevo: Entreno) {
    setE(nuevo)
    void guardarEnCurso(nuevo)
  }
  function cambiarEjercicio(i: number, x: EjercicioRegistro | null) {
    const ejercicios = [...e.ejercicios]
    if (x) ejercicios[i] = x
    else ejercicios.splice(i, 1)
    actualizar({ ...e, ejercicios })
  }

  const hechas = e.ejercicios.reduce((t, x) => t + x.series.filter((s) => s.hecha).length, 0)
  const totales = e.ejercicios.reduce((t, x) => t + x.series.length, 0)

  return (
    <div className="mx-auto max-w-xl px-3 pb-44" style={{ paddingTop: 'max(env(safe-area-inset-top), 12px)' }} onPointerDown={desbloquearAudio}>
      <header className="sticky top-0 z-30 -mx-3 mb-3 flex items-center justify-between gap-2 border-b border-borde bg-fondo/95 px-3 py-2 backdrop-blur">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase leading-tight">{e.nombre}</h1>
          <p className="num text-sm text-suave">{formatoDuracion(ahora - e.inicio)} · {hechas}/{totales} series · {formatoKg(volumen(e))} kg</p>
        </div>
        <Boton onClick={() => setConfirmar('terminar')}>Terminar</Boton>
      </header>

      <div className="flex flex-col gap-3">
        {e.ejercicios.map((x, i) => (
          <TarjetaEjercicio
            key={`${x.ejercicioId}-${i}`}
            x={x}
            previo={previos[x.ejercicioId]}
            onCambio={(n) => cambiarEjercicio(i, n)}
            onSerieHecha={() => {
              const seg = x.objetivo?.descansoSeg ?? 90
              setDescanso({ fin: Date.now() + seg * 1000, total: seg })
            }}
            onSubir={i > 0 ? () => {
              const ej = [...e.ejercicios]
              ;[ej[i - 1], ej[i]] = [ej[i], ej[i - 1]]
              actualizar({ ...e, ejercicios: ej })
            } : undefined}
          />
        ))}
        <Boton variante="secundario" grande onClick={() => setSelector(true)}>+ Añadir ejercicio</Boton>
        <Boton variante="fantasma" onClick={() => setConfirmar('descartar')}>Descartar entreno</Boton>
      </div>

      {descanso && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-placa px-4 pt-3" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 12px)' }}>
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="flex-1">
              <p className="text-sm text-suave">Descanso</p>
              <p className={`num font-display text-4xl font-bold ${restante <= 10 ? 'text-acento' : ''}`}>{mmss(restante)}</p>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-placa-2">
                <div className="h-full bg-acento" style={{ width: `${(restante / descanso.total) * 100}%` }} />
              </div>
            </div>
            <Boton variante="secundario" onClick={() => setDescanso({ ...descanso, fin: descanso.fin - 15000 })}>−15</Boton>
            <Boton variante="secundario" onClick={() => setDescanso({ fin: descanso.fin + 15000, total: descanso.total + 15 })}>+15</Boton>
            <Boton variante="secundario" onClick={() => setDescanso(null)}>Saltar</Boton>
          </div>
        </div>
      )}

      <SelectorEjercicio
        abierto={selector}
        onCerrar={() => setSelector(false)}
        onElegir={async (id) => {
          const previo = await ultimoRegistro(id, e.inicio)
          const s = sugerir(undefined, previo, id)
          actualizar({ ...e, ejercicios: [...e.ejercicios, { ejercicioId: id, series: [0, 1, 2].map(() => ({ kg: s.kg, reps: s.reps, hecha: false })) }] })
        }}
      />

      <Modal abierto={!!confirmar} onCerrar={() => setConfirmar(null)} titulo={confirmar === 'terminar' ? 'Terminar entreno' : 'Descartar entreno'}>
        {confirmar === 'terminar' ? (
          <>
            <p className="mb-4 text-suave">{hechas === 0 ? 'No has marcado ninguna serie como hecha. ¿Guardarlo igualmente?' : `Has completado ${hechas} de ${totales} series.`}</p>
            <Boton grande className="w-full" onClick={async () => onTerminado(await terminarEntreno(e))}>Guardar y ver resumen</Boton>
          </>
        ) : (
          <>
            <p className="mb-4 text-suave">Se perderá todo lo registrado en este entreno.</p>
            <Boton grande variante="peligro" className="w-full" onClick={async () => { await guardarEnCurso(null); navegar('/deporte?sub=gimnasio', { replace: true }) }}>Sí, descartar</Boton>
          </>
        )}
      </Modal>
    </div>
  )
}

function NumeroSerie({ valor, onCambio, paso }: { valor: number | null; onCambio: (n: number | null) => void; paso: string }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={paso}
      value={valor ?? ''}
      placeholder="—"
      onFocus={(ev) => ev.target.select()}
      onChange={(ev) => onCambio(ev.target.value === '' ? null : Number(ev.target.value.replace(',', '.')))}
      className="num h-12 w-full rounded-lg border border-borde bg-placa-2 text-center text-lg outline-none focus:border-acento"
    />
  )
}

function TarjetaEjercicio({ x, previo, onCambio, onSerieHecha, onSubir }: { x: EjercicioRegistro; previo?: EjercicioRegistro; onCambio: (x: EjercicioRegistro | null) => void; onSerieHecha: () => void; onSubir?: () => void }) {
  const info = ejercicio(x.ejercicioId)
  const [notas, setNotas] = useState(!!x.notas)
  const [menu, setMenu] = useState(false)
  const sug: Sugerencia = sugerir(x.objetivo, previo, x.ejercicioId)
  const o = x.objetivo
  const todas = x.series.length > 0 && x.series.every((s) => s.hecha)

  const serie = (i: number, c: Partial<EjercicioRegistro['series'][number]>) => {
    const series = x.series.map((s, j) => (j === i ? { ...s, ...c } : s))
    // Al cambiar el peso de una serie, se propaga a las siguientes sin hacer
    if (c.kg !== undefined) for (let j = i + 1; j < series.length; j++) if (!series[j].hecha) series[j] = { ...series[j], kg: c.kg }
    onCambio({ ...x, series })
  }

  return (
    <section className={`tarjeta rounded-3xl p-3 ${todas ? '!border-ok/50' : ''}`}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold leading-tight">{info.nombre}</h2>
          <p className="text-sm text-suave">
            {NOMBRE_GRUPO[info.grupo]}
            {o && <> · {o.series}×{o.repsMin}–{o.repsMax} · RIR {o.rir} · {mmss(o.descansoSeg)}</>}
          </p>
          {sug.texto && <p className={`mt-1 text-sm font-medium ${sug.sube ? 'text-ok' : 'text-acento-2'}`}>{sug.sube ? '↑ ' : ''}{sug.texto}</p>}
        </div>
        <button className="h-11 w-11 shrink-0 rounded-full text-2xl text-suave" onClick={() => setMenu(!menu)} aria-label="Opciones">⋯</button>
      </div>
      {menu && (
        <div className="mb-2 grid grid-cols-3 gap-2">
          <Boton variante="secundario" onClick={() => { setNotas(true); setMenu(false) }}>Nota</Boton>
          <Boton variante="secundario" disabled={!onSubir} onClick={() => { onSubir?.(); setMenu(false) }}>Subir</Boton>
          <Boton variante="peligro" onClick={() => onCambio(null)}>Quitar</Boton>
        </div>
      )}

      <div className="grid grid-cols-[1.6rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 text-center">
        <span className="text-xs text-suave">#</span>
        <span className="text-xs text-suave">Anterior</span>
        <span className="text-xs text-suave">kg</span>
        <span className="text-xs text-suave">Reps</span>
        <span />
        {x.series.map((s, i) => {
          const p = previo?.series[i]
          return (
            <div key={i} className="contents">
              <span className="num text-suave">{i + 1}</span>
              <span className="num truncate text-sm text-suave">{p && p.reps ? `${p.kg ? formatoKg(p.kg) : 'PC'}×${p.reps}` : '—'}</span>
              <NumeroSerie valor={s.kg} paso="0.5" onCambio={(kg) => serie(i, { kg })} />
              <NumeroSerie valor={s.reps} paso="1" onCambio={(reps) => serie(i, { reps })} />
              <button
                aria-label="Serie hecha"
                onClick={() => {
                  const hecha = !s.hecha
                  serie(i, { hecha, reps: s.reps ?? o?.repsMin ?? null })
                  if (hecha) { impacto(); onSerieHecha() }
                }}
                className={`h-12 w-12 rounded-lg border text-xl ${s.hecha ? 'border-ok bg-ok text-black scale-105' : 'border-borde bg-placa-2 text-suave'} transition-transform`}
              >
                ✓
              </button>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2">
        <Boton variante="fantasma" className="flex-1" onClick={() => { const u = x.series[x.series.length - 1]; onCambio({ ...x, series: [...x.series, { kg: u?.kg ?? null, reps: u?.reps ?? null, hecha: false }] }) }}>+ Serie</Boton>
        {x.series.length > 1 && <Boton variante="fantasma" className="flex-1" onClick={() => onCambio({ ...x, series: x.series.slice(0, -1) })}>− Serie</Boton>}
      </div>
      {notas && (
        <textarea
          className="mt-2 w-full rounded-xl border border-borde bg-placa-2 p-3 outline-none focus:border-acento"
          rows={2}
          placeholder="Notas del ejercicio"
          value={x.notas ?? ''}
          onChange={(ev) => onCambio({ ...x, notas: ev.target.value })}
        />
      )}
    </section>
  )
}

function Resumen({ e, onCerrar }: { e: Entreno; onCerrar: () => void }) {
  const series = e.ejercicios.reduce((t, x) => t + x.series.filter((s) => s.hecha).length, 0)
  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-4" style={{ paddingTop: 'max(env(safe-area-inset-top), 32px)', paddingBottom: 'max(env(safe-area-inset-bottom), 24px)' }}>
      <p className="text-suave">Entreno terminado</p>
      <h1 className="mb-6 font-display text-5xl font-bold uppercase">{e.nombre}</h1>
      <div className="grid grid-cols-3 gap-2">
        {[
          ['Duración', formatoDuracion((e.fin ?? Date.now()) - e.inicio)],
          ['Volumen', `${formatoKg(e.volumen ?? 0)} kg`],
          ['Series', String(series)],
        ].map(([k, v]) => (
          <div key={k} className="tarjeta rounded-3xl p-3">
            <p className="text-xs text-suave">{k}</p>
            <p className="num font-display text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 tarjeta rounded-3xl p-4">
        <h2 className="mb-2 font-display text-xl font-semibold">Récords personales</h2>
        {e.records?.length ? (
          <ul className="flex flex-col gap-2">
            {e.records.map((r) => (
              <li key={r} className="flex items-center gap-2"><span className="text-xl">🏆</span>{r}</li>
            ))}
          </ul>
        ) : (
          <p className="text-suave">Hoy no hay récords nuevos. La constancia es la que los trae.</p>
        )}
      </div>
      <div className="mt-4 tarjeta rounded-3xl p-4">
        {e.ejercicios.map((x) => (
          <div key={x.ejercicioId} className="flex justify-between border-b border-borde py-2 last:border-0">
            <span>{ejercicio(x.ejercicioId).nombre}</span>
            <span className="num text-suave">{x.series.filter((s) => s.hecha).map((s) => `${s.kg ? formatoKg(s.kg) : 'PC'}×${s.reps}`).join(' · ')}</span>
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <Boton grande className="mt-6 w-full" onClick={onCerrar}>Hecho</Boton>
    </div>
  )
}
