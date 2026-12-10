import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'ok'

const estilos: Record<Variante, string> = {
  primario: 'bg-acento text-black font-semibold active:bg-acento-2',
  secundario: 'metal border border-borde text-texto active:bg-placa-2',
  fantasma: 'bg-transparent text-suave active:text-texto',
  peligro: 'bg-peligro/15 text-peligro border border-peligro/40',
  ok: 'bg-ok/15 text-ok border border-ok/40',
}

export function Boton({
  variante = 'primario',
  grande,
  className = '',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; grande?: boolean }) {
  return (
    <button
      {...p}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 transition select-none disabled:opacity-40
        ${grande ? 'min-h-14 text-lg' : 'min-h-11'} ${estilos[variante]} ${className}`}
    />
  )
}

export function Tarjeta({ children, className = '', titulo, accion }: { children: ReactNode; className?: string; titulo?: ReactNode; accion?: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-borde bg-placa p-4 ${className}`}>
      {(titulo || accion) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {titulo && <h2 className="font-display text-xl font-semibold tracking-wide">{titulo}</h2>}
          {accion}
        </div>
      )}
      {children}
    </section>
  )
}

export function Pagina({ titulo, subtitulo, children, derecha }: { titulo: string; subtitulo?: ReactNode; children: ReactNode; derecha?: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pb-6" style={{ paddingTop: 'max(env(safe-area-inset-top), 16px)' }}>
      <header className="mb-4 flex items-end justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-wide">{titulo}</h1>
          {subtitulo && <p className="mt-1 text-suave">{subtitulo}</p>}
        </div>
        {derecha}
      </header>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  )
}

export function Barra({ etiqueta, valor, objetivo, unidad }: { etiqueta: string; valor: number; objetivo: number; unidad: string }) {
  const pct = objetivo > 0 ? Math.min(100, (valor / objetivo) * 100) : 0
  const pasado = valor > objetivo * 1.08
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-suave">{etiqueta}</span>
        <span className="num">
          <b className="text-texto">{Math.round(valor)}</b>
          <span className="text-suave"> / {Math.round(objetivo)} {unidad}</span>
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-placa-2">
        <div className={`h-full rounded-full ${pasado ? 'bg-aviso' : 'bg-acento'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

/** Selector de opciones en botones grandes (pocos toques) */
export function Opciones<T extends string | number>({
  opciones,
  valor,
  onCambio,
  columnas = 2,
}: {
  opciones: { valor: T; etiqueta: ReactNode; detalle?: string }[]
  valor: T | undefined
  onCambio: (v: T) => void
  columnas?: number
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0,1fr))` }}>
      {opciones.map((o) => {
        const activo = o.valor === valor
        return (
          <button
            key={String(o.valor)}
            type="button"
            onClick={() => onCambio(o.valor)}
            className={`min-h-12 rounded-xl border px-3 py-2 text-left transition ${
              activo ? 'border-acento bg-acento/15 text-texto' : 'border-borde bg-placa-2 text-suave'
            }`}
          >
            <span className="block font-medium">{o.etiqueta}</span>
            {o.detalle && <span className="block text-xs text-suave">{o.detalle}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Campo({ etiqueta, children, ayuda }: { etiqueta: string; children: ReactNode; ayuda?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-suave">{etiqueta}</span>
      {children}
      {ayuda && <span className="mt-1 block text-xs text-suave">{ayuda}</span>}
    </label>
  )
}

export const claseInput =
  'w-full min-h-12 rounded-xl border border-borde bg-placa-2 px-3 text-texto outline-none focus:border-acento'

export function Modal({ abierto, onCerrar, titulo, children }: { abierto: boolean; onCerrar: () => void; titulo: string; children: ReactNode }) {
  if (!abierto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onCerrar}>
      <div
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-borde bg-placa p-5 sm:rounded-3xl"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 20px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold uppercase tracking-wide">{titulo}</h2>
          <button onClick={onCerrar} className="h-11 w-11 rounded-full text-2xl text-suave" aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Pestanas<T extends string>({ opciones, valor, onCambio }: { opciones: { valor: T; etiqueta: string }[]; valor: T; onCambio: (v: T) => void }) {
  return (
    <div className="flex rounded-xl border border-borde bg-placa p-1">
      {opciones.map((o) => (
        <button
          key={o.valor}
          onClick={() => onCambio(o.valor)}
          className={`min-h-11 flex-1 rounded-lg font-display font-semibold uppercase ${opciones.length > 3 ? 'text-base' : 'text-lg tracking-wide'} ${
            valor === o.valor ? 'bg-placa-2 text-acento shadow' : 'text-suave'
          }`}
        >
          {o.etiqueta}
        </button>
      ))}
    </div>
  )
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-borde p-4 text-center text-suave">{children}</p>
}
