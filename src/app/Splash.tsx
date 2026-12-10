import { useEffect, useState } from 'react'
import { LogoA } from '../ui/Logo'

/** Pantalla de arranque animada (una vez por sesión) */
export function Splash() {
  const [fase, setFase] = useState<'on' | 'saliendo' | 'off'>(() => {
    try { return sessionStorage.getItem('iron:splash') ? 'off' : 'on' } catch { return 'on' }
  })
  useEffect(() => {
    try { sessionStorage.setItem('iron:splash', '1') } catch { /* nada */ }
    const a = setTimeout(() => setFase((f) => (f === 'on' ? 'saliendo' : f)), 1100)
    const b = setTimeout(() => setFase('off'), 1500)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])
  if (fase === 'off') return null
  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-fondo transition-opacity duration-400 ${fase === 'saliendo' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      style={{ backgroundImage: 'radial-gradient(60% 40% at 50% 45%, rgba(255,74,28,.22), transparent 70%)' }}>
      <div style={{ animation: 'golpe .7s cubic-bezier(.2,.9,.25,1) both' }}>
        <LogoA size={112} className="drop-shadow-[0_20px_40px_rgba(255,74,28,.35)]" />
      </div>
      <p className="mt-5 font-display text-5xl font-extrabold uppercase italic tracking-tight" style={{ animation: 'entrada .5s .25s both' }}>Airon</p>
      <p className="mt-1 text-sm uppercase tracking-[.3em] text-suave" style={{ animation: 'entrada .5s .4s both' }}>Forja tu físico</p>
    </div>
  )
}
