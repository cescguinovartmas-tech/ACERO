import { useState } from 'react'
import { Boton } from '../../ui'
import { cantidadTexto, NOMBRE_SLOT, RECETA, type ComidaMenu } from './generador'

export function MacrosLinea({ m }: { m: { kcal: number; proteina: number; carbohidratos: number; grasas: number } }) {
  return (
    <p className="num text-sm text-suave">
      <b className="text-acento">{m.kcal} kcal</b> · P {m.proteina} g · C {m.carbohidratos} g · G {m.grasas} g
    </p>
  )
}

export function TarjetaComida({ c, favorito, onAprobar, onCambiar, onFavorito, onComida, onQuitar }: {
  c: ComidaMenu
  favorito: boolean
  onAprobar: () => void
  onCambiar: () => void
  onFavorito: () => void
  onComida: (v: boolean | null) => void
  onQuitar?: () => void
}) {
  const [abierta, setAbierta] = useState(false)
  const r = RECETA.get(c.recetaId)
  if (!r) return null
  const borde = c.comida === true ? '!border-ok/45' : c.comida === false ? '!border-peligro/35 opacity-70' : c.estado === 'aprobada' ? '!border-acento/35' : ''
  return (
    <section className={`tarjeta rounded-3xl p-4 ${borde}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-wide text-suave">
            {NOMBRE_SLOT[c.slot]} · {r.minutos} min {c.estado === 'aprobada' && <span className="text-acento">· ✓ aprobada</span>}
          </p>
          <h3 className="text-lg font-semibold leading-snug">{r.nombre}</h3>
          <MacrosLinea m={c.macros} />
        </div>
        <button onClick={onFavorito} className={`h-11 w-11 shrink-0 text-2xl ${favorito ? 'text-aviso' : 'text-suave'}`} aria-label="Favorito">{favorito ? '★' : '☆'}</button>
      </div>

      <button className="mt-2 min-h-10 text-sm font-medium text-acento" onClick={() => setAbierta(!abierta)}>{abierta ? 'Ocultar receta' : 'Ver ingredientes y pasos'}</button>
      {abierta && (
        <div className="mt-1 rounded-xl bg-placa-2 p-3 text-sm">
          <ul className="mb-2 list-disc pl-5">
            {c.ingredientes.map((i) => <li key={i.id}>{cantidadTexto(i.id, i.g)}</li>)}
          </ul>
          <ol className="list-decimal pl-5 text-suave">
            {r.pasos.map((p, i) => <li key={i}>{p}</li>)}
          </ol>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        {c.estado === 'propuesta' ? (
          <Boton variante="ok" className="whitespace-nowrap px-2 text-[15px]" onClick={onAprobar}>✅ Me parece bien</Boton>
        ) : (
          <div className="grid grid-cols-2 gap-1">
            <button onClick={() => onComida(c.comida === true ? null : true)} className={`min-h-11 rounded-xl border text-sm ${c.comida === true ? 'border-ok bg-ok text-black font-semibold' : 'border-borde text-suave'}`}>Comida</button>
            <button onClick={() => onComida(c.comida === false ? null : false)} className={`min-h-11 rounded-xl border text-sm ${c.comida === false ? 'border-peligro bg-peligro/20 text-peligro' : 'border-borde text-suave'}`}>No comida</button>
          </div>
        )}
        <Boton variante="secundario" onClick={onCambiar} disabled={c.comida === true}>🔄 Cambiar</Boton>
      </div>
      {onQuitar && <button className="mt-2 min-h-10 w-full text-sm text-suave" onClick={onQuitar}>Quitar snack</button>}
    </section>
  )
}
