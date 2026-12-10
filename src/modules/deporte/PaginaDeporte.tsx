import { useSearchParams } from 'react-router-dom'
import { Pagina, Pestanas } from '../../ui'
import { PaginaMarciales } from '../artes-marciales/PaginaMarciales'
import { PaginaGimnasio } from '../gimnasio/PaginaGimnasio'

type Sub = 'marciales' | 'gimnasio'

export function PaginaDeporte() {
  const [params, setParams] = useSearchParams()
  const sub: Sub = params.get('sub') === 'marciales' ? 'marciales' : params.get('sub') === 'gimnasio' ? 'gimnasio' : 'marciales'
  return (
    <Pagina titulo="Deporte">
      <Pestanas
        valor={sub}
        onCambio={(s) => setParams({ sub: s }, { replace: true })}
        opciones={[
          { valor: 'marciales', etiqueta: 'Artes marciales' },
          { valor: 'gimnasio', etiqueta: 'Gimnasio' },
        ]}
      />
      {sub === 'marciales' ? <PaginaMarciales /> : <PaginaGimnasio />}
    </Pagina>
  )
}
