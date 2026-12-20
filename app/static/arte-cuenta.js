// La silueta de cada ajuste se vuelve a usar en sus accesos directos.
import { cronista } from './arte-osos-poses.js';

const lineas = {
  halving: 'M3 8L12 3L21 8L12 13ZM3 11V16L12 21L21 16V11M12 16V21M8 10L16 5',
  millon: 'M2 6L7 3L12 6V12L7 15L2 12ZM2 6L7 9L12 6L17 3L22 6V12L17 15L12 12M12 6L17 9L22 6M7 9V15L12 18L17 15V9M7 15V18L12 21L17 18V15M12 18V21',
  buscar: 'M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10ZM15 15L21 21',
  ocultar: 'M3 3L21 21M4 7L1 12Q8 21 15 18M9 5Q16 3 23 12L20 15M9 10A3 3 0 0 0 14 15',
  cuenta: 'M16 8A4 4 0 1 1 8 8A4 4 0 0 1 16 8ZM4 21Q4 14 12 14Q20 14 20 21Z',
  retomar: 'M6 3H18V21L12 16L6 21ZM9 7H15M9 11H13',
  invitar: 'M3 9L22 2L15 21L11 13ZM11 13L22 2M11 13L10 19L13 16',
  pueblo: 'M2 10L12 2L22 10M4 9V21H20V9M10 21V14H14V21M15 4V2H19V7',
  historia: 'M12 6Q7 2 2 5V19Q7 16 12 20Q17 16 22 19V5Q17 2 12 6V20',
  montana: 'M2 20L11 5L20 20ZM8 10L11 12L14 10M11 5V2L18 3L14 5',
  cumple: 'M3 20H21M5 20V13Q8 10 12 12Q17 10 19 13V20M5 15Q9 18 12 15Q15 18 19 15M12 12V8M12 5V3M7 7L5 5M17 7L19 5',
  novedades: 'M11 3L13 10L20 12L13 14L11 21L8 14L2 12L8 10ZM19 2V7M16.5 4.5H21.5',
  avisos: 'M4 17L6 14V10Q6 4 12 4Q18 4 18 10V14L20 17ZM10 20Q12 22 14 20M12 2V4',
  tema: 'M20 14A9 9 0 1 1 10 3A9 9 0 0 0 20 14ZM18 3V9M15 6H21',
  letra: 'M2 19L8 4L14 19M4 14H12M21 19V10M21 14Q19 8 16 12Q14 17 18 19Q20 19 21 17',
  efectos: 'M5 18L15 8M7 20L17 10M5 18L7 20M13 10L15 12M15 8L17 10M9 3V8M6.5 5.5H11.5M19 14V20M16 17H22M19 2V5',
  pestanas: 'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM2 9H22M9 9V20',
  atajos: 'M5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16V8Q2 5 5 5ZM6 9H7M11 9H12M16 9H17M8 14H16',
  contraste: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3V21M15 6V18M18 9V15',
  ganancia: 'M3 20H21M5 16V12M11 16V9M17 16V6M13 4H20V11',
  madrugada: 'M2 18H22M4 21H20M6 18A6 6 0 0 1 18 18M12 4V8M4 9L6 11M18 11L20 9',
  tv: 'M5 4H19Q22 4 22 7V15Q22 18 19 18H5Q2 18 2 15V7Q2 4 5 4ZM7 21H17M12 18V21',
  ambiente: 'M2 19H22M3 16L10 6L15 13L18 9L22 16M8 10L11 11L12 9M17 4a2 2 0 1 1 4 0a2 2 0 1 1-4 0',
  'tv-duerme': 'M3 10V5H11M3 14V18H20V13M8 21H15M20 10A5 5 0 0 1 15 2A5 5 0 1 0 20 10Z',
  titulo: 'M2 6H8L11 9H22V20H2ZM6 13H18M6 16H12',
  sonido: 'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q24 12 19 18',
  valle: 'M2 17L8 8L13 15L17 10L22 18M4 21Q8 18 13 20T21 21M15 5A2 2 0 1 1 14.99 5Z',
  clave: 'M6 10H18Q20 10 20 12V20H4V12Q4 10 6 10ZM7 10V7A5 5 0 0 1 17 7V10M12 14V16',
  sesiones: 'M10 16H2V4H20V7M6 20H10M8 16V20M14 10H22V21H14ZM17 18H19',
  historial: 'M3 6V11H8M3 10A9 9 0 1 1 4 17M12 7V12L16 14',
  datos: 'M4 6Q4 2 12 2Q20 2 20 6V18Q20 22 12 22Q4 22 4 18ZM4 6Q11 12 20 6M4 12Q12 18 20 12',
  enlaces: 'M9 14L15 8M13 16L9 20Q5 23 2 19Q0 16 3 13L7 9M11 7L14 4Q19-1 22 5Q24 8 20 11L17 14',
  sistema: 'M2 12H7L9 5L14 20L16 12H22M5 4H3V7M21 17V20H19',
  salir: 'M10 3H4V21H10M9 12H21M16 7L21 12L16 17',
  'salir-todas': 'M11 3H4V21H11M7 7V17M11 12H21M17 8L21 12L17 16',
  metas: 'M5 21V3C9 0 14 7 20 3V14C14 18 10 10 5 14M2 21H9',
  importar: 'M12 17V3M7 8L12 3L17 8M4 14V21H20V14',
  exportar: 'M12 3V15M7 10L12 15L17 10M4 14V21H20V14',
  archivo: 'M5 3H19V21H5ZM11 3V6H13V9H11V12H13M10 15H14V18H10Z',
  editar: 'M4 16L16 4L20 8L8 20L3 21ZM13 7L17 11',
};

