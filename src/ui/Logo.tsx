export function LogoA({ size = 64, className = '' }: { size?: number; className?: string }) {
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
      <path d="M146 400 266 112h86l24 288h-74l-4-58h-80l-26 58z M240 290h50l-7-112z" fill="url(#lf)" fillRule="evenodd" />
      <path d="M266 112h86l1.4 16h-93.8z" fill="#fff" fillOpacity=".35" />
    </svg>
  )
}

/** Marca AIRON en texto */
export function Marca({ className = '' }: { className?: string }) {
  return <span className={`font-display font-extrabold italic uppercase tracking-tight ${className}`}>Airon</span>
}
