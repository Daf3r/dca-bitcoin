// Miniaturas del mapa. Solo reciben tema, diseño del banderín y fase 0–4.
// Nombres, fechas e importes se escriben como texto fuera de la ilustración.
import { cronista } from './arte-osos-poses.js';

export const BANDERAS = { sol: 'Sol', luna: 'Luna', pino: 'Pino', flor: 'Flor' };
const signos = {
  sol: ['#b7431a', 'M0-9L2-5 7-6 5-2 9 1 5 3 6 7 2 6 0 10-2 6-7 7-6 2-10 0-6-2-7-7-2-5Z'],
  luna: ['#4643a2', 'M6-7A9 9 0 1 0 7 6A8 8 0 0 1 6-7Z'],
  pino: ['#087057', 'M0-10L-7 0H-4L-9 6H-2V10H2V6H9L4 0H7Z'],
  flor: ['#ae2857', 'M0-3C-9-15-13-2-5 0C-17 6-4 12 0 5C7 14 15 3 5 0C15-6 4-13 0-3Z'],
};

export function bandera(id, atributos = '') {
  const [fondo, d] = signos[id] ?? signos.sol;
  return `<svg ${atributos} viewBox="0 0 50 34" aria-hidden="true" focusable="false"><path d="M1 4Q10-1 24 3T49 4L41 17 48 28Q42 32 24 29T1 31Z" fill="${fondo}"/>
    <path d="M32 7L44 6L37 16L43 26Q35 28 29 26Z" fill="#220d31" opacity=".23"/>
    <path fill="#fff5b6" transform="translate(18 16)" d="${d}"/></svg>`;
}

function pinos() {
  let d = '';
  for (let i = 0; i < 37; i++) {
    const h = 13 + Math.round(11 * Math.cos(i * .72) + 6 * Math.sin(i * .35)) + (i < 7 || i > 30 ? 24 : 6);
    d += `M${i * 13} ${133 - h}l7 ${h * .52}h-3l7 ${h * .48}h-21l6 -${h * .48}h-3Z`;
  }
  return d;
}
const bosque = pinos();

function obra(familia, fase) {
  const casa = familia
    ? `<path fill="#8c4430" d="M25 102V71L53 55L83 72V102Z"/>
      <path fill="#ffb75d" d="M27 102V71L52 56L68 70V102Z"/>
      <path fill="#bc433a" d="M16 74L49 48L75 52L94 74H67L50 57L24 77Z"/>
      <path fill="#ffe5a6" d="M17 73L49 48L70 73L67 75L49 55L23 77Z"/>
      <path fill="#673431" d="M44 102V84A6 6 0 0 1 56 84V102ZM32 80H40V92H32ZM59 80H66V92H59Z"/>
      <path fill="#fff4ad" d="M33 81H39V90H33ZM60 81H65V90H60ZM72 80H78V89H72Z"/>`
    : `<path fill="#2d2c54" d="M25 101V70Q51 17 80 69V101Z"/>
      <path fill="#b27390" d="M30 101V75H71V101ZM22 70A30 30 0 0 1 82 70Z"/>
      <path fill="#efac88" d="M27 68Q35 41 53 41Q39 48 40 68Z"/>
      <path fill="#282842" d="M18 69H85V75H18ZM44 101V88A7 7 0 0 1 58 88V101Z"/>
      <path fill="#97b8c7" d="M52 60L80 32L92 50L58 67Z"/>
      <path fill="#ffcc93" d="M73 34L79 29L97 49L90 54ZM34 82H40V93H34ZM62 82H68V93H62Z"/>`;
  return `<g transform="translate(5 39)">
    <path fill="#2b2233" d="M4 99H103V105H4Z"/>
    ${fase < 2 ? `<path fill="#e68547" d="M16 99L41 64L82 72L98 99Z"/><path fill="#ffd26e" d="M16 99L41 64L63 99Z"/><path fill="#45324b" d="M27 99L41 78L55 99Z"/>` : casa}
    ${fase >= 1 ? `<path fill="#603020" d="M2 109V88H7V109ZM21 109V88H26V109ZM80 109V88H85V109ZM98 109V88H103V109Z"/>
       <path fill="#e1a071" d="M0 94V90H30V94ZM77 94V90H105V94Z"/>` : ''}
    ${fase >= 3 ? `<path d="M5 88H-1V75H10V88ZM101 88H95V75H106V88Z" fill="#ffb64d"/>
      <path fill="#fff4ac" d="M1 77H7V85H1ZM97 77H103V85H97Z"/><path class="cm-luz" fill="#fff7a2" opacity=".28" d="M4 99A18 18 0 1 1 4.1 99M101 99A18 18 0 1 1 101.1 99"/>` : ''}
  </g>`;
}

