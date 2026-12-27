export function InboxArt({ quiet }: { quiet: boolean }) {
  return (
    <svg className="inbox-art" viewBox="0 0 164 122" fill="none" aria-hidden>
      <circle cx="88" cy="61" r="56" fill="#d7e6ff" />
      <path d="M13 83Q10 56 36 57C68 58 25 89 22 57Q20 37 49 25" stroke="#537acb" strokeDasharray="4 5" strokeLinecap="round" strokeWidth="2"/>
      <g transform="rotate(-13 80 62)">
        <path d="M29 58L75 22Q81 17 87 22L133 58V97Q133 104 126 104H36Q29 104 29 97Z" fill="#112f80"/>
        <rect x="42" y="32" width="78" height="60" rx="7" fill="white"/>
        <path d="M81 68C51 48 75 39 81 49C90 38 110 50 81 68" fill="#ffb621"/>
        <path d="M29 56L81 84L133 56V96Q133 104 125 104H37Q29 104 29 96Z" fill="#2251da"/>
        <path d="M31 102L76 74Q81 71 86 74L131 102Q129 104 125 104H37Q32 104 31 102" fill="#4276fa"/>
      </g>
      <path d="M138 5V24M129 15H147M12 24V36M6 30H18M147 77V89M141 83H153" stroke="#ec9b09" strokeWidth="4" strokeLinecap="round"/>
      <g className="inbox-stamp" key={String(quiet)}>
        <circle cx="126" cy="45" r="20" fill={quiet ? '#04795b' : '#16368d'} stroke="white" strokeWidth="4"/>
        <path d={quiet ? 'M117 45L124 52L135 38' : 'M126 36V47M126 53V54'} stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </svg>
  )
}
