import { useState } from 'react'
import { claseInput } from '.'

/** Lista editable de textos con sugerencias de un toque */
export function ListaChips({ valores, onCambio, sugerencias = [], placeholder }: { valores: string[]; onCambio: (v: string[]) => void; sugerencias?: string[]; placeholder?: string }) {
  const [texto, setTexto] = useState('')
  const tiene = (v: string) => valores.some((x) => x.toLowerCase() === v.toLowerCase())
  const anadir = (v: string) => {
    const t = v.trim()
    if (t && !tiene(t)) onCambio([...valores, t])
    setTexto('')
  }
  const libres = sugerencias.filter((s) => !tiene(s))
  return (
    <div>
      {valores.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {valores.map((v) => (
            <button key={v} type="button" onClick={() => onCambio(valores.filter((x) => x !== v))} className="min-h-10 rounded-full bg-acento/15 px-3 text-sm text-acento">
              {v} <span aria-hidden>×</span>
            </button>
          ))}
        </div>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          anadir(texto)
        }}
      >
        <input className={claseInput} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={placeholder} />
        <button className="min-h-12 rounded-xl border border-borde bg-placa-2 px-4 text-xl" aria-label="Añadir">+</button>
      </form>
      {libres.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {libres.map((s) => (
            <button key={s} type="button" onClick={() => anadir(s)} className="min-h-10 rounded-full border border-borde px-3 text-sm text-suave">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
