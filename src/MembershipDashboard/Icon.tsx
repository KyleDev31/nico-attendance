type IconName =
  | 'calendar'
  | 'pin'
  | 'check'
  | 'users'
  | 'history'
  | 'settings'
  | 'bell'
  | 'plus'
  | 'search'
  | 'filter'
  | 'pulse'
  | 'refresh'
  | 'edit'
  | 'eye'
  | 'chevron'
  | 'close'
  | 'download'
  | 'trash'

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'calendar':
      return <svg {...common}><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 3v5M16 3v5M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></svg>
    case 'pin':
      return <svg {...common}><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></svg>
    case 'check':
      return <svg {...common}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6M8.5 13l2.2 2.2 4.8-5" /></svg>
    case 'users':
      return <svg {...common}><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.3a3.5 3.5 0 0 1 0 6.7M17 15h.5a3.5 3.5 0 0 1 3.5 3.5V20" /></svg>
    case 'history':
      return <svg {...common}><path d="M3.5 12a8.5 8.5 0 1 0 2.3-5.8L3.5 8.5M3.5 4.5v4h4M12 7v5l3 2" /></svg>
    case 'settings':
      return <svg {...common}><path d="M4 7h8M16 7h4M4 17h4M12 17h8" /><circle cx="14" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
    case 'bell':
      return <svg {...common}><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
    case 'plus':
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>
    case 'search':
      return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
    case 'filter':
      return <svg {...common}><path d="M4 5h16l-6.2 7.2v5.3l-3.6 1.8v-7.1L4 5Z" /></svg>
    case 'pulse':
      return <svg {...common}><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>
    case 'refresh':
      return <svg {...common}><path d="M20 7v5h-5M20 12a8 8 0 1 1-2.3-5.7L20 9" /></svg>
    case 'edit':
      return <svg {...common}><path d="M13 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7M11 13l8-8 2 2-8 8-3 1 1-3Z" /></svg>
    case 'eye':
      return <svg {...common}><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
    case 'chevron':
      return <svg {...common}><path d="m7 10 5 5 5-5" /></svg>
    case 'close':
      return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>
    case 'download':
      return <svg {...common}><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" /></svg>
    case 'trash':
      return <svg {...common}><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
    default:
      return null
  }
}

export default Icon
