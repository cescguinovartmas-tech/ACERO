import { useEffect, useRef, useState } from 'react'
import type { Perfil } from '../../db/types'
import { Barra, Boton, Modal, Tarjeta, Vacio } from '../../ui'
import { fechaLarga, hoy, sumarDias } from '../../lib/fechas'
import { guardarPerfil } from '../perfil/datos'
import { NOMBRE_DISCIPLINA } from '../artes-marciales/horario'
import type { ObjetivoDia } from '../nutricion/calculos'
import type { EntrenoDia } from '../nutricion/calculos'
import { ALIMENTO } from './alimentos'
import { alternarFavorito, guardarMenu, opcionesPara, rechazarReceta, SLOTS_BASE, useFavoritos, useMenu } from './datos'
import { alternativa, comidaConReceta, generarMenu, ORDEN_SLOT, RECETA, reajustarMenu, recetaPermitida, sumarMacros, type Menu } from './generador'
import { RECETAS } from './recetas'
import { TarjetaComida } from './TarjetaComida'

type Objetivo = ObjetivoDia & { entreno: EntrenoDia }

export function textoTipoDia(o: Objetivo) {
  const partes: string[] = []
  if (o.entreno.marcial) partes.push(NOMBRE_DISCIPLINA[o.entreno.marcial.disciplina])
  if (o.entreno.gym) partes.push('gimnasio')
  return partes.length ? `Día de ${partes.join(' + ').toLowerCase()}` : 'Día de descanso'
}

