import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { HorarioMarcial } from '../../db/types'
import { Boton, Modal } from '../../ui'
import { diaSemana, fechaLarga, hoy } from '../../lib/fechas'
import { CheckAsistencia } from '../artes-marciales/CheckAsistencia'
import { borrarSesion, guardarSesion, useSesion } from '../artes-marciales/datos'
import { NOMBRE_DISCIPLINA } from '../artes-marciales/horario'
import { empezarEntreno, useEntrenoEnCurso, useEntrenos } from '../gimnasio/datos'
import type { Rutina } from '../gimnasio/tipos'
import { cambiarPlan, deshacerMover, diaConPlan, diasParaMover, moverGym, usePlan } from './plan'

function Fila({ icono, titulo, estado, children }: { icono: string; titulo: string; estado?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="border-b border-borde py-3 last:border-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-lg font-medium"><span aria-hidden>{icono}</span>{titulo}</span>
        {estado}
      </div>
      {children}
    </div>
  )
}

/** Plan del día: qué te toca y qué vas a saltarte. Todo se recalcula al momento. */
export function PlanDelDia({ horario, rutina, resumenMenu }: { horario: HorarioMarcial; rutina: Rutina | undefined; resumenMenu: React.ReactNode }) {
  const h = hoy()
  const plan = usePlan(h)
  const sesion = useSesion(h)
  const enCurso = useEntrenoEnCurso()
  const entrenos = useEntrenos()
  const navegar = useNavigate()
  const [mover, setMover] = useState(false)
  const [registrar, setRegistrar] = useState(false)
  const disciplina = horario[diaSemana(h)]
  const dia = diaConPlan(rutina, h, plan)
  const diaOriginal = rutina?.dias.find((d) => d.diaSemana === diaSemana(h))
  const gymHecho = entrenos.some((e) => e.fecha === h)
  const revisado = plan.revisado

  return (
    <section className="tarjeta relative overflow-hidden rounded-3xl !border-acento/30 p-4">
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-acento/20 blur-3xl" />
      <h2 className="relative font-display text-[28px] font-extrabold uppercase italic leading-none tracking-tight">{revisado ? 'Plan de hoy' : 'Buenos días'}</h2>
      {!revisado && <p className="text-suave">¿Vas a fallar a algo hoy? Toca "Hoy no voy" y lo recalculo todo.</p>}

      {(disciplina || sesion) && (
        <Fila icono="🥊" titulo={NOMBRE_DISCIPLINA[sesion?.disciplina ?? disciplina!]}
          estado={sesion ? <span className={sesion.asistio ? 'text-ok' : 'text-peligro'}>{sesion.asistio ? '✓ Hecho' : '✗ No vas'}</span> : null}>
          {!sesion ? (
            <div className="grid grid-cols-2 gap-2">
              <Boton variante="peligro" onClick={() => guardarSesion({ fecha: h, disciplina: disciplina!, asistio: false })}>Hoy no voy</Boton>
              <Boton variante="secundario" onClick={() => setRegistrar(true)}>Ya he ido</Boton>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Boton variante="fantasma" onClick={() => borrarSesion(h)}>Deshacer</Boton>
              <Boton variante="secundario" onClick={() => setRegistrar(true)}>{sesion.asistio ? 'Detalles' : 'Al final fui'}</Boton>
            </div>
          )}
        </Fila>
      )}

      {(dia || plan.gymOmitido) && (
        <Fila icono="🏋️" titulo={dia ? `Gimnasio · ${dia.nombre}` : `Gimnasio · ${diaOriginal?.nombre ?? ''}`}
          estado={gymHecho ? <span className="text-ok">✓ Hecho</span> : plan.gymOmitido ? <span className="text-peligro">✗ {plan.movidoA ? `Movido al ${fechaLarga(plan.movidoA).split(' ')[0].toLowerCase()}` : 'Saltado'}</span> : plan.gymExtra ? <span className="text-acento">Movido a hoy</span> : null}>
          {!gymHecho && (plan.gymOmitido ? (
            <Boton variante="fantasma" className="w-full" onClick={() => deshacerMover(h)}>Al final sí voy</Boton>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Boton variante="peligro" onClick={() => setMover(true)}>Hoy no voy</Boton>
              <Boton onClick={async () => { if (!enCurso) await empezarEntreno(dia); navegar('/entreno') }}>{enCurso ? 'Continuar' : 'Empezar'}</Boton>
            </div>
          ))}
        </Fila>
      )}

      {!disciplina && !sesion && !dia && !plan.gymOmitido && <p className="py-3 text-suave">Hoy es día de descanso. Recuperar también es entrenar.</p>}

      <Fila icono="🍽️" titulo="Comidas">{resumenMenu}</Fila>

      {!revisado && <Boton grande variante="ok" className="mt-2 w-full" onClick={() => cambiarPlan(h, { revisado: true })}>Todo en marcha</Boton>}

      <Modal abierto={mover} onCerrar={() => setMover(false)} titulo="¿Movemos el entreno?">
        <p className="mb-3 text-suave">Hoy no vas al gimnasio. Puedes pasar <b className="text-texto">{dia?.nombre}</b> a otro día libre o saltarlo esta semana. Las calorías de hoy bajan solas.</p>
        <div className="flex flex-col gap-2">
          {diasParaMover(rutina, h).map((f) => {
            const m = horario[diaSemana(f)]
            return (
              <Boton key={f} variante="secundario" onClick={async () => { await moverGym(h, f, dia!.id); setMover(false) }}>
                Al {fechaLarga(f).toLowerCase()}{m ? ` (con ${NOMBRE_DISCIPLINA[m].toLowerCase()})` : ''}
              </Boton>
            )
          })}
          <Boton variante="peligro" onClick={async () => { await moverGym(h, null, dia!.id); setMover(false) }}>Saltarlo esta semana</Boton>
        </div>
      </Modal>
      <Modal abierto={registrar} onCerrar={() => setRegistrar(false)} titulo="Artes marciales">
        <CheckAsistencia horario={horario} />
      </Modal>
    </section>
  )
}
