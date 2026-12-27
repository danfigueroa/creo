// A continuous horizon for groups and profiles. Select the scene by group tone.
export function Landscape({ tone = 0 }: { tone?: number }) {
  const lake = tone >= 120 && tone < 240
  const night = tone >= 240
  return (
    <svg className="landscape" aria-hidden="true" viewBox="0 0 520 150" preserveAspectRatio="xMidYMid slice">
      <path fill={night ? '#16338a' : lake ? '#bcebe6' : '#d7e8ff'} d="M0 0H520V150H0Z" />
      <circle cx="360" cy="58" r="37" fill={night ? '#fff9e6' : '#ffca43'} />
      {night && <circle cx="344" cy="45" r="34" fill="#16338a" />}
      <path fill={lake ? '#36acac' : '#75aaf4'} d="M0 78L85 42L192 90L254 56L332 89L475 54L520 76V150H0Z" />
      <path fill={lake ? '#06717d' : '#2251da'} d="M0 114Q80 94 148 98T286 103L414 74L520 100V150H0Z"/>
      {lake ? (
        <g>
          <path d="M0 110H520V150H0Z" fill="#8cd8de" />
          <path d="M297 110H361L350 120H308Z" fill="#102351"/>
          <path d="M302 106L329 62V106ZM334 70L355 106H334Z" fill="white"/>
          <path d="M280 127H346M313 134H333M199 120H252M371 121H391" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        </g>
      ) : (
        <g>
          <path d="M0 103Q147 54 272 150Q402 76 520 109V150H0Z" fill="#112664"/>
          <path d="M372 108V77L394 58L417 77V108Z" fill="#fff"/>
          <path d="M388 108V92A6 6 0 0 1 400 92V108Z" fill="#122967"/>
          <path d="M394 60V41M387 48H401" stroke="#102351" strokeWidth="3"/>
          <path d="M436 105Q420 77 436 45Q450 77 436 105M344 118Q329 91 345 60Q359 90 344 118" fill="#112664"/>
          <path d="M353 150Q421 127 389 108Q438 127 389 150Z" fill="#ffca43"/>
        </g>
      )}
      <g className="flock" fill="none" stroke={night ? 'white' : '#15315b'} strokeWidth="2.5" strokeLinecap="round">
        <path d="M187 35Q195 34 199 41Q202 33 210 32M224 22Q230 21 233 26Q235 20 241 20M244 44Q249 43 252 47Q255 42 259 42" />
      </g>
    </svg>
  )
}
