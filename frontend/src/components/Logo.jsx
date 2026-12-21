export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} role="img" aria-label="Aashraya crowned serpent infinity logo">
      <defs>
        <linearGradient id="aashraya-mark" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0b7777" />
          <stop offset="1" stopColor="#073b3d" />
        </linearGradient>
      </defs>
      <path d="M32 17c-9-10-20-6-20 3 0 7 9 12 20 18 11 6 20 11 20 18 0 9-11 13-20 3-9 10-20 6-20-3 0-7 9-12 20-18 11-6 20-11 20-18 0-9-11-13-20-3Z"
        stroke="url(#aashraya-mark)" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 5 27 11l-5-3 2 8h16l2-8-5 3-5-6Z" fill="url(#aashraya-mark)" />
      <path d="M48.5 14.5c3.7-2.1 7.4-1.3 9.1 1.2-2.5-.4-4.2.3-5.2 2.2l-5.3-1.1 1.4-2.3Z" fill="url(#aashraya-mark)" />
      <path d="M32 24v16" stroke="#0b7777" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
    </svg>
  )
}
