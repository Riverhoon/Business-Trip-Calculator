import type { ReactNode } from 'react'

const shapes: Record<string, ReactNode> = {
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-11 0v2m4-2v2"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  circle: <circle cx="12" cy="12" r="8"/>,
  car: <><path d="m5 10 1.5-4h11L19 10M5 17v2m14-2v2M7 13h1m8 0h1"/><rect x="3" y="10" width="18" height="7" rx="2"/></>,
  calculator: <><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8m-7 4h.01m6 0h.01m-6 3.5h.01m6 0h.01M9 18h.01m6 0h.01"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  file: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 13h8m-8 4h8"/>,
  download: <path d="M12 3v12m-5-5 5 5 5-5m4 6v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  table: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
}

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shapes[name] ?? shapes.circle}</svg>
  )
}
