import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { NavInferior } from './NavInferior'
import { Splash } from './Splash'
import { PaginaInicio } from '../modules/inicio/PaginaInicio'
import { PaginaAlimentacion } from '../modules/alimentacion/PaginaAlimentacion'
import { PaginaDeporte } from '../modules/deporte/PaginaDeporte'
import { PaginaPerfil } from '../modules/perfil/PaginaPerfil'
import { Cuestionario } from '../modules/perfil/Cuestionario'
import { usePerfil } from '../modules/perfil/datos'
import { PantallaEntreno } from '../modules/gimnasio/Entreno'
import { desbloquearAudio } from '../lib/sonido'

export default function App() {
  const perfil = usePerfil()
  useEffect(() => {
    // iOS solo permite audio tras un toque: se desbloquea con el primero
    const f = () => desbloquearAudio()
    window.addEventListener('pointerdown', f, { once: true })
    return () => window.removeEventListener('pointerdown', f)
  }, [])
  return (
    <>
      <Splash />
      {perfil === null && <Cuestionario />}
      {perfil && (
        <HashRouter>
          <Routes>
            <Route path="/entreno" element={<PantallaEntreno />} />
            <Route path="*" element={<ConNavegacion />} />
          </Routes>
        </HashRouter>
      )}
    </>
  )
}

function ConNavegacion() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [pathname])
  return (
    <>
      <main key={pathname} className="min-h-full animate-entrada pb-32">
        <Routes>
          <Route path="/" element={<PaginaInicio />} />
          <Route path="/alimentacion" element={<PaginaAlimentacion />} />
          <Route path="/deporte/*" element={<PaginaDeporte />} />
          <Route path="/perfil" element={<PaginaPerfil />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NavInferior />
    </>
  )
}
