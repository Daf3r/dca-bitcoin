// Osos del archivo. La ilustración no recibe los movimientos ni los nombres.
import { pose } from './arte-osos-poses.js';

export function archivo(tarea) {
  const buscar = tarea === 'buscar';
  const carpeta = `<path fill="#a7542a" d="M55 44H75L80 49H100V78H55Z"/>
    <path fill="#ffe9bf" d="M60 42 96 46 93 69 58 67Z"/>
    <path fill="none" stroke="#bf7054" stroke-width="2" d="M64 47 89 50M64 52 82 54"/>
    <path fill="#f6a247" d="M55 53H103L99 78H55Z"/>
    <path fill="#ffe390" d="M56 54H102L101 58H56Z"/>
    <path fill="#177572" d="M68 59H86V69H68Z"/>
    <path class="ar-guia" fill="#fff8d9" d="M74 60H80V64H84L77 70 70 64H74Z"/>`;
  const cartera = `<path fill="#763628" d="M53 52Q53 45 59 45H94V74H53Z"/>
    <path fill="#eda144" d="M54 50H99V74Q98 79 92 79H60Q54 78 54 75Z"/>
    <path stroke="#fff1ac" fill="none" stroke-width="1.6" stroke-dasharray="3 2" d="M57 54H96V75H57Z"/>
    <path fill="#a03f2d" d="M105 58H90Q80 65 90 70H105Z"/><circle fill="#ffe395" cx="92" cy="64" r="3"/>
    <path fill="#ffd473" d="M81 19 84 26 91 29 84 32 81 39 78 32 71 29 78 26Z"/>`;
  const libro = `<g class="ar-lomo"><path fill="#166453" d="M59 48 93 43 101 76 64 79Z"/>
    <path fill="#ffdb98" d="M62 47 92 42 100 72 66 76Z"/>
    <path fill="#26967c" d="M58 47 90 41 99 70 65 76Z"/>
    <path fill="#ffe18b" d="M64 46 66 45 73 74 71 75Z"/>
    <path fill="none" stroke="#fff1bf" stroke-width="3" d="M73 56 79 60 86 50"/></g>`;
  return `<svg class="ar-oso ar-${tarea}" aria-hidden="true" focusable="false" viewBox="0 0 110 84">
    <ellipse cx="55" cy="77" rx="49" ry="5" fill="currentColor" opacity=".1"/>
    <g transform="translate(1 5)">${pose(buscar || tarea === 'listo' ? 'lee' : 'mochila', { tam:76, plantar:false })}</g>
    ${buscar ? carpeta : tarea === 'wallet' ? cartera : libro}
  </svg>`;
}

