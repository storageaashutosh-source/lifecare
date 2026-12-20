export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="LIFECARE logo">
      <defs>
        <linearGradient id="lc-g" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0d8483" />
          <stop offset="1" stopColor="#3286f5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#lc-g)" />
      <path
        d="M24 35.5c-.4 0-.8-.14-1.1-.42-3.36-3.1-6.2-5.72-8.3-8.13-2.22-2.55-3.53-4.7-3.98-6.7-.55-2.42-.03-4.66 1.5-6.32 1.42-1.54 3.4-2.32 5.52-2.18 1.7.1 3.2.9 4.36 2.24 1.16-1.34 2.66-2.14 4.36-2.24 2.12-.14 4.1.64 5.52 2.18 1.53 1.66 2.05 3.9 1.5 6.32-.45 2-1.76 4.15-3.98 6.7-2.1 2.41-4.94 5.03-8.3 8.13-.3.28-.7.42-1.1.42z"
        fill="#fff"
        fillOpacity="0.95"
      />
      <path d="M14 24h5l2-4 3.4 8 2.2-4h7.4" stroke="#0d8483" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