export function trazoCuenta(accion) {
  const d = lineas[accion];
  return d ? `<svg class="dc-trazo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>` : '';
}

// El único saludo que depende de la cuenta está en el HTML. Las montañas,
// el lago y el guardián se dibujan igual para todos los perfiles.
function orilla() {
  return `<defs>
    <linearGradient id="dc-agua" x2="0" y2="1">
      <stop stop-color="#79cdbe"/><stop offset=".38" stop-color="#287f8b"/><stop offset="1" stop-color="#0a4d68"/>
    </linearGradient>
    <linearGradient id="dc-fuego" x2="0" y2="1">
      <stop stop-color="#fff4ad"/><stop offset="1" stop-color="#ffa32e"/>
    </linearGradient>
    <path id="dc-abeto" d="M0 0L-6 11l4-2-9 12 5-2-10 15 7-3-11 16H20L9 31l7 3L6 19l5 2L2 9l4 2Z"/>
  </defs>
  <path class="dc-aves" fill="#252d3e" d="M147 30q11-3 16 3 6-9 17-10-12 4-16 16-6-8-17-9Zm34-14q6-1 10 3 4-6 12-7-8 3-11 11-4-5-11-7Z"/>
  <path fill="url(#dc-agua)" d="M16 78Q81 69 158 73Q236 75 264 70H401V128H0Z"/>
  <path fill="#123f40" d="M94 69l53-14 35 12 45 5 26 6-79-5-25 3 74 5H113ZM405 41 388 48 350 45 306 61 266 68 249 77H405Z"/>
  <path fill="#20716b" d="M158 84h46l-29 5 36 6-74-1ZM400 64l-74 9-65 5 20 3-36 3 72 4z"/>
  <g class="dc-estela" fill="#ffec96">
    <path d="m209 74 39 1-22 1 14 2-17 1-2-2h-22Zm8 8 29-1-9 2 5 2-20-1Zm-5 5 28 1-20 1Zm11 5h20l-10 1 7 2-28-2Zm-15 7 48-2-39 5Z"/>
    <path fill="#eafffd" d="M161 83h41l-20 2Zm29 8h25l-12 1Zm42 18h32l-20 1Zm3-15h28l-19 2Z"/>
  </g>
  <g fill="#063442">
    <use href="#dc-abeto" transform="translate(178 43) scale(.63)"/><use href="#dc-abeto" transform="translate(159 32) scale(.81)"/>
    <use href="#dc-abeto" transform="translate(274 38) scale(.72)"/>
    <use href="#dc-abeto" transform="translate(387 15) scale(1.24)"/><use href="#dc-abeto" transform="translate(353 22)"/>
    <use href="#dc-abeto" transform="translate(329 18) scale(1.35)"/>
  </g>
  <path fill="#419067" d="M166 126Q189 110 243 104Q270 90 305 93L352 83Q379 88 400 71V126Z"/>
  <path fill="#8fa94a" d="M218 124Q228 107 267 108Q331 88 380 94L406 78V125Z"/>
  <path fill="#ffe292" d="M370 90Q325 92 343 98Q374 106 350 115L318 122 339 114Q360 107 336 102Q301 93 370 90Z"/>`;
}

