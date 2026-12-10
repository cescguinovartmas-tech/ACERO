import { NavLink } from 'react-router-dom'
import { toque } from '../lib/feedback'
import { IconoComida, IconoDeporte, IconoInicio, IconoPerfil } from '../ui/iconos'

const tabs = [
  { a: '/', texto: 'Inicio', Icono: IconoInicio },
  { a: '/alimentacion', texto: 'Comida', Icono: IconoComida },
  { a: '/deporte', texto: 'Deporte', Icono: IconoDeporte },
  { a: '/perfil', texto: 'Perfil', Icono: IconoPerfil },
]

/** Barra de pestañas flotante de cristal */
export function NavInferior() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 10px)' }}>
      <div className="mx-auto grid max-w-md grid-cols-4 rounded-[26px] border border-white/[.08] bg-[#151619]/90 p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,.9)] backdrop-blur-2xl">
        {tabs.map(({ a, texto, Icono }) => (
          <NavLink
            key={a}
            to={a}
            end={a === '/'}
            onClick={() => toque()}
            className={({ isActive }) =>
              `pulsable flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] font-semibold transition-colors ${isActive ? 'bg-acento/12 text-acento' : 'text-suave'}`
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
