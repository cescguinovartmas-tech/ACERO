import { useState } from 'react'
import type { HorarioMarcial, Perfil } from '../../db/types'
import { Boton, Modal, Tarjeta } from '../../ui'
import { DIAS } from '../../lib/fechas'
import { ejercicio } from './ejercicios'
import { guardarRutina } from './datos'
import { generarRutina } from './generador'
import { SelectorEjercicio } from './SelectorEjercicio'
import type { DiaRutina, EjercicioRutina, Rutina } from './tipos'
import { NOMBRE_DISCIPLINA } from '../artes-marciales/horario'

function Paso({ valor, onCambio, min, max, sufijo }: { valor: number; onCambio: (n: number) => void; min: number; max: number; sufijo?: string }) {
  return (
    <div className="flex items-center rounded-lg border border-borde bg-placa-2">
      <button className="h-10 w-9 text-lg text-suave" onClick={() => onCambio(Math.max(min, valor - 1))}>−</button>
      <span className="num min-w-8 text-center">{valor}{sufijo}</span>
      <button className="h-10 w-9 text-lg text-suave" onClick={() => onCambio(Math.min(max, valor + 1))}>+</button>
    </div>
  )
}

export function EditorRutina({ rutina, perfil, horario, desactualizada }: { rutina: Rutina; perfil: Perfil; horario: HorarioMarcial; desactualizada: boolean }) {
  const [abierto, setAbierto] = useState<string | null>(null)
  const [selector, setSelector] = useState<string | null>(null)
  const [regenerar, setRegenerar] = useState(false)

  const guardarDia = (d: DiaRutina) => void guardarRutina({ ...rutina, editada: true, dias: rutina.dias.map((x) => (x.id === d.id ? d : x)) })
  const cambiarEj = (d: DiaRutina, i: number, c: Partial<EjercicioRutina> | null) => {
    const ejercicios = [...d.ejercicios]
    if (c) ejercicios[i] = { ...ejercicios[i], ...c }
    else ejercicios.splice(i, 1)
    guardarDia({ ...d, ejercicios })
  }
  const mover = (d: DiaRutina, i: number, n: number) => {
    const ej = [...d.ejercicios]
    const j = i + n
    if (j < 0 || j >= ej.length) return
    ;[ej[i], ej[j]] = [ej[j], ej[i]]
    guardarDia({ ...d, ejercicios: ej })
  }

  return (
    <>
      {desactualizada && (
        <div className="rounded-2xl border border-aviso/40 bg-aviso/10 p-4">
          <p className="mb-3">Tu perfil ha cambiado desde que editaste la rutina. ¿Generar una nueva adaptada?</p>
          <Boton className="w-full" onClick={() => setRegenerar(true)}>Generar nueva rutina</Boton>
        </div>
      )}
      {rutina.dias.map((d) => {
        const marcial = horario[d.diaSemana]
        const abiertoDia = abierto === d.id
        return (
          <Tarjeta
            key={d.id}
            titulo={<>{DIAS[d.diaSemana]} · <span className="text-acento">{d.nombre}</span></>}
            accion={<button className="min-h-11 px-2 font-medium text-acento" onClick={() => setAbierto(abiertoDia ? null : d.id)}>{abiertoDia ? 'Listo' : 'Editar'}</button>}
          >
            <p className="mb-2 text-sm text-suave">{d.enfoque}{marcial ? ` · mismo día que ${NOMBRE_DISCIPLINA[marcial].toLowerCase()}` : ''}</p>
            {d.ejercicios.map((x, i) => (
              <div key={`${x.ejercicioId}-${i}`} className="border-b border-borde py-2 last:border-0">
                <div className="flex justify-between gap-2">
                  <span>{ejercicio(x.ejercicioId).nombre}</span>
                  {!abiertoDia && <span className="num shrink-0 text-sm text-suave">{x.series}×{x.repsMin}–{x.repsMax} · RIR {x.rir} · {Math.round(x.descansoSeg / 60 * 10) / 10}′</span>}
                </div>
                {abiertoDia && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-suave">Series</span>
                    <Paso valor={x.series} min={1} max={8} onCambio={(series) => cambiarEj(d, i, { series })} />
                    <span className="text-suave">Reps</span>
                    <Paso valor={x.repsMin} min={1} max={x.repsMax} onCambio={(repsMin) => cambiarEj(d, i, { repsMin })} />
                    <Paso valor={x.repsMax} min={x.repsMin} max={30} onCambio={(repsMax) => cambiarEj(d, i, { repsMax })} />
                    <span className="text-suave">RIR</span>
                    <Paso valor={x.rir} min={0} max={5} onCambio={(rir) => cambiarEj(d, i, { rir })} />
                    <span className="text-suave">Descanso</span>
                    <Paso valor={Math.round(x.descansoSeg / 15)} min={2} max={24} onCambio={(n) => cambiarEj(d, i, { descansoSeg: n * 15 })} />
                    <span className="num text-suave">{Math.floor(x.descansoSeg / 60)}:{String(x.descansoSeg % 60).padStart(2, '0')}</span>
                    <div className="ml-auto flex gap-1">
                      <button className="h-10 w-10 rounded-lg border border-borde" onClick={() => mover(d, i, -1)} aria-label="Subir">↑</button>
                      <button className="h-10 w-10 rounded-lg border border-borde" onClick={() => mover(d, i, 1)} aria-label="Bajar">↓</button>
                      <button className="h-10 w-10 rounded-lg border border-peligro/40 text-peligro" onClick={() => cambiarEj(d, i, null)} aria-label="Quitar">×</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {abiertoDia && <Boton variante="secundario" className="mt-3 w-full" onClick={() => setSelector(d.id)}>+ Añadir ejercicio</Boton>}
          </Tarjeta>
        )
      })}
      <Boton variante="fantasma" onClick={() => setRegenerar(true)}>Generar rutina nueva desde cero</Boton>

      <SelectorEjercicio
        abierto={!!selector}
        onCerrar={() => setSelector(null)}
        onElegir={(id) => {
          const d = rutina.dias.find((x) => x.id === selector)
          if (d) guardarDia({ ...d, ejercicios: [...d.ejercicios, { ejercicioId: id, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90, rir: 2 }] })
        }}
      />
      <Modal abierto={regenerar} onCerrar={() => setRegenerar(false)} titulo="Nueva rutina">
        <p className="mb-4 text-suave">Se creará una rutina nueva según tu perfil y tu horario de artes marciales. Perderás los cambios que hayas hecho a mano (tu historial se mantiene).</p>
        <Boton grande className="w-full" onClick={async () => { await guardarRutina(generarRutina(perfil, horario)); setRegenerar(false) }}>Generar</Boton>
      </Modal>
    </>
  )
}
