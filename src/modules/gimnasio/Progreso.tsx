import { useMemo, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Boton, Modal, Pestanas, Tarjeta, Vacio } from '../../ui'
import { Calendario, type Marca } from '../../ui/Calendario'
import { fechaCorta, fechaLarga, hoy, inicioSemana } from '../../lib/fechas'
import { epley, formatoDuracion, formatoKg } from '../../lib/formulas'
import { ejercicio, NOMBRE_GRUPO, type Grupo } from './ejercicios'
import { borrarEntreno, mejores, useEntrenos } from './datos'
import type { Entreno } from './tipos'

type Metrica = 'peso' | 'rm' | 'vol'
const NOMBRE_METRICA: Record<Metrica, string> = { peso: 'Peso máx.', rm: '1RM est.', vol: 'Volumen' }

export function Progreso() {
  const entrenos = useEntrenos()
  const [detalle, setDetalle] = useState<Entreno | null>(null)
  const marcas = useMemo(() => Object.fromEntries(entrenos.map((e) => [e.fecha, 'acento' as Marca])), [entrenos])

  if (!entrenos.length) return <Vacio>Cuando termines tu primer entreno verás aquí tu historial, tus récords y tu progreso.</Vacio>
  return (
    <>
      <Tarjeta titulo="Días de gimnasio">
        <Calendario marcas={marcas} onDia={(f) => { const e = entrenos.find((x) => x.fecha === f); if (e) setDetalle(e) }} />
      </Tarjeta>
      <VolumenSemanal entrenos={entrenos} />
      <PorEjercicio entrenos={entrenos} />
      <Tarjeta titulo="Historial">
        {entrenos.slice(0, 30).map((e) => (
          <button key={e.id} onClick={() => setDetalle(e)} className="flex w-full items-center justify-between gap-2 border-b border-borde py-3 text-left last:border-0">
            <span>
              <span className="block font-medium">{e.nombre}</span>
              <span className="text-sm text-suave">{fechaLarga(e.fecha)}</span>
            </span>
            <span className="num text-right text-sm text-suave">
              {formatoKg(e.volumen ?? 0)} kg{e.records?.length ? <span className="block text-acento">🏆 {e.records.length}</span> : null}
            </span>
          </button>
        ))}
      </Tarjeta>
      <Modal abierto={!!detalle} onCerrar={() => setDetalle(null)} titulo={detalle?.nombre ?? ''}>
        {detalle && (
          <>
            <p className="mb-3 text-suave">{fechaLarga(detalle.fecha)} · {formatoDuracion((detalle.fin ?? detalle.inicio) - detalle.inicio)} · {formatoKg(detalle.volumen ?? 0)} kg</p>
            {detalle.records?.map((r) => <p key={r} className="mb-1">🏆 {r}</p>)}
            {detalle.ejercicios.map((x, i) => (
              <div key={i} className="border-b border-borde py-2 last:border-0">
                <p className="font-medium">{ejercicio(x.ejercicioId).nombre}</p>
                <p className="num text-sm text-suave">{x.series.filter((s) => s.hecha).map((s) => `${s.kg ? formatoKg(s.kg) : 'PC'}×${s.reps}`).join(' · ')}</p>
                {x.notas && <p className="text-sm italic text-suave">{x.notas}</p>}
              </div>
            ))}
            <Boton variante="peligro" className="mt-4 w-full" onClick={async () => { await borrarEntreno(detalle.id!); setDetalle(null) }}>Borrar entreno</Boton>
          </>
        )}
      </Modal>
    </>
  )
}