function refugio() {
  return `<g transform="translate(326 34)">
    <path class="dc-humo" stroke="#f8e5b8" opacity=".64" stroke-width="3" fill="none" stroke-linecap="round" d="M50 7q-4-5 2-9t2-11"/>
    <path fill="#65322a" d="M44 8h11v20H44Z"/>
    <path fill="#c55636" d="M42 5h15v5H42Z"/>
    <path fill="#7e3d24" d="M6 28 27 9 59 24V59H6Z"/>
    <path fill="#bd6134" d="M6 22 27 9 47 23V58H6Z"/>
    <path fill="none" stroke="#853d27" stroke-width="2" d="M7 33H48M6 40H48M6 47H48M6 54H48"/>
    <path fill="#382635" d="M-2 28 25 2H50L71 27V32H43L25 13 2 34Z"/>
    <path fill="#aa4430" d="M26 3H49L70 26H46Z"/>
    <path fill="#ef9752" d="m26 2 22 25h-6L26 9 3 31l-5-3ZM36 4l19 21h-2L33 4Zm9 0 19 21h-3L42 4Z"/>
    <path fill="url(#dc-fuego)" stroke="#53312d" stroke-width="2" d="M20 34H32V58H20ZM8 35H17V47H8ZM35 35H44V47H35ZM50 35H58V47H50Z"/>
    <path stroke="#7b3a24" d="M25 35V58M7 40H44M50 41H58M12 36v10m27-10v10"/>
    <circle fill="#ffdf76" stroke="#64392e" stroke-width="2" cx="26" cy="24" r="5"/>
    <path fill="#79452d" d="M2 57H62V61H2Z"/>
    <path stroke="#ffc273" stroke-width="2" d="M16 59H37m-24 4H40"/>
  </g>`;
}

export function portadaCuenta() {
  return `<svg class="dc-risco oso-ilu" viewBox="0 0 400 126" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
    ${orilla()}
    ${refugio()}
    <g transform="translate(388 -32) scale(-.69 .69)">
      ${cronista(false, 'grande')}
      <path fill="#d24029" d="M101 143Q144 166 195 143L197 167L148 174L168 207L147 214L128 175L104 168Z"/>
      <path fill="#f47332" d="M101 144Q143 165 195 144V158Q154 181 103 159Z"/>
      <path fill="none" stroke="#ffe294" stroke-width="4" d="M114 152l1 10m13-8 2 10m39-9-1 10m14-14-2 9m-38 39 17-6"/>
      <path fill="#0e484b" d="M156 170H173V188H156Z"/>
      <path fill="#ffde78" d="m164 172 2 6 4 1-4 2-2 5-2-5-4-2 4-1Z"/>
      <g class="dc-saludo">
        <path fill="#165769" stroke="#123e4a" stroke-width="3" d="M179 170L193 128Q205 103 223 122Q232 133 209 164L193 181Z"/>
        <path stroke="#efa446" stroke-width="6" d="m195 142 22 13"/>
        <ellipse fill="#fff4df" stroke="#dfa779" stroke-width="2" cx="209" cy="134" rx="20" ry="21"/>
        <path fill="#e69776" d="M200 140Q209 121 219 140Q212 151 200 140M201 126a3 3 0 1 0-.1 0M210 123a3 3 0 1 0-.1 0M218 126a3 3 0 1 0-.1 0"/>
      </g>
    </g>
    <path fill="#0e4a44" d="M0 127Q150 103 200 115L230 112 252 121 267 118 289 124 322 114 330 120 364 108 401 90V127Z"/>
    <path fill="#ffcf65" d="m223 115-3-7 6 2 4-7 3 10Zm103 7-5-10 8 4 5-7 1 12Zm49-14-5-7 7 1 3-8 4 11Z"/>
  </svg>`;
}