// 345 · Una sola cara para las tres fichas. El objeto que lleva el oso
// identifica la acción incluso cuando se edita y el selector está oculto.
export function escribano(tipo) {
  const cartera = `<rect x="17" y="57" width="60" height="28" rx="7" fill="#883e2a"/>
    <path fill="#ffd57b" d="m22 58 43-6 4 19-45 5Z"/><rect x="17" y="61" width="61" height="25" rx="6" fill="#d86836"/>
    <rect x="21" y="64" width="51" height="18" rx="3" stroke="#ffe9af" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
    <rect x="50" y="66" width="25" height="15" rx="6" fill="#80382b"/><circle cx="58" cy="73" r="4" fill="#ffce46"/>`;
  const carta = `<rect x="16" y="56" width="62" height="31" rx="5" fill="#c5732f"/>
    <rect x="18" y="57" width="58" height="27" rx="4" fill="#ffde97"/>
    <path fill="#fff9e8" d="m18 58 29 16 29-16Z"/>
    <path fill="none" stroke="#bd732c" stroke-width="2.6" d="m18 58 29 16 29-16"/>
    <circle cx="47" cy="72" r="8" fill="#cb4327"/><path fill="#ffdf72" d="m42 72 7-5v3h4v4h-4v3Z"/>`;
  const libro = `<path fill="#0a4b47" d="M13 58Q36 52 45 60Q56 53 77 57L79 86Q53 84 45 90Q35 85 15 88Z"/>
    <path fill="#fff0bd" d="M14 56Q36 52 45 59L45 85Q36 80 16 82Z"/>
    <path fill="#fffbed" d="M45 59Q57 53 74 55L76 81Q55 79 45 85Z"/>
    <path stroke="#d2975d" stroke-width="2.3" fill="none" d="M45 59V85M23 63Q34 62 39 65M23 69Q33 68 38 71M52 75H59"/>
    <path fill="#de5427" d="M30 75H36V88L33 85L30 88Z"/>
    <g class="ar-lapiz">
      <path fill="#63352c" d="m57 78 3-13 10 7Z"/>
      <path fill="#ffce84" d="m59 74 1-9 10 7-8 3Z"/>
      <path fill="#ce5127" d="m60 65 22-29 10 7-22 29Z"/>
      <path fill="#ffb528" d="m60 65 22-29 6 4-22 29Z"/>
      <path fill="#f58372" d="m79 40 6-7q2-3 6-1l3 3q3 2 0 6l-5 6Z"/>
      <path fill="#c2ece7" d="m78 41 3-4 10 7-3 4Z"/>
      <circle cx="75" cy="64" r="8" fill="#db8955"/><circle cx="75" cy="62" r="7" fill="#fff0d2"/>
    </g>`;
  const escribe = tipo === 'compra';
  return `<svg class="ar-oso" viewBox="0 0 98 92" aria-hidden="true" focusable="false">
    <path fill="#ffce58" d="m86 5 2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM6 42l1 4 5 2-5 1-1 5-2-5-4-1 4-2Z"/>
    <path fill="#19767a" d="M9 81Q7 42 42 42Q82 43 82 81Q44 97 9 81Z"/>
    <g transform="rotate(-6 44 34)">
      <g stroke="#c47745" stroke-width="2" fill="#ffedc9"><circle cx="17" cy="22" r="11"/><circle cx="70" cy="22" r="11"/></g>
      <path fill="#c87558" d="M11 22a6 6 0 1 1 12 0 6 6 0 1 1-12 0M64 22a6 6 0 1 1 12 0 6 6 0 1 1-12 0"/>
      <path fill="#ea9958" d="M11 39C11 1 78 0 77 39Q76 62 44 63Q12 62 11 39Z"/>
      <path fill="#ffebc7" d="M12 37C11 0 77 1 76 37Q75 59 44 59Q13 59 12 37Z"/>
      <ellipse cx="44" cy="45" rx="14" ry="11" fill="#fffaf0"/>
      <path fill="#ff9877" d="M18 42a5 2.6 0 1 1 10 0 5 2.6 0 1 1-10 0M60 42a5 2.6 0 1 1 10 0 5 2.6 0 1 1-10 0"/>
      <g fill="#392834"><circle cx="30" cy="35" r="4.4"/><circle cx="58" cy="35" r="4.4"/><path d="M38 41Q38 36 44 37Q50 36 50 41L44 46Z"/></g>
      <g fill="white"><circle cx="31" cy="34" r="1.5"/><circle cx="59" cy="34" r="1.5"/></g>
      <path d="M37 47q4 4 7-2 4 6 7 2" stroke="#392834" stroke-width="2.7" stroke-linecap="round" fill="none"/>
      <path fill="#0a484e" d="M14 24Q13 6 47 5Q69 7 71 21Z"/>
      <path fill="#218485" d="M15 21Q14 7 41 5Q54 8 56 18Z"/>
      <path fill="#0b505a" d="M16 21Q48 11 76 19Q77 24 60 24L15 25Z"/>
      <path fill="none" stroke="#ffad3b" stroke-width="3" d="M18 20Q40 13 68 18"/>
      <circle fill="#ffcf5a" cx="41" cy="6" r="4"/>
    </g>
    ${escribe ? libro : tipo === 'venta' ? cartera : carta}
    <g fill="#ffedcf" stroke="#da9355" stroke-width="2">
      <circle cx="15" cy="69" r="8"/>${escribe ? '' : '<circle cx="78" cy="69" r="8"/>'}
    </g>
  </svg>`;
}

/** 122 · Viñetas de la bitácora. La hora y la vegetación cambian con el mes,
 * sin relación con importes, transacciones ni rendimiento. */
