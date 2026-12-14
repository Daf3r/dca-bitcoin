// Un paisaje idéntico para quien prepara el enlace y para quien lo
// recibe. Las únicas figuras son los osos de las cartas y la bienvenida.
import { pose } from './arte-osos-poses.js';

const pino=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path fill="#193f45" d="M0 0 12 26 8 24 18 43 11 41 22 61 3 58V69H-3V58L-21 61 -10 40 -18 43 -8 23 -12 26Z"/>
  <path fill="#298069" d="M0 2 -2 20 -9 24ZM0 21 -2 36 -14 41ZM0 39 -4 55 -17 59Z"/>
  <path fill="#ffdfa5" d="M0 0 8 17 1 13 -6 16ZM-8 24 -14 36 -8 33 -5 34 -6 29ZM10 40 17 53 7 48 11 47Z"/>
</g>`;

function casa() {
  return `<g transform="translate(60 64)">
    <g class="pv-humo" fill="#fff5d9" opacity=".75"><circle cx="58" cy="5" r="4"/><circle cx="62" cy="-3" r="5.4"/><circle cx="57" cy="-13" r="6.5"/></g>
    <path fill="#70383a" d="M53 9H62V29H53ZM10 35 31 12 83 37V67H10Z"/>
    <path fill="#f4a957" d="M13 39 30 20 48 40V65H13Z"/>
    <path fill="#f7d884" d="M51 42H81V46H51ZM51 49H81V53H51ZM51 56H81V60H51Z"/>
    <path fill="#e74e31" d="M0 41 28 11H67L91 40H47L28 20 9 41Z"/>
    <path fill="#ab3941" d="M30 18 42 17 60 40H48ZM48 17H53L73 40H67Z"/>
    <path fill="#fff5d7" d="M0 36 26 9 66 9 72 17 67 22 63 16 57 20 53 16 33 16 30 14 8 36Z"/>
    <path fill="#522e31" d="M20 66V44H36V66ZM55 65V43H73V65ZM25 31H34V39H25Z"/>
    <path fill="#ffdf68" d="M23 47H33V55H23ZM58 46H63V53H58ZM65 46H70V53H65ZM58 55H63V62H58ZM65 55H70V62H65Z"/>
    <path fill="#ffeaae" opacity=".46" d="M22 67 35 67 80 84 35 77Z"/>
  </g>`;
}

export function postalDelValle(figura='sobre') {
  const familia=figura==='saludan';
  return `<svg viewBox="0 0 432 172" class="pv-paisaje" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pv-horizonte" x2="0" y2="1"><stop stop-color="var(--pv-cenit,#44a3bb)"/><stop offset=".52" stop-color="var(--pv-luz,#fbce84)"/></linearGradient>
    <radialGradient id="pv-oro"><stop stop-color="#fff4a7"/><stop offset="1" stop-color="#ffd37b" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#pv-horizonte)" d="M0 0H432V172H0Z"/>
  <circle cx="150" cy="58" r="80" fill="url(#pv-oro)"/>
  <circle cx="150" cy="58" r="23" fill="#fff6cc"/>
  <path fill="#fffae5" opacity=".64" d="M0 40 22 38 32 30 42 30 51 35 76 37 101 40ZM136 53 154 49 181 52 204 53ZM268 32 292 29 307 23 327 23 344 31Z"/>
  <path fill="#72959a" d="M0 64 31 32 48 48 56 46 109 85 180 24 199 37 210 24 247 52 268 41 324 78 375 24 432 70V124H0Z"/>
  <path fill="#375675" d="M0 80 31 32 27 61 59 76 99 56 133 85 180 24 166 60 176 55 166 80 210 24 200 66 266 92 293 67 347 84 375 24 363 70 432 46V125H0Z"/>
  <path fill="#fff5d9" d="M10 53 31 32 61 59 35 47 36 54 27 44ZM157 44 180 24 199 37 211 23 240 47 213 34 219 49 208 39 194 58 197 43 176 32 169 51 169 42ZM345 62 375 24 408 52 379 37 380 46 372 40Z"/>
  <path fill="#296369" d="M0 90 29 78 99 93 187 69 225 88 299 74 329 89 393 63 432 82V127H0Z"/>
  <path fill="#65beba" d="M0 96Q99 106 157 95T324 90L432 84V172H0Z"/>
  <path fill="#fff3b2" opacity=".87" d="M124 99 189 97 159 102 196 104 126 108 156 104ZM144 112 173 109 205 112 162 115ZM232 101H303L271 104ZM136 123 157 118 214 119 162 125Z"/>
  ${pino(57,60,1.12)}${pino(83,61,.86)}${pino(143,83,.66)}${pino(340,66,.89)}${pino(412,40,1.5)}
  <path fill="#244f43" d="M0 123Q61 100 149 123L195 135 0 156Z"/>
  ${casa()}
  <path fill="#80a952" d="M0 123Q84 145 180 129T432 122V172H0Z"/>
  <path fill="#3c7445" d="M0 150Q81 116 189 147T432 123V172H0Z"/>
  <path fill="#efbc6d" d="M94 130Q148 135 216 152L314 172H225Q181 150 94 130Z"/>
  ${pino(13,34,1.91)}${pino(42,92,.92)}${pino(427,60,1.84)}
  <path fill="#233f3b" d="M0 144 17 137 23 150 42 142 55 154 81 151 126 172H0ZM383 172 390 148 409 144 419 133 432 132V172Z"/>
  <path fill="#ffca65" d="M38 148l3 -11 4 8 9 -5 -6 10ZM77 159l4 -11 6 9 6 -6 1 10ZM390 154l4 -8 5 4 8 -9 -3 12Z"/>
  <g transform="translate(${familia?181:239} 20)">${pose(figura,{tam:140,plantar:false})}</g>
  <g class="pv-estela">
    <path d="M55 9Q71 34 104 18T166 17Q194 33 215 18" fill="none" stroke="#fff6bf" stroke-width="2" stroke-dasharray="4 5"/>
    <g transform="translate(210 11) rotate(-12)">
      <path fill="#fff6df" d="M0 8 34 0 21 22 13 15 9 19 7 11Z"/>
      <path fill="#ff9c46" d="M7 11 34 0 12 14 9 19Z"/>
    </g>
  </g>
  <path fill="#fff2b7" d="M210 62l3 8 8 3 -8 2 -3 9 -2 -9 -8 -2 8 -3ZM385 38l2 7 6 2 -6 2 -2 7 -2 -7 -6 -2 6 -2Z"/>
  </svg>`;
}
