import { useState } from 'react'
import { Modal, claseInput } from '../../ui'
import { EJERCICIOS, NOMBRE_GRUPO, type Grupo } from './ejercicios'

const quitarTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function SelectorEjercicio({ abierto, onCerrar, onElegir }: { abierto: boolean; onCerrar: () => void; onElegir: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [grupo, setGrupo] = useState<Grupo | null>(null)
  const lista = EJERCICIOS.filter((e) => (!grupo || e.grupo === grupo) && (!q || quitarTildes(e.nombre).includes(quitarTildes(q))))
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Añadir ejercicio">
      <input className={claseInput} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="my-3 flex gap-2 overflow-x-auto pb-1">
        <Chip activo={!grupo} onClick={() => setGrupo(null)}>Todos</Chip>
        {(Object.keys(NOMBRE_GRUPO) as Grupo[]).map((g) => (
          <Chip key={g} activo={grupo === g} onClick={() => setGrupo(g)}>{NOMBRE_GRUPO[g]}</Chip>
        ))}
      </div>
      <div className="flex flex-col">
        {lista.map((e) => (
          <button
            key={e.id}
            onClick={() => {
              onElegir(e.id)
              onCerrar()
            }}
            className="flex min-h-13 items-center justify-between border-b border-borde py-3 text-left"
          >
            <span>{e.nombre}</span>
            <span className="text-sm text-suave">{NOMBRE_GRUPO[e.grupo]}</span>
          </button>
        ))}
      </div>
    </Modal>
  )
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: string }) {
  return (
    <button onClick={onClick} className={`min-h-10 shrink-0 rounded-full border px-3 text-sm ${activo ? 'border-acento bg-acento/15 text-acento' : 'border-borde text-suave'}`}>
      {children}
    </button>
  )
}
