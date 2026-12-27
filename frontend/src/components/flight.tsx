// A single paper-cut landscape. The wing and the olive branch move independently.
export function Flight() {
  return (
    <svg viewBox="0 0 500 420" className="flight" aria-hidden="true" fill="none">
      <path d="M26 392V240A224 224 0 0 1 474 240V392Z" fill="#2251DA" />
      <g className="flight__sun">
        <circle cx="335" cy="163" r="91" fill="#FFCA43"/>
        <path d="M336 45V25M420 78L435 63M448 165H485M249 78L237 66" stroke="#FFCA43" strokeWidth="5" strokeLinecap="round"/>
      </g>
      <path d="M26 323Q108 240 247 302Q365 348 474 242V392H26Z" fill="#88BAFF"/>
      <path d="M26 269Q99 271 211 344T474 299V392H26Z" fill="#132863"/>
      <path d="M123 392Q352 246 474 303V392Z" fill="#0D1D40"/>
      <path d="M240 392Q291 359 349 358T424 321Q397 350 342 350T198 392Z" fill="#FFCA43"/>
      <g fill="#132863">
        <path d="M411 321Q382 259 409 221Q430 275 411 321M446 312Q430 239 451 211Q471 274 446 312"/>
        <path d="M222 201Q172 167 103 181Q146 199 150 224L85 264L159 251Q218 298 291 226Z"/>
      </g>
      <g className="flight__bird">
        <path d="M214 194Q211 122 302 91Q288 125 271 136L301 122Q289 161 254 183Z" fill="#C6DFFF"/>
        <path d="M90 252L152 205L87 181Q144 163 216 183Q245 192 282 166Q320 136 348 174L371 181L345 189Q330 196 305 224Q239 295 160 236Z" fill="white"/>
        <g className="flight__wing">
          <path d="M242 200Q237 134 181 106Q97 69 52 28Q53 68 96 104L49 81Q58 118 119 145L75 141Q105 181 191 200Z" fill="white"/>
          <path d="M99 106Q145 139 175 144M121 146Q151 162 174 166" stroke="#B9D8FF" strokeWidth="3" strokeLinecap="round"/>
        </g>
        <circle cx="327" cy="172" r="4" fill="#10204A"/>
        <path d="M347 174L371 181L345 189Z" fill="#ED643B"/>
        <g className="flight__leaf">
          <path d="M348 208L383 144" stroke="#132863" strokeWidth="3"/>
          <path d="M375 161Q374 126 402 120Q404 142 375 161M370 171Q345 155 356 138Q375 143 370 171M367 173Q392 150 408 167Q392 185 367 173" fill="#132863"/>
        </g>
      </g>
      <path stroke="#FFCA43" strokeWidth="6" strokeLinecap="round" d="M2 150H30M16 136V164M465 100H493M479 86V114"/>
      <path fill="white" d="M63 308V274L90 253L117 274V308Z"/><path d="M90 254V229M81 238H99M84 308V290A6 6 0 0 1 96 290V308" stroke="#fff" strokeWidth="4" fill="#132863"/>
    </svg>
  )
}