const monolito = `<g class="cm-hito">
  <path fill="#3d3a45" d="M321 148V141H329L337 100H355L364 141H371V148Z"/>
  <path fill="#ffca69" d="M318 143H373V148H318ZM330 139L337 101H346V139Z"/>
  <path fill="#da743a" d="M346 101H355L362 139H346Z"/>
  <path fill="#fff0a4" d="M346 74L352 84L365 87L355 97L358 110L346 103L334 110L336 97L327 87L340 85Z"/>
  <path fill="#e99a32" d="M346 76V93L356 108L354 96L363 88L351 85Z"/>
</g>`;

export function cumbreIlustrada(tipo, emblema, fase) {
  const familia = tipo === 'familia';
  const fondo = familia ? '#679c9c' : '#756788', valle = familia ? '#27635a' : '#353456';
  const pico = familia ? 207 : 248;
  const banderaSvg = bandera(emblema, 'width="48" height="33"');
  return `<svg viewBox="0 0 468 166" class="cm-lamina oso-ilu" aria-hidden="true" focusable="false">
    <circle fill="#fff3a4" cx="${familia ? 336 : 122}" cy="54" r="30"/>
    ${familia ? `<path class="cm-brisa" fill="#fff9dc" d="M-10 48Q24 39 41 42Q65 17 96 42L138 48ZM269 68Q289 50 320 61Q352 54 381 68Z"/>`
      : `<path fill="#fff4ad" class="cm-luz" d="M21 21h4v4h-4ZM183 21h3v3h-3ZM343 56l3-7 3 7 6 2-6 2-3 6-3-6-6-2ZM380 28h4v4h-4ZM75 33h3v3h-3ZM431 51h4v4h-4Z"/>`}
    <path fill="${fondo}" d="M0 120V61L57 86L98 63L130 73L171 48L258 87L322 67L350 76L402 40L468 83V120Z"/>
    <path fill="${valle}" d="M0 120V82L80 96L168 71L248 108L401 55L468 78V120Z"/>
    <path fill="${familia ? '#51b1b4' : '#aa8da4'}" d="M0 111H468V142H0Z"/>
    <path class="cm-luz" fill="#fff6b8" d="M140 116H203L187 118H144ZM267 121H328L300 124H265ZM194 127H250L236 129H189Z"/>
    <g transform="translate(${pico - 220} 0)">
      <path fill="${familia ? '#275670' : '#363454'}" d="M57 110L119 94L157 71L174 72L202 51L220 41L238 52L264 68L295 75L316 95L355 111Z"/>
      <path fill="${familia ? '#71b2ac' : '#c88983'}" d="M57 110L119 94L157 71L174 72L202 51L220 41L204 77L175 83L163 96Z"/>
      <path fill="#fff0ce" d="M166 76L199 51L220 41L245 56L272 71L242 64L249 76L222 60L211 74L202 62Z"/>
      <path fill="#bec8d6" d="M220 41L245 56L272 71L242 64L249 76L222 60L211 74Z"/>
      <path d="M220 42V7" stroke="#4b3443" stroke-width="4"/>
      <g transform="translate(220 5)"><g class="cm-izar">${banderaSvg}</g></g>
    </g>
    <path d="${bosque}" fill="${valle}"/>
    <path fill="${familia ? '#83bd5d' : '#7b7795'}" d="M0 128Q73 112 176 133Q227 143 329 124T468 131V166H0Z"/>
    <path fill="${familia ? '#347352' : '#3f456c'}" d="M0 151Q123 118 214 149Q266 162 363 138T468 146V166H0Z"/>
    <path fill="#f2b675" d="M48 139H61Q73 144 130 149T188 166H138Q137 159 89 154T48 139Z"/>
    ${obra(familia, fase)}
    ${fase === 4 ? monolito : ''}
    <g class="cm-guia"><ellipse fill="#12203a" opacity=".5" cx="415" cy="155" rx="41" ry="6"/>
    <g transform="translate(339 45) scale(.51)">${cronista(false, familia ? 'mameluco' : 'chico')}
      <path fill="#d35c2f" d="M111 165Q145 177 185 165V179Q147 190 111 178Z"/>
      <path fill="#f1c5a3" d="M127 194a11 10 0 1 0-.1 0M174 194a11 10 0 1 0-.1 0"/></g></g>
    <path fill="#ffdd76" d="M253 147l-6-8 8 3 6-5-1 9ZM280 160l-4-7 7 2 4-7 2 9ZM312 145l-4-8 6 3 5-7 2 11Z"/>
    <path class="cm-confeti" fill="#ffdf77" d="M41 43l6-10 5 11 10 3-11 5-4 10-5-10-10-4ZM171 93l5-11 5 10 12 4-12 4-4 10-5-11-11-3ZM309 47l6-13 5 12 12 4-12 5-4 9-6-10-11-4ZM403 37l6-11 6 11 12 3-11 5-7 12-4-11-12-6Z"/>
  </svg>`;
}
