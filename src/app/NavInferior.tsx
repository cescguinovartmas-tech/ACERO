import { NavLink } from 'react-router-dom'
import { IconoComida, IconoDeporte, IconoInicio, IconoPerfil } from '../ui/iconos'

const tabs = [
  { a: '/', texto: 'Inicio', Icono: IconoInicio },
  { a: '/alimentacion', texto: 'Alimentación', Icono: IconoComida },
  { a: '/deporte', texto: 'Deporte', Icono: IconoDeporte },
  { a: '/perfil', texto: 'Perfil', Icono: IconoPerfil },
]

export function NavInferior() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-fondo/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {tabs.map(({ a, texto, Icono }) => (
          <NavLink
            key={a}
            to={a}
            end={a === '/'}
            className={({ isActive }) =>
              `flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium ${isActive ? 'text-acento' : 'text-suave'}`
            }
          >
            <Icono />
            {texto}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
