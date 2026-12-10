export function LogoI({ size = 64, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2c31" /><stop offset=".55" stopColor="#141518" /><stop offset="1" stopColor="#0b0b0d" /></linearGradient>
        <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a3d" /><stop offset=".5" stopColor="#ff4a1c" /><stop offset="1" stopColor="#d81e10" /></linearGradient>
        <radialGradient id="lg" cx=".5" cy=".55" r=".5"><stop offset="0" stopColor="#ff4a1c" stopOpacity=".35" /><stop offset="1" stopColor="#ff4a1c" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#lt)" />
      <rect x="6" y="6" width="500" height="500" rx="106" fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="4" />
      <circle cx="256" cy="270" r="210" fill="url(#lg)" />
      <path d="M206 112h170l-14 56h-47l-44 176h47l-14 56H134l14-56h47l44-176h-47z" fill="url(#lf)" />
      <path d="M206 112h170l-4 16H202z" fill="#fff" fillOpacity=".35" />
    </svg>
  )
}

/** Marca IRON en texto */
export function Marca({ className = '' }: { className?: string }) {
  return <span className={`font-display font-extrabold italic uppercase tracking-tight ${className}`}>Iron</span>
}
