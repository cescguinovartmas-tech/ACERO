import { useState } from 'react'
import { aFecha, DIAS_CORTO, diaSemana, hoy, nombreMes } from '../lib/fechas'

export type Marca = 'ok' | 'falta' | 'previsto' | 'acento'
const COLOR: Record<Marca, string> = {
  ok: 'bg-ok text-black font-semibold',
  falta: 'bg-peligro/25 text-peligro',
  previsto: 'border border-borde text-texto',
  acento: 'bg-acento text-black font-semibold',
}

/** Calendario mensual con días marcados */
export function Calendario({ marcas, onDia }: { marcas: Record<string, Marca>; onDia?: (f: string) => void }) {
  const ref = new Date()
  const [mes, setMes] = useState({ y: ref.getFullYear(), m: ref.getMonth() })
  const primero = aFecha(new Date(mes.y, mes.m, 1))
  const dias = new Date(mes.y, mes.m + 1, 0).getDate()
  const huecos = diaSemana(primero)
  const h = hoy()
  const mover = (n: number) => setMes(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }))
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button className="h-11 w-11 text-2xl text-suave" onClick={() => mover(-1)} aria-label="Mes anterior">‹</button>
        <span className="font-display text-lg font-semibold capitalize">{nombreMes(mes.m)} {mes.y}</span>
        <button className="h-11 w-11 text-2xl text-suave" onClick={() => mover(1)} aria-label="Mes siguiente">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DIAS_CORTO.map((d) => <span key={d} className="text-xs text-suave">{d}</span>)}
        {Array.from({ length: huecos }, (_, i) => <span key={`h${i}`} />)}
        {Array.from({ length: dias }, (_, i) => {
          const f = aFecha(new Date(mes.y, mes.m, i + 1))
          const marca = marcas[f]
          return (
            <button
              key={f}
              onClick={() => onDia?.(f)}
              className={`num flex aspect-square items-center justify-center rounded-lg text-sm ${marca ? COLOR[marca] : 'text-suave'} ${f === h ? 'ring-2 ring-acento/70' : ''}`}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
