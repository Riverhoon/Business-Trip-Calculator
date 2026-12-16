export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 410 220" fill="none" aria-hidden="true">
      <defs>
        <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#a7bfea" opacity=".62" />
        </pattern>
        <linearGradient id="chart" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#5d8bf1"/><stop offset="1" stopColor="#2f59ce"/>
        </linearGradient>
        <filter id="shadow" x="-35%" y="-35%" width="170%" height="180%">
          <feDropShadow dx="2" dy="10" stdDeviation="13" floodColor="#284fa9" floodOpacity=".15" />
        </filter>
      </defs>
      <circle cx="254" cy="104" r="111" fill="#e2ebff" />
      <circle cx="254" cy="104" r="97" stroke="#d3e2fc" />
      <path d="M13 165C85 191 103 86 164 86s86 46 148 3c22-15 48-18 82-12" stroke="#9cb9ee"
        strokeWidth="1.5" strokeDasharray="5 6" />
      <path d="M30 40h97v85H30zm293 75h72v81h-72z" fill="url(#dots)" />
      <g transform="rotate(9 274 101)" filter="url(#shadow)">
        <rect x="222" y="30" width="102" height="148" rx="11" fill="#d6e4ff" stroke="#b9cdf7" />
        <path d="M241 56h46m-46 11h64m-64 25h64m-64 14h64m-64 14h64m-64 14h64" stroke="#b5cbf6"
          strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="rotate(-8 208 113)" filter="url(#shadow)">
        <rect x="146" y="30" width="120" height="158" rx="12" fill="white" />
        <rect x="161" y="46" width="29" height="29" rx="8" fill="#eaf0ff" />
        <path d="M171 53h7l4 4v10h-11zm7 0v4h4m-8 3h5m-5 3h5" stroke="#4875dd" strokeLinejoin="round" />
        <path d="M200 57h42m-42 9h29" stroke="#abc2f3" strokeWidth="3" strokeLinecap="round" />
        <rect x="161" y="89" width="90" height="53" rx="5" fill="#f0f5ff" />
        <path d="M161 107h90m-90 17h90m-61-35v53m30-53v53" stroke="#d7e4fc" />
        <path d="M169 99h13m16 0h13m16 0h15m-73 17h13m16 0h13m16 0h15m-73 17h13m16 0h13m16 0h15"
          stroke="#83a5ed" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="161" y="153" width="90" height="19" rx="5" fill="#e2edff" />
        <path d="M170 162h18m34 0h19" stroke="#5d87df" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g transform="rotate(8 289 154)" filter="url(#shadow)">
        <rect x="260" y="116" width="57" height="76" rx="11" fill="url(#chart)" />
        <rect x="270" y="127" width="37" height="17" rx="4" fill="#e1edff" />
        <path d="M276 154h2m9 0h2m9 0h2m-24 10h2m9 0h2m9 0h2m-24 10h2m9 0h2m9 0h2"
          stroke="#dce8ff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="73" cy="158" r="14" fill="white" stroke="#c4d8fb" />
      <path d="M77 155c0 3-4 7-4 7s-4-4-4-7a4 4 0 0 1 8 0Z" stroke="#567fe0" strokeWidth="1.4" />
      <circle cx="73" cy="155" r="1.2" fill="#567fe0" />
      <path d="M344 38v12m-6-6h12m11 123v10m-5-5h10M116 64v8m-4-4h8" stroke="#7c9ee6"
        strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
