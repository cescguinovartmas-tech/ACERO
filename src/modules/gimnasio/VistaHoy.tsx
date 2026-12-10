import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../../db/db'
import type { HorarioMarcial } from '../../db/types'
import { Boton, Tarjeta, Vacio } from '../../ui'
import { DIAS, diaSemana, hoy, sumarDias } from '../../lib/fechas'
import { ejercicio } from './ejercicios'
import { empezarEntreno, proximoDia, useEntrenoEnCurso } from './datos'
import { deshacerMover, diaConPlan, usePlan } from '../inicio/plan'
import { fechaLarga } from '../../lib/fechas'
import type { DiaRutina, Rutina } from './tipos'
import { NOMBRE_DISCIPLINA } from '../artes-marciales/horario'

/** Aviso de fatiga por artes marciales para el día de gimnasio */
export function useAvisoFatiga(dia: DiaRutina | undefined, horario: HorarioMarcial) {
  const ayer = useLiveQuery(() => db.marciales.where('fecha').equals(sumarDias(hoy(), -1)).first())
  if (!dia || !dia.ejercicios.some((x) => ejercicio(x.ejercicioId).piernaPesada)) return null
  if (ayer?.asistio && ayer.disciplina === 'muaythai' && (ayer.intensidad ?? 6) >= 7)
    return `Ayer hiciste muay thai a intensidad ${ayer.intensidad ?? '—'}. Te recomiendo la versión suave de pierna.`
  const hoyM = horario[diaSemana(hoy())]
  if (hoyM === 'muaythai') return `Hoy también tienes ${NOMBRE_DISCIPLINA[hoyM].toLowerCase()}. Mejor la versión suave de pierna.`
  return null
}

export function VistaHoy({ rutina, horario }: { rutina: Rutina | undefined; horario: HorarioMarcial }) {
  const enCurso = useEntrenoEnCurso()
  const navegar = useNavigate()
  const plan = usePlan(hoy())
  const hoyDia = diaConPlan(rutina, hoy(), plan)
  const prox = proximoDia(rutina, sumarDias(hoy(), 1))
  const [elegido, setElegido] = useState<DiaRutina | undefined>(undefined)
  const dia = elegido ?? hoyDia
  const aviso = useAvisoFatiga(dia, horario)
  const [suave, setSuave] = useState(true)

  async function empezar(d: DiaRutina | undefined) {
    await empezarEntreno(d, { quitarPiernaPesada: !!aviso && suave })
    navegar('/entreno')
  }

  if (enCurso)
    return (
      <Tarjeta titulo="Entreno en curso">
        <p className="mb-3 text-suave">{enCurso.nombre}</p>
        <Boton grande className="w-full" onClick={() => navegar('/entreno')}>Continuar entreno</Boton>
      </Tarjeta>
    )

  return (
    <>
      {dia ? (
        <Tarjeta titulo={elegido ? dia.nombre : `Hoy: ${dia.nombre}`}>
          <p className="mb-3 text-sm text-suave">{dia.enfoque}</p>
          {aviso && (
            <div className="mb-3 rounded-xl border border-aviso/40 bg-aviso/10 p-3 text-sm">
              <p>{aviso}</p>
              <label className="mt-2 flex min-h-11 items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[#ff4a1c]" checked={suave} onChange={(e) => setSuave(e.target.checked)} />
                Versión suave (−1 serie y RIR +1 en pierna pesada)
              </label>
            </div>
          )}
          <ol className="mb-4 flex flex-col">
            {dia.ejercicios.map((x, i) => (
              <li key={i} className="flex justify-between gap-2 border-b border-borde py-2 last:border-0">
                <span>{ejercicio(x.ejercicioId).nombre}</span>
                <span className="num shrink-0 text-suave">{x.series}×{x.repsMin}–{x.repsMax}</span>
              </li>
            ))}
          </ol>
          <Boton grande className="w-full" onClick={() => empezar(dia)}>Empezar entreno</Boton>
        </Tarjeta>
      ) : plan.gymOmitido ? (
        <Tarjeta titulo="Hoy te saltas el gimnasio">
          <p className="mb-3 text-suave">{plan.movidoA ? `Lo has movido al ${fechaLarga(plan.movidoA).toLowerCase()}.` : 'Lo has quitado del plan de hoy.'}</p>
          <Boton variante="secundario" className="w-full" onClick={() => deshacerMover(hoy())}>Al final sí voy hoy</Boton>
        </Tarjeta>
      ) : (
        <Tarjeta titulo="Hoy no toca gimnasio">
          <p className="text-suave">
            {prox ? <>Próximo: <b className="text-texto">{prox.dia.nombre}</b> el {DIAS[prox.dia.diaSemana].toLowerCase()}.</> : 'Configura tus días en Perfil.'}
          </p>
        </Tarjeta>
      )}
      {rutina && rutina.dias.length > 0 && (
        <Tarjeta titulo="¿Otro entreno?">
          <div className="grid grid-cols-2 gap-2">
            {rutina.dias.filter((d) => d.id !== dia?.id).map((d) => (
              <Boton key={d.id} variante="secundario" onClick={() => setElegido(d)}>{d.nombre}</Boton>
            ))}
            <Boton variante="secundario" onClick={() => empezar(undefined)}>Entreno libre</Boton>
          </div>
        </Tarjeta>
      )}
      {!rutina && <Vacio>Generando tu rutina…</Vacio>}
    </>
  )
}
