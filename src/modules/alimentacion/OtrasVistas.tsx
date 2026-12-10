import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { Perfil } from '../../db/types'
import { guardarAjuste, leerAjuste } from '../../db/db'
import { Boton, Modal, Tarjeta, Vacio } from '../../ui'
import { fechaCorta, fechaLarga, hoy, sumarDias } from '../../lib/fechas'
import { calcularObjetivoDia } from '../nutricion/calculos'
import { entrenoDelDia } from '../nutricion/entrenoDia'
import { ALIMENTO, ALIMENTOS, type Alimento } from './alimentos'
import { alternarFavorito, guardarMenu, menus, opcionesPara, recuperarReceta, SLOTS_BASE, useFavoritos, useMenus, useRechazadas } from './datos'
import { comidaConReceta, generarMenu, NOMBRE_SLOT, RECETA, reajustarMenu, sumarMacros, type Menu } from './generador'
import type { Slot } from './recetas'
import { MacrosLinea } from './TarjetaComida'

export function Favoritos({ fecha }: { fecha: string }) {
  const favoritos = useFavoritos()
  const rechazadas = useRechazadas()
  const [msg, setMsg] = useState('')
  async function usar(id: string, slot: Slot) {
    const m = await menus().get(fecha)
    if (!m) return
    const i = m.comidas.findIndex((c) => c.slot === slot)
    const nueva = comidaConReceta(m, slot, id)
    const comidas = i >= 0 ? m.comidas.map((c, j) => (j === i ? nueva : c)) : [...m.comidas, nueva]
    await guardarMenu(reajustarMenu({ ...m, comidas }, m.objetivo))
    setMsg(`Añadido a ${NOMBRE_SLOT[slot].toLowerCase()} de ${fecha === hoy() ? 'hoy' : fechaCorta(fecha)}.`)
  }
  return (
    <>
      {msg && <p className="rounded-xl bg-ok/15 p-3 text-ok">{msg}</p>}
      {!favoritos.length && <Vacio>Marca platos con ☆ en el menú para tenerlos aquí y repetirlos cuando quieras.</Vacio>}
      {favoritos.map((id) => {
        const r = RECETA.get(id)
        if (!r) return null
        return (
          <Tarjeta key={id} titulo={r.nombre} accion={<button className="h-11 w-11 text-2xl text-aviso" onClick={() => alternarFavorito(id)}>★</button>}>
            <p className="mb-2 text-sm text-suave">{r.minutos} min · {r.slots.map((s) => NOMBRE_SLOT[s]).join(', ')}</p>
            <div className="flex flex-wrap gap-2">
              {r.slots.map((s) => <Boton key={s} variante="secundario" onClick={() => usar(id, s)}>Usar en {NOMBRE_SLOT[s].toLowerCase()}</Boton>)}
            </div>
          </Tarjeta>
        )
      })}
      {rechazadas.length > 0 && (
        <Tarjeta titulo="Platos rechazados">
          {rechazadas.map((id) => (
            <div key={id} className="flex items-center justify-between border-b border-borde py-2 last:border-0">
              <span>{RECETA.get(id)?.nombre ?? id}</span>
              <button className="min-h-11 px-2 text-sm text-acento" onClick={() => recuperarReceta(id)}>Recuperar</button>
            </div>
          ))}
        </Tarjeta>
      )}
    </>
  )
}

export function Historial() {
  const lista = useMenus()
  const [sel, setSel] = useState<Menu | null>(null)
  const pasados = lista.filter((m) => m.fecha <= hoy())
  if (!pasados.length) return <Vacio>Aquí aparecerán tus menús de días anteriores.</Vacio>
  return (
    <>
      <Tarjeta titulo="Historial de menús">
        {pasados.map((m) => {
          const comido = sumarMacros(m.comidas.filter((c) => c.comida === true).map((c) => c.macros))
          const n = m.comidas.filter((c) => c.comida === true).length
          return (
            <button key={m.fecha} onClick={() => setSel(m)} className="flex w-full items-center justify-between gap-2 border-b border-borde py-3 text-left last:border-0">
              <span>
                <span className="block font-medium">{fechaLarga(m.fecha)}</span>
                <span className="text-sm text-suave">{n}/{m.comidas.length} comidas hechas{m.aceptado ? ' · aceptado' : ''}</span>
              </span>
              <span className="num text-right text-sm"><b>{comido.kcal}</b><span className="text-suave"> / {m.objetivo.kcal} kcal</span></span>
            </button>
          )
        })}
      </Tarjeta>
      <Modal abierto={!!sel} onCerrar={() => setSel(null)} titulo={sel ? fechaCorta(sel.fecha) : ''}>
        {sel?.comidas.map((c, i) => (
          <div key={i} className="border-b border-borde py-2 last:border-0">
            <p className="text-sm text-suave">{NOMBRE_SLOT[c.slot]} {c.comida === true ? '· ✓ comida' : c.comida === false ? '· ✗ no comida' : ''}</p>
            <p className="font-medium">{RECETA.get(c.recetaId)?.nombre}</p>
            <MacrosLinea m={c.macros} />
          </div>
        ))}
      </Modal>
    </>
  )
}

