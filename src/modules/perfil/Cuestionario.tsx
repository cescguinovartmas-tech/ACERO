import { useState } from 'react'
import type { Perfil } from '../../db/types'
import { Boton } from '../../ui'
import { LogoA } from '../../ui/Logo'
import { hoy } from '../../lib/fechas'
import { guardarPerfil, registrarPeso } from './datos'
import { SeccionComida, SeccionDatos, SeccionGimnasio, SeccionObjetivo, validar, type Borrador } from './secciones'

const PASOS = [
  { titulo: 'Tus datos', texto: 'Para calcular tu gasto calórico.', C: SeccionDatos },
  { titulo: 'Tu objetivo', texto: 'Menús, calorías y rutinas se adaptan a esto.', C: SeccionObjetivo },
  { titulo: 'Gimnasio', texto: 'Los días de boxeo y muay thai ya están cargados; se tendrán en cuenta.', C: SeccionGimnasio },
  { titulo: 'Comida', texto: 'Nunca te propondré lo que marques aquí.', C: SeccionComida },
]

export function Cuestionario() {
  const [paso, setPaso] = useState(-1)
  const [p, setP] = useState<Borrador>({ actividadDiaria: 'ligera', duracionSesionMin: 60, material: 'gimnasio', tiempoCocinaMin: 20, noMeGusta: [], alergias: [], diasGym: [] })
  const [error, setError] = useState<string | null>(null)
  const set = (c: Borrador) => {
    setP((x) => ({ ...x, ...c }))
    setError(null)
  }

  if (paso < 0)
    return (
      <div className="flex min-h-full flex-col justify-between px-6" style={{ paddingTop: 'max(env(safe-area-inset-top), 48px)', paddingBottom: 'max(env(safe-area-inset-bottom), 32px)' }}>
        <div className="mt-[12vh]">
          <LogoA size={84} className="mb-6 drop-shadow-[0_16px_32px_rgba(255,74,28,.35)]" />
          <h1 className="font-display text-8xl font-extrabold uppercase italic leading-none tracking-tight">Airon</h1>
          <p className="mt-4 max-w-xs text-lg text-suave">Alimentación, artes marciales y gimnasio, organizados según el físico que buscas.</p>
        </div>
        <div>
          <p className="mb-3 text-sm text-suave">4 preguntas rápidas. Podrás cambiarlo todo después.</p>
          <Boton grande className="w-full" onClick={() => setPaso(0)}>Empezar</Boton>
        </div>
      </div>
    )

  const { titulo, texto, C } = PASOS[paso]
  const ultimo = paso === PASOS.length - 1

  async function siguiente() {
    const e = validar(p, paso)
    if (e) return setError(e)
    if (!ultimo) {
      setPaso(paso + 1)
      window.scrollTo(0, 0)
      return
    }
    const perfil = { ...p, creado: new Date().toISOString() } as Perfil
    await registrarPeso(perfil.pesoKg, hoy())
    await guardarPerfil(perfil)
  }

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-4" style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)' }}>
      <div className="mb-5 flex gap-1.5">
        {PASOS.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= paso ? 'bg-acento' : 'bg-placa-2'}`} />
        ))}
      </div>
      <p className="text-sm text-suave">Paso {paso + 1} de {PASOS.length}</p>
      <h1 className="font-display text-[44px] font-extrabold uppercase italic leading-none tracking-tight">{titulo}</h1>
      <p className="mb-5 text-suave">{texto}</p>
      <div className="flex-1 pb-32">
        <C p={p} set={set} />
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t border-borde bg-fondo/95 px-4 pt-3 backdrop-blur" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}>
        <div className="mx-auto max-w-xl">
          {error && <p className="mb-2 text-center text-sm text-peligro">{error}</p>}
          <div className="flex gap-2">
            <Boton variante="secundario" grande onClick={() => setPaso(paso - 1)} className="w-28">Atrás</Boton>
            <Boton grande className="flex-1" onClick={siguiente}>{ultimo ? 'Terminar' : 'Siguiente'}</Boton>
          </div>
        </div>
      </div>
    </div>
  )
}