function VolumenSemanal({ entrenos }: { entrenos: Entreno[] }) {
  const lunes = inicioSemana(hoy())
  const series: Partial<Record<Grupo, number>> = {}
  for (const e of entrenos)
    if (e.fecha >= lunes)
      for (const x of e.ejercicios) {
        const g = ejercicio(x.ejercicioId).grupo
        series[g] = (series[g] ?? 0) + x.series.filter((s) => s.hecha).length
      }
  const grupos = Object.keys(NOMBRE_GRUPO) as Grupo[]
  const max = Math.max(20, ...grupos.map((g) => series[g] ?? 0))
  return (
    <Tarjeta titulo="Series por grupo esta semana">
      <p className="mb-3 text-sm text-suave">Zona útil: 10–20 series semanales por grupo (las artes marciales ya suman pierna y core).</p>
      <div className="flex flex-col gap-2">
        {grupos.map((g) => {
          const n = series[g] ?? 0
          const color = n >= 10 ? 'bg-ok' : n >= 6 ? 'bg-acento' : 'bg-peligro/70'
          return (
            <div key={g} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2rem] items-center gap-2 text-sm">
              <span className="text-suave">{NOMBRE_GRUPO[g]}</span>
              <div className="relative h-3 rounded-full bg-placa-2">
                <div className="absolute inset-y-0 border-x border-dashed border-suave/40" style={{ left: `${(10 / max) * 100}%`, width: `${(10 / max) * 100}%` }} />
                <div className={`h-full rounded-full ${color}`} style={{ width: `${(n / max) * 100}%` }} />
              </div>
              <span className="num text-right">{n}</span>
            </div>
          )
        })}
      </div>
    </Tarjeta>
  )
}

function PorEjercicio({ entrenos }: { entrenos: Entreno[] }) {
  const ids = useMemo(() => {
    const c = new Map<string, number>()
    for (const e of entrenos) for (const x of e.ejercicios) c.set(x.ejercicioId, (c.get(x.ejercicioId) ?? 0) + 1)
    return [...c.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  }, [entrenos])
  const [sel, setSel] = useState<string | null>(null)
  const [metrica, setMetrica] = useState<Metrica>('rm')
  const id = sel ?? ids[0]
  const datos = useMemo(
    () =>
      [...entrenos].reverse().flatMap((e) => {
        const x = e.ejercicios.find((y) => y.ejercicioId === id)
        const hechas = x?.series.filter((s) => s.hecha) ?? []
        if (!hechas.length) return []
        return [{
          fecha: e.fecha,
          peso: Math.max(...hechas.map((s) => s.kg ?? 0)),
          rm: Math.round(Math.max(...hechas.map((s) => epley(s.kg ?? 0, s.reps ?? 0))) * 10) / 10,
          vol: hechas.reduce((t, s) => t + (s.kg ?? 0) * (s.reps ?? 0), 0),
        }]
      }),
    [entrenos, id],
  )
  if (!id) return null
  const m = mejores(entrenos, id)
  return (
    <Tarjeta titulo="Progreso por ejercicio">
      <select className="mb-3 min-h-12 w-full rounded-xl border border-borde bg-placa-2 px-3" value={id} onChange={(e) => setSel(e.target.value)}>
        {ids.map((i) => <option key={i} value={i}>{ejercicio(i).nombre}</option>)}
      </select>
      <Pestanas valor={metrica} onCambio={setMetrica} opciones={(Object.keys(NOMBRE_METRICA) as Metrica[]).map((k) => ({ valor: k, etiqueta: NOMBRE_METRICA[k] }))} />
      {datos.length > 1 ? (
        <div className="mt-3 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={datos} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <XAxis dataKey="fecha" tickFormatter={fechaCorta} stroke="#8d949d" fontSize={12} tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis stroke="#8d949d" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: 'rgba(24,25,29,.95)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 14, boxShadow: '0 10px 30px rgba(0,0,0,.5)' }} labelFormatter={(f) => fechaCorta(String(f))} formatter={(v) => [`${formatoKg(Number(v))} kg`, NOMBRE_METRICA[metrica]]} />
              <Line type="monotone" dataKey={metrica} stroke="#ff4a1c" strokeWidth={2.5} dot={{ r: 3, fill: '#ff4a1c' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-suave">Haz este ejercicio al menos dos veces para ver la gráfica.</p>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          ['Peso máximo', `${formatoKg(m.peso)} kg`],
          ['1RM estimado', `${formatoKg(Math.round(m.rm * 10) / 10)} kg`],
          ['Más repeticiones', `${m.reps}`],
          ['Mejor volumen', `${formatoKg(m.vol)} kg`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-placa-2 p-3">
            <p className="text-xs text-suave">🏆 {k}</p>
            <p className="num font-display text-xl font-bold">{v}</p>
          </div>
        ))}
      </div>
    </Tarjeta>
  )
}
