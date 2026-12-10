import { useState } from 'react'
import { Pagina, Pestanas } from '../../ui'
import { hoy } from '../../lib/fechas'
import { usePerfil, usePesoActual } from '../perfil/datos'
import { useObjetivoDia } from '../nutricion/entrenoDia'
import { VistaMenu } from './VistaMenu'
import { Favoritos, Historial, ListaCompra } from './OtrasVistas'

type Vista = 'menu' | 'favoritos' | 'historial' | 'compra'

export function PaginaAlimentacion() {
  const perfil = usePerfil()
  const peso = usePesoActual(perfil)
  const [fecha, setFecha] = useState(hoy())
  const objetivo = useObjetivoDia(perfil, peso, fecha)
  const [vista, setVista] = useState<Vista>('menu')
  if (!perfil || !peso) return null
  return (
    <Pagina titulo="Alimentación">
      <Pestanas valor={vista} onCambio={setVista} opciones={[
        { valor: 'menu', etiqueta: 'Menú' },
        { valor: 'favoritos', etiqueta: 'Favoritos' },
        { valor: 'historial', etiqueta: 'Historial' },
        { valor: 'compra', etiqueta: 'Compra' },
      ]} />
      {vista === 'menu' && objetivo && <VistaMenu perfil={perfil} objetivo={objetivo} fecha={fecha} setFecha={setFecha} />}
      {vista === 'favoritos' && <Favoritos fecha={fecha} />}
      {vista === 'historial' && <Historial />}
      {vista === 'compra' && <ListaCompra perfil={perfil} peso={peso} />}
    </Pagina>
  )
}