export function sierraDelMes(mes) {
  const n = Number(mes.slice(5));
  const [cielo, luz, monte, falda, lago, pino] = [
    ['#84cacc', '#fff0b4', '#62969d', '#345d72', '#54ada8', '#184d50'],
    ['#f4bc95', '#fff4bb', '#bc7975', '#785968', '#73a7a6', '#204a52'],
    ['#acc9c0', '#fff3cf', '#6d989a', '#377471', '#72b6af', '#174750'],
    ['#394f7b', '#fff1c5', '#587499', '#2b4662', '#45708d', '#10343e'],
  ][Math.floor((n % 12) / 3)];
  const sol = 51 + (n % 3) * 12;
  const ramas = n >= 3 && n <= 5 ? '<path d="M12 30a6 6 0 1 1 0-12 7 7 0 0 1 12 6 5 5 0 0 1-5 6Z" fill="#fa9385"/>' : '';
  const fiestas = n===12 || n===1;
  // En las viñetas de diciembre y enero el pino lleva luces.
  const paseo = `<g class="mes-cayuco">
    <path fill="#ffe4a8" opacity=".76" d="M27 37h35l-8 1 5 1H39l5-1Z"/>
    <path fill="#253b45" d="M40 28q0-5 5-6 8 0 8 9l-7 3-6-2Z"/>
    <path fill="#e99961" d="M39 23a2.4 2.4 0 1 1 4-2l5-1a2.4 2.4 0 1 1 3 3q1 8-6 7t-6-7"/>
    <path fill="#ffedcc" d="M40 23q4-7 10-1 4 7-5 7t-5-6"/>
    <path stroke="#31252d" stroke-linecap="round" stroke-width="1.25" d="M44 24h.2m4.3 0h.2m-3.1 1.5h1"/>
    <path stroke="${fiestas?'#f74d37':'#ffc055'}" stroke-width="2.2" fill="none" d="M40 28q6 3 12 0m-11 1-3 2"/>
    <path fill="#994a2d" d="m32 31 13 3 16-4-6 7H39Z"/><path fill="#ffa448" d="m32 31 15 1 14-2-3 3-12 2-10-1Z"/>
    <path fill="#ffe0a0" d="m54 24 1 1-13 13-5 2 3-4Z"/>
  </g>`;
  return `<svg class="mes-sierra" viewBox="0 0 104 44" aria-hidden="true" focusable="false">
    <path d="M0 39Q16 28 38 8Q45 2 67 2H94Q104 2 104 12V44H0Z" fill="${cielo}"/>
    <circle cx="${sol}" cy="14" r="8" fill="${luz}"/>
    <path d="M31 18h11l3-3 4 2h6m28-7h9" fill="none" stroke="#fffbe2" stroke-opacity=".7" stroke-linecap="round" stroke-width="1.7"/>
    <path d="M6 35l30-18 13 8 19-6 14 9 22-14v29H6Z" fill="${monte}"/>
    <path d="M0 41l21-16 9 3 18-18 18 20 9-2 29 7v9H0Z" fill="${falda}"/>
    <path d="M37 21l11-11 9 10-8-4-3 4-2-2Z" fill="#fff6dd"/>
    <path d="M14 31h90v11H14Z" fill="${lago}"/>
    <path d="M${sol-8} 32h17l-12 2h8l-6 2h3l-5 2 2-3-6-1Z" fill="${luz}"/>
    <path d="M0 42l10-6 7-2V22h2v12l25 3 20 5 22-8 2-1h-5l5-8h-3l5-9 5 9h-3l4 6 2-1 6-6v20H0Z" fill="${pino}"/>
    ${fiestas ? `<path d="m89 11 1 3 3 .2-2.3 2 1 3-2.7-1.6-2.6 1.5 1-3-2.4-2 3-.1Z" fill="#ffdd6d"/>
      <path stroke="#ffd06a" stroke-linecap="round" stroke-width="2.2" d="M88 23h.1m4 2h.1m-.1 4h.1m-6 1h.1m4 2h.1"/>
      <path fill="#ffeacb" opacity=".86" d="M34 30h-2l3-5 3 1 10-9 7 9 2-1 6 6-11-5-3-4-6 5-2-1Zm47-19h1v1h-1Zm-13 6h1v1h-1ZM93 6h1v1h-1ZM58 7h1v1h-1Z"/>` : ''}
    ${paseo}
    ${ramas}
  </svg>`;
}
