import { Pagina, Tarjeta } from '../../ui'
import { fechaLarga, hoy } from '../../lib/fechas'

export function PaginaInicio() {
  return (
    <Pagina titulo="Acero" subtitulo={fechaLarga(hoy())}>
      <Tarjeta titulo="Hoy">
        <p className="text-suave">Aquí verás qué te toca hoy, tus calorías y tus rachas.</p>
      </Tarjeta>
    </Pagina>
  )
}
