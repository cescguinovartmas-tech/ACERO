import { useState } from 'react'
import { Pagina, Pestanas, Vacio } from '../../ui'

type Sub = 'marciales' | 'gimnasio'

export function PaginaDeporte() {
  const [sub, setSub] = useState<Sub>('marciales')
  return (
    <Pagina titulo="Deporte">
      <Pestanas
        valor={sub}
        onCambio={setSub}
        opciones={[
          { valor: 'marciales', etiqueta: 'Artes marciales' },
          { valor: 'gimnasio', etiqueta: 'Gimnasio' },
        ]}
      />
      {sub === 'marciales' ? <Vacio>Horario, asistencia y temporizador de rounds.</Vacio> : <Vacio>Rutina y registro de entrenos.</Vacio>}
    </Pagina>
  )
}
