import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { NavInferior } from './NavInferior'
import { PaginaInicio } from '../modules/inicio/PaginaInicio'
import { PaginaAlimentacion } from '../modules/alimentacion/PaginaAlimentacion'
import { PaginaDeporte } from '../modules/deporte/PaginaDeporte'
import { PaginaPerfil } from '../modules/perfil/PaginaPerfil'

export default function App() {
  return (
    <HashRouter>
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
    </HashRouter>
  )
}
