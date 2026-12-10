import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { impacto, toque } from '../lib/feedback'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'ok'

const estilos: Record<Variante, string> = {
  primario: 'fuego text-white font-semibold',
  secundario: 'metal border border-white/[.07] text-texto',
  fantasma: 'bg-transparent text-suave active:text-texto',
  peligro: 'bg-peligro/12 text-peligro border border-peligro/35',
  ok: 'bg-ok/12 text-ok border border-ok/35',
}

export function Boton({
  variante = 'primario',
  grande,
  className = '',
  onClick,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; grande?: boolean }) {
  return (
    <button
      {...p}
      onClick={(e) => {
        if (variante === 'primario' || variante === 'ok') impacto()
        else toque()
        onClick?.(e)
      }}
      className={`pulsable inline-flex items-center justify-center gap-2 rounded-2xl px-4 select-none disabled:pointer-events-none disabled:opacity-40
        ${grande ? 'min-h-14 text-lg' : 'min-h-11'} ${estilos[variante]} ${className}`}
    />
  )
}

export function Tarjeta({ children, className = '', titulo, accion }: { children: ReactNode; className?: string; titulo?: ReactNode; accion?: ReactNode }) {
  return (
    <section className={`tarjeta rounded-3xl p-4 ${className}`}>
      {(titulo || accion) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {titulo && <h2 className="font-display text-[22px] font-bold leading-tight tracking-wide">{titulo}</h2>}
          {accion}
        </div>
      )}
      {children}
    </section>
  )
}

/** Página con título grande que se compacta en una barra translúcida al hacer scroll (como las apps de iOS) */
export function Pagina({ titulo, subtitulo, children, derecha }: { titulo: string; subtitulo?: ReactNode; children: ReactNode; derecha?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [compacto, setCompacto] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setCompacto(!e.isIntersecting), { rootMargin: '-40px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <>
      <div
        className={`fixed inset-x-0 top-0 z-30 border-b transition-all duration-200 ${compacto ? 'border-white/[.06] bg-fondo/80 opacity-100 backdrop-blur-xl' : 'pointer-events-none border-transparent opacity-0'}`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <p className="py-3 text-center font-display text-lg font-bold uppercase tracking-wide">{titulo}</p>
      </div>
      <div className="mx-auto w-full max-w-xl px-4 pb-8" style={{ paddingTop: 'max(env(safe-area-inset-top), 16px)' }}>
        <header className="mb-5 flex items-end justify-between gap-3 pt-3">
          <div>
            <h1 ref={ref} className="font-display text-[44px] font-extrabold uppercase italic leading-none tracking-tight">{titulo}</h1>
            {subtitulo && <p className="mt-1.5 text-suave">{subtitulo}</p>}
          </div>
          {derecha}
        </header>
        <div className="flex flex-col gap-4">{children}</div>
      </div>
    </>
  )
}

export function Barra({ etiqueta, valor, objetivo, unidad }: { etiqueta: string; valor: number; objetivo: number; unidad: string }) {
  const pct = objetivo > 0 ? Math.min(100, (valor / objetivo) * 100) : 0
  const pasado = valor > objetivo * 1.08
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-suave">{etiqueta}</span>
        <span className="num">
          <b className="text-texto">{Math.round(valor)}</b>
          <span className="text-suave"> / {Math.round(objetivo)} {unidad}</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[.06]">
        <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${pasado ? 'bg-aviso' : 'bg-gradient-to-r from-acento to-acento-2'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

/** Anillo de progreso */
export function Anillo({ valor, objetivo, tam = 132, grosor = 12, children, color = 'url(#anillo-fuego)' }: { valor: number; objetivo: number; tam?: number; grosor?: number; children?: ReactNode; color?: string }) {
  const r = (tam - grosor) / 2
  const c = 2 * Math.PI * r
  const pct = objetivo > 0 ? Math.min(1, valor / objetivo) : 0
  return (
    <div className="relative" style={{ width: tam, height: tam }}>
      <svg width={tam} height={tam} className="-rotate-90">
        <defs>
          <linearGradient id="anillo-fuego" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a3d" /><stop offset="1" stopColor="#ff3214" /></linearGradient>
        </defs>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={grosor} />
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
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
            onClick={() => { toque(); onCambio(o.valor) }}
            className={`pulsable min-h-12 rounded-2xl border px-3 py-2 text-left ${
              activo ? 'border-acento/80 bg-acento/12 text-texto shadow-[0_0_0_3px_rgba(255,74,28,.12)]' : 'border-white/[.07] bg-placa-2 text-suave'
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
  'w-full min-h-12 rounded-2xl border border-white/[.08] bg-placa-2 px-3 text-texto outline-none transition focus:border-acento focus:shadow-[0_0_0_3px_rgba(255,74,28,.15)]'

/** Hoja inferior estilo iOS */
export function Modal({ abierto, onCerrar, titulo, children }: { abierto: boolean; onCerrar: () => void; titulo: string; children: ReactNode }) {
  if (!abierto) return null
  return (
    <div className="fixed inset-0 z-50 flex animate-velo items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center" onClick={onCerrar}>
      <div
        className="tarjeta max-h-[90vh] w-full max-w-xl animate-hoja overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px]"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 20px)', background: '#141518' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto -mt-2 mb-3 h-1.5 w-10 rounded-full bg-white/15" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold uppercase italic tracking-tight">{titulo}</h2>
          <button onClick={onCerrar} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[.07] text-xl text-suave" aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Pestanas<T extends string>({ opciones, valor, onCambio }: { opciones: { valor: T; etiqueta: string }[]; valor: T; onCambio: (v: T) => void }) {
  const i = Math.max(0, opciones.findIndex((o) => o.valor === valor))
  return (
    <div className="relative flex rounded-2xl border border-white/[.06] bg-placa p-1">
      <div
        className="metal absolute inset-y-1 left-1 rounded-xl transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ width: `calc((100% - 8px) / ${opciones.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {opciones.map((o) => (
        <button
          key={o.valor}
          onClick={() => { toque(); onCambio(o.valor) }}
          className={`relative min-h-11 flex-1 rounded-xl font-display font-bold uppercase transition-colors ${opciones.length > 3 ? 'text-[15px]' : 'text-lg tracking-wide'} ${
            valor === o.valor ? 'text-acento' : 'text-suave'
          }`}
        >
          {o.etiqueta}
        </button>
      ))}
    </div>
  )
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-3xl border border-dashed border-white/10 p-5 text-center text-suave">{children}</p>
}

/** Interruptor estilo iOS */
export function Interruptor({ activo, onCambio, etiqueta, detalle }: { activo: boolean; onCambio: (v: boolean) => void; etiqueta: string; detalle?: string }) {
  return (
    <button onClick={() => { toque(); onCambio(!activo) }} className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-white/[.06] py-2 text-left last:border-0">
      <span>
        <span className="block">{etiqueta}</span>
        {detalle && <span className="block text-sm text-suave">{detalle}</span>}
      </span>
      <span className={`relative h-8 w-13 shrink-0 rounded-full transition-colors ${activo ? 'bg-acento' : 'bg-white/15'}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${activo ? 'translate-x-6' : 'translate-x-1'}`} />
      </span>
    </button>
  )
}
