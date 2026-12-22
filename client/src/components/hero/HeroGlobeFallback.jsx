export function HeroGlobeFallback({ theme = 'light' }) {
  const isDark = theme === 'dark'
  const cBlue = isDark ? '#60A5FA' : '#1D4ED8'
  const cCyan = isDark ? '#22D3EE' : '#0891B2'
  const cViolet = isDark ? '#A78BFA' : '#6D28D9'

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 480 420"
        className="w-full max-w-[440px] h-auto select-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mobileSphere" cx="34%" cy="30%" r="68%">
            <stop offset="0%" stopColor={isDark ? '#3B82F6' : '#FFFFFF'} />
            <stop offset="38%" stopColor={isDark ? '#172E62' : '#DBEAFE'} />
            <stop offset="82%" stopColor={isDark ? '#0A132C' : '#93C5FD'} />
            <stop offset="100%" stopColor={isDark ? '#22D3EE' : '#6D28D9'} />
          </radialGradient>
          <radialGradient id="mobileHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isDark ? '#38BDF8' : '#2563EB'} stopOpacity={isDark ? 0.36 : 0.24} />
            <stop offset="55%" stopColor={isDark ? '#8B5CF6' : '#6D28D9'} stopOpacity={isDark ? 0.2 : 0.12} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="240" cy="210" r="198" fill="url(#mobileHalo)" />

        {/* Speech-wave equatorial ribbons */}
        <ellipse cx="240" cy="210" rx="184" ry="52" transform="rotate(-10 240 210)" fill="none" stroke={cCyan} strokeWidth="1.8" opacity="0.55" />
        <ellipse cx="240" cy="210" rx="205" ry="62" transform="rotate(8 240 210)" fill="none" stroke={cViolet} strokeWidth="1.3" opacity="0.4" />

        {/* Luminous Fresnel Sphere */}
        <circle cx="240" cy="210" r="126" fill="url(#mobileSphere)" />
        <ellipse cx="240" cy="210" rx="126" ry="42" fill="none" stroke={isDark ? '#93C5FD' : '#1D4ED8'} strokeOpacity="0.2" strokeWidth="1" />
        <ellipse cx="240" cy="210" rx="52" ry="126" fill="none" stroke={isDark ? '#93C5FD' : '#1D4ED8'} strokeOpacity="0.16" strokeWidth="1" />

        {/* Curved luminous arcs */}
        <path d="M 248 188 Q 182 110 142 204" fill="none" stroke={cCyan} strokeWidth="2.2" />
        <path d="M 248 188 Q 182 110 142 204" fill="none" stroke="#FFFFFF" strokeWidth="2" className="globe-arc-flow" />

        <path d="M 248 188 Q 312 104 342 216" fill="none" stroke={cBlue} strokeWidth="2.2" />
        <path d="M 248 188 Q 312 104 342 216" fill="none" stroke="#FFFFFF" strokeWidth="2" className="globe-arc-flow" />

        <path d="M 248 188 Q 276 248 216 286" fill="none" stroke={cViolet} strokeWidth="2" />

        {/* Subtle segmented coordinate tick ring */}
        <g className="orbit-slow" opacity={isDark ? '0.32' : '0.24'}>
          <circle
            cx="240"
            cy="210"
            r="146"
            fill="none"
            stroke={cBlue}
            strokeWidth="5"
            strokeDasharray="1.5 11.2"
          />
        </g>

        {/* Counter-rotating subtle orbit dust rings */}
        <g className="orbit-slow" opacity="0.55">
          <circle cx="240" cy="210" r="168" fill="none" stroke={cCyan} strokeWidth="0.9" strokeDasharray="3 18" />
        </g>
        <g className="orbit-reverse" opacity="0.45">
          <circle cx="240" cy="210" r="186" fill="none" stroke={cViolet} strokeWidth="0.9" strokeDasharray="2 22" />
        </g>

        {/* Glowing hub nodes with hotspot-ping ripples */}
        <g>
          <circle cx="248" cy="188" r="12" fill={cCyan} className="hotspot-ring" />
          <circle cx="248" cy="188" r="5.5" fill={cBlue} />
          <circle cx="248" cy="188" r="2.2" fill="#FFFFFF" />

          <circle cx="142" cy="204" r="8" fill={cCyan} className="hotspot-ring" style={{ animationDelay: '0.8s' }} />
          <circle cx="142" cy="204" r="3.8" fill={cCyan} />

          <circle cx="342" cy="216" r="8" fill={cViolet} className="hotspot-ring" style={{ animationDelay: '1.5s' }} />
          <circle cx="342" cy="216" r="3.8" fill={cViolet} />

          <circle cx="216" cy="286" r="7" fill={cBlue} className="hotspot-ring" style={{ animationDelay: '2.1s' }} />
          <circle cx="216" cy="286" r="3.4" fill={cBlue} />
        </g>
      </svg>
    </div>
  )
}

export default HeroGlobeFallback
