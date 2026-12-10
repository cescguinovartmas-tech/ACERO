import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { NavInferior } from './NavInferior'
import { PaginaInicio } from '../modules/inicio/PaginaInicio'
import { PaginaAlimentacion } from '../modules/alimentacion/PaginaAlimentacion'
import { PaginaDeporte } from '../modules/deporte/PaginaDeporte'
import { PaginaPerfil } from '../modules/perfil/PaginaPerfil'
import { Cuestionario } from '../modules/perfil/Cuestionario'
import { usePerfil } from '../modules/perfil/datos'
import { PantallaEntreno } from '../modules/gimnasio/Entreno'

export default function App() {
  const perfil = usePerfil()
  if (perfil === undefined) return null
  if (perfil === null) return <Cuestionario />
  return (
    <HashRouter>
      <Routes>
        <Route path="/entreno" element={<PantallaEntreno />} />
        <Route path="*" element={<ConNavegacion />} />
      </Routes>
    </HashRouter>
  )
}

function ConNavegacion() {
  return (
    <>
      <main className="min-h-full pb-24">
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