export function ListaCompra({ perfil, peso }: { perfil: Perfil; peso: number }) {
  const [dias, setDias] = useState(7)
  const [planificando, setPlanificando] = useState(false)
  const desde = hoy()
  const hasta = sumarDias(desde, dias - 1)
  const lista = useLiveQuery(() => menus().where('fecha').between(desde, hasta, true, true).toArray(), [desde, hasta], [] as Menu[])
  const marcados = useLiveQuery(async () => (await leerAjuste<string[]>('compraMarcados')) ?? [], [], [] as string[])

  const total = new Map<string, number>()
  for (const m of lista) for (const c of m.comidas) if (c.comida === null && (m.aceptado || c.estado === 'aprobada' || m.fecha > desde)) for (const i of c.ingredientes) total.set(i.id, (total.get(i.id) ?? 0) + i.g)
  const porSeccion = new Map<Alimento['seccion'], [Alimento, number][]>()
  for (const [id, g] of total) {
    const a = ALIMENTO.get(id)!
    porSeccion.set(a.seccion, [...(porSeccion.get(a.seccion) ?? []), [a, g]])
  }
  const secciones = [...new Set(ALIMENTOS.map((a) => a.seccion))].filter((s) => porSeccion.has(s))
  const faltan = dias - lista.length

  async function planificar() {
    setPlanificando(true)
    for (let i = 0; i < dias; i++) {
      const f = sumarDias(desde, i)
      if (await menus().get(f)) continue
      const objetivo = calcularObjetivoDia(perfil, peso, await entrenoDelDia(f))
      await guardarMenu(generarMenu(f, await opcionesPara(perfil, objetivo, f, SLOTS_BASE)))
    }
    setPlanificando(false)
  }
  const marcar = (id: string) => guardarAjuste('compraMarcados', marcados.includes(id) ? marcados.filter((x) => x !== id) : [...marcados, id])

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {[1, 3, 7].map((n) => (
          <button key={n} onClick={() => setDias(n)} className={`min-h-11 rounded-xl border ${dias === n ? 'border-acento bg-acento/15' : 'border-borde text-suave'}`}>{n === 1 ? 'Hoy' : `${n} días`}</button>
        ))}
      </div>
      {faltan > 0 && (
        <div className="rounded-2xl border border-borde bg-placa p-4">
          <p className="mb-3 text-suave">Hay {faltan} día{faltan > 1 ? 's' : ''} sin menú en este periodo. Genera los menús para incluirlos en la lista (luego podrás cambiarlos).</p>
          <Boton className="w-full" disabled={planificando} onClick={planificar}>{planificando ? 'Generando…' : 'Planificar menús'}</Boton>
        </div>
      )}
      {!secciones.length && <Vacio>Acepta tu menú para generar la lista de la compra.</Vacio>}
      {secciones.map((s) => (
        <Tarjeta key={s} titulo={s}>
          {porSeccion.get(s)!.sort((a, b) => a[0].nombre.localeCompare(b[0].nombre)).map(([a, g]) => {
            const hecho = marcados.includes(a.id)
            return (
              <button key={a.id} onClick={() => marcar(a.id)} className="flex min-h-12 w-full items-center gap-3 border-b border-borde text-left last:border-0">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${hecho ? 'border-ok bg-ok text-black' : 'border-borde'}`}>{hecho ? '✓' : ''}</span>
                <span className={`flex-1 ${hecho ? 'text-suave line-through' : ''}`}>{a.nombre}</span>
                <span className="num text-sm text-suave">{a.unidad && (a.unidad.entera || a.unidad.g >= 50) ? `${Math.ceil(g / a.unidad.g - 0.05)} ${Math.ceil(g / a.unidad.g - 0.05) > 1 ? a.unidad.pl : a.unidad.s}` : g >= 1000 ? `${(g / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg` : `${Math.round(g)} g`}</span>
              </button>
            )
          })}
        </Tarjeta>
      ))}
      {marcados.length > 0 && <Boton variante="fantasma" onClick={() => guardarAjuste('compraMarcados', [])}>Desmarcar todo</Boton>}
    </>
  )
}