export function VistaMenu({ perfil, objetivo, fecha, setFecha }: { perfil: Perfil; objetivo: Objetivo; fecha: string; setFecha: (f: string) => void }) {
  const menu = useMenu(fecha)
  const favoritos = useFavoritos()
  const [cambiando, setCambiando] = useState<number | null>(null)
  const [vistos, setVistos] = useState<string[]>([])
  const generando = useRef(false)

  async function nuevo(slots = SLOTS_BASE) {
    const o = await opcionesPara(perfil, objetivo, fecha, slots)
    await guardarMenu(generarMenu(fecha, o))
  }

  // Si no hay menú para hoy (o un día futuro), se propone uno automáticamente
  useEffect(() => {
    if (menu === null && fecha >= hoy() && !generando.current) {
      generando.current = true
      void nuevo().finally(() => (generando.current = false))
    }
  }, [menu, fecha]) // eslint-disable-line react-hooks/exhaustive-deps

  const desfase = menu ? Math.abs(menu.objetivo.kcal - objetivo.kcal) > 40 || Math.abs(menu.objetivo.proteina - objetivo.proteina) > 8 : false

  async function actualizar(m: Menu) { await guardarMenu(m) }
  const setComida = (i: number, c: Partial<Menu['comidas'][number]>) => menu && actualizar({ ...menu, comidas: menu.comidas.map((x, j) => (j === i ? { ...x, ...c } : x)) })

  async function cambiar(i: number) {
    if (!menu) return
    const o = await opcionesPara(perfil, menu.objetivo, fecha, menu.comidas.map((c) => c.slot))
    const actual = menu.comidas[i].recetaId
    const excluir = [...vistos, actual]
    let alt = alternativa(menu, i, o, excluir)
    if (!alt) { setVistos([]); alt = alternativa(menu, i, o, [actual]) }
    if (!alt) return
    setVistos([...excluir])
    await actualizar({ ...menu, aceptado: false, comidas: menu.comidas.map((x, j) => (j === i ? alt! : x)) })
  }

  const planeado = menu ? sumarMacros(menu.comidas.filter((c) => c.comida !== false).map((c) => c.macros)) : null
  const consumido = menu ? sumarMacros(menu.comidas.filter((c) => c.comida === true).map((c) => c.macros)) : null
  const tieneSnack = menu?.comidas.some((c) => c.slot === 'snack')

  return (
    <>
      <div className="flex items-center justify-between">
        <button className="h-11 w-11 text-2xl text-suave" onClick={() => setFecha(sumarDias(fecha, -1))} aria-label="Día anterior">‹</button>
        <div className="text-center">
          <p className="font-display text-xl font-semibold">{fecha === hoy() ? 'Hoy' : fechaLarga(fecha)}</p>
          <p className="text-sm text-suave">{textoTipoDia(objetivo)} · <b className="num whitespace-nowrap text-texto">{objetivo.kcal} kcal</b> · <span className="whitespace-nowrap">P {objetivo.proteina} g</span></p>
        </div>
        <button className="h-11 w-11 text-2xl text-suave" onClick={() => setFecha(sumarDias(fecha, 1))} aria-label="Día siguiente">›</button>
      </div>

      {menu && desfase && (
        <div className="rounded-2xl border border-aviso/40 bg-aviso/10 p-4">
          <p className="mb-3">Tu día ha cambiado: ahora te tocan <b className="num">{objetivo.kcal} kcal</b> (el menú se hizo para {menu.objetivo.kcal}). ¿Ajusto las cantidades de lo que te queda por comer?</p>
          <Boton className="w-full" onClick={() => actualizar(reajustarMenu(menu, objetivo))}>Ajustar cantidades</Boton>
        </div>
      )}

      {menu === null && fecha < hoy() && <Vacio>No hay menú guardado para este día.</Vacio>}
      {menu === undefined && null}

      {menu && [...menu.comidas].map((c, i) => ({ c, i })).sort((a, b) => ORDEN_SLOT.indexOf(a.c.slot) - ORDEN_SLOT.indexOf(b.c.slot)).map(({ c, i }) => (
        <TarjetaComida
          key={`${c.slot}-${i}`}
          c={c}
          favorito={favoritos.includes(c.recetaId)}
          onAprobar={() => setComida(i, { estado: 'aprobada' })}
          onCambiar={() => setCambiando(i)}
          onFavorito={() => alternarFavorito(c.recetaId)}
          onComida={(v) => setComida(i, { comida: v, estado: 'aprobada' })}
          onQuitar={c.slot === 'snack' ? () => actualizar(reajustarMenu({ ...menu, comidas: menu.comidas.filter((_, j) => j !== i) }, menu.objetivo)) : undefined}
        />
      ))}

      {menu && !tieneSnack && (
        <Boton variante="secundario" onClick={async () => {
          const rechazadas = (await opcionesPara(perfil, menu.objetivo, fecha, [])).rechazadas
          const cands = RECETAS.filter((r) => r.slots.includes('snack') && recetaPermitida(r, perfil, rechazadas))
          const r = cands[Math.floor(Math.random() * cands.length)] ?? RECETAS.find((x) => x.slots.includes('snack'))!
          const conSnack = { ...menu, comidas: [...menu.comidas, comidaConReceta(menu, 'snack', r.id)] }
          await actualizar(reajustarMenu(conSnack, menu.objetivo))
        }}>+ Añadir snack antes o después de entrenar</Boton>
      )}

      {menu && planeado && consumido && (
        <Tarjeta titulo="Total del día">
          <div className="flex flex-col gap-3">
            <Barra etiqueta="Calorías" valor={planeado.kcal} objetivo={objetivo.kcal} unidad="kcal" />
            <Barra etiqueta="Proteína" valor={planeado.proteina} objetivo={objetivo.proteina} unidad="g" />
            <Barra etiqueta="Carbohidratos" valor={planeado.carbohidratos} objetivo={objetivo.carbohidratos} unidad="g" />
            <Barra etiqueta="Grasas" valor={planeado.grasas} objetivo={objetivo.grasas} unidad="g" />
          </div>
          <p className="mt-3 text-sm text-suave">Ya comido: <b className="num text-texto">{consumido.kcal} kcal</b> y <b className="num text-texto">{consumido.proteina} g</b> de proteína.</p>
        </Tarjeta>
      )}

      {menu && (
        <div className="grid grid-cols-2 gap-2">
          <Boton grande variante="ok" disabled={menu.aceptado} onClick={() => actualizar({ ...menu, aceptado: true, comidas: menu.comidas.map((c) => ({ ...c, estado: 'aprobada' })) })}>
            {menu.aceptado ? 'Menú aceptado' : 'Aceptar menú'}
          </Boton>
          <Boton grande variante="secundario" onClick={() => nuevo(menu.comidas.map((c) => c.slot))}>Generar otro</Boton>
        </div>
      )}

      {menu && cambiando !== null && menu.comidas[cambiando] && (
        <ModalCambiar
          recetaId={menu.comidas[cambiando].recetaId}
          onCerrar={() => setCambiando(null)}
          onMotivo={async (motivo, alimento) => {
            const id = menu.comidas[cambiando].recetaId
            if (motivo === 'plato') await rechazarReceta(id)
            if (motivo === 'alimento' && alimento) {
              const nuevoPerfil = { ...perfil, noMeGusta: [...perfil.noMeGusta, alimento] }
              await guardarPerfil(nuevoPerfil)
              // Cambia este plato y cualquier otro del menú que lleve ese alimento
              const rech = (await opcionesPara(nuevoPerfil, menu.objetivo, fecha, [])).rechazadas
              const o = await opcionesPara(nuevoPerfil, menu.objetivo, fecha, menu.comidas.map((c) => c.slot))
              let m = menu
              for (let j = 0; j < m.comidas.length; j++) {
                const c = m.comidas[j]
                if (c.comida === true || recetaPermitida(RECETA.get(c.recetaId)!, { ...nuevoPerfil, tiempoCocinaMin: 99 }, rech)) continue
                const alt = alternativa(m, j, o, [c.recetaId])
                if (alt) m = { ...m, aceptado: false, comidas: m.comidas.map((x, k) => (k === j ? alt : x)) }
              }
              await actualizar(m)
            } else await cambiar(cambiando)
            setCambiando(null)
          }}
        />
      )}
    </>
  )
}

function ModalCambiar({ recetaId, onCerrar, onMotivo }: { recetaId: string; onCerrar: () => void; onMotivo: (m: 'variar' | 'plato' | 'alimento', alimento?: string) => void }) {
  const r = RECETA.get(recetaId)!
  const principales = r.ingredientes.map(([id]) => ALIMENTO.get(id)!).filter((a) => a.cat !== 'verdura' || a.id === 'champis' || a.id === 'brocoli')
  return (
    <Modal abierto onCerrar={onCerrar} titulo="Cambiar plato">
      <p className="mb-3 text-suave">¿Por qué lo cambias?</p>
      <div className="flex flex-col gap-2">
        <Boton grande variante="secundario" onClick={() => onMotivo('variar')}>Hoy no me apetece</Boton>
        <Boton grande variante="secundario" onClick={() => onMotivo('plato')}>No me gusta este plato (no volver a proponerlo)</Boton>
      </div>
      <p className="mb-2 mt-4 text-sm text-suave">O no me gusta un ingrediente (se añade a tu lista de rechazos):</p>
      <div className="flex flex-wrap gap-2">
        {principales.map((a) => (
          <button key={a.id} onClick={() => onMotivo('alimento', a.nombre.split(' (')[0])} className="min-h-10 rounded-full border border-borde px-3 text-sm">
            {a.nombre.split(' (')[0]}
          </button>
        ))}
      </div>
    </Modal>
  )
}
