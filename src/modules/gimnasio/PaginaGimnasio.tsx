import { useState } from 'react'
import { Pestanas } from '../../ui'
import { usePerfil, useHorario } from '../perfil/datos'
import { useRutina } from './datos'
import { EditorRutina } from './EditorRutina'
import { Progreso } from './Progreso'
import { VistaHoy } from './VistaHoy'

type Vista = 'hoy' | 'rutina' | 'progreso'

export function PaginaGimnasio() {
  const perfil = usePerfil()
  const horario = useHorario()
  const { rutina, desactualizada } = useRutina(perfil, horario)
  const [vista, setVista] = useState<Vista>('hoy')
  if (!perfil) return null
  return (
    <>
      <Pestanas
        valor={vista}
        onCambio={setVista}
        opciones={[
          { valor: 'hoy', etiqueta: 'Hoy' },
          { valor: 'rutina', etiqueta: 'Rutina' },
          { valor: 'progreso', etiqueta: 'Progreso' },
        ]}
      />
      {vista === 'hoy' && <VistaHoy rutina={rutina} horario={horario} />}
      {vista === 'rutina' && rutina && <EditorRutina rutina={rutina} perfil={perfil} horario={horario} desactualizada={desactualizada} />}
      {vista === 'progreso' && <Progreso />}
    </>
  )
}
