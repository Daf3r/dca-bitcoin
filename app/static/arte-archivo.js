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

function refugio(nieve) {
  return `<path fill="none" class="mes-humo" d="M123 34c4-7-9-7-3-14" stroke="#fff8d6" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path fill="#653136" d="M97 45l15-14 8 1v-5h6v7l8 9v15h-33Z"/>
    <path fill="#de7a38" d="M101 43l11-10 11 11v12h-22Z"/>
    <path fill="#813b27" d="M97 44l15-15 16 4 10 12-14 1-12-11-12 12Z"/>
    <path fill="${nieve ? '#fff6d8' : '#ffb456'}" d="M95 43l16-16 17 4 11 12-7-2-4 2-15-12-13 14Z"/>
    <path fill="#fff0a8" d="M104 45h5v5h-5Zm10-2h5v13h-5Zm13 3h4v5h-4Z"/>`;
}

/** 122 · Viñetas de la bitácora. La hora y la vegetación cambian con el mes,
 * sin relación con importes, transacciones ni rendimiento. */
export function sierraDelMes(mes) {
  const n = Number(mes.slice(5)), fiestas = n === 12 || n === 1;
  const [cielo, luz, monte, falda, lago, pino] = [
    ['#539bb0', '#ffecac', '#66879b', '#28475f', '#28878d', '#133a41'],
    ['#f49f73', '#fff4ac', '#be7471', '#714556', '#58a499', '#173d4b'],
    ['#abcac3', '#fff7cd', '#538795', '#244f60', '#42a4a5', '#174750'],
    ['#334675', '#fff2bf', '#626b9e', '#25385a', '#3e7194', '#112e43'],
  ][Math.floor((n % 12) / 3)];
  const sol = 99 + (n % 3) * 9;
  const noche = n > 8 && n < 12;
  const ramas = n >= 3 && n <= 5 ?
    '<path fill="#ffad8a" d="M22 55a8 7 0 1 1 1-13q8-9 12 0a7 7 0 0 1-2 11l-5-6Z"/><path fill="#ffe3a3" d="M27 38l4 3-4 3-4-2Z"/>' :
    '<path fill="#286461" d="M26 34l8 14h-4l7 11-11-3-10 3 7-11h-5Z"/><path fill="#619885" d="M26 34l8 14-8-4 9 12-9-4Z"/>';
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
  return `<svg class="mes-sierra" viewBox="0 0 156 70" aria-hidden="true" focusable="false">
    <path fill="${cielo}" d="M0 68Q33 16 74 5Q92 0 144 0Q156 0 156 14V70H0Z"/>
    <circle cx="${sol}" cy="17" r="16" fill="${luz}" opacity=".22"/>
    <circle cx="${sol}" cy="17" r="10" fill="${luz}"/>
    <path fill="#fff9dc" opacity=".7" d="M49 22h29l-10-4-6 2-5-2ZM122 13h32l-15-5-7 3Z"/>
    ${noche ? '<path fill="#fff5ba" d="M80 7l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM132 8h2v2h-2ZM61 13h2v2h-2Z"/>' : ''}
    <path fill="${monte}" d="M24 46l29-20 17 13 14-10 13 3 23-8 10 7 26-18v37H24Z"/>
    <path fill="${falda}" d="M7 57l35-27 9 5 19-20 5 3 7-8 28 30 14-9 13 6 19-11v29H7Z"/>
    <path fill="#90b8be" d="M53 39l17-24 5 3 7-8-3 14-9 9-2-6-6 13ZM89 27l8 6 10 6-6 1Z"/>
    <path fill="#fff9e6" d="M28 42l14-12 8 5-8-1-3 4-1-2ZM52 34l18-19 5 3 7-8 21 23-12-7-3 1-6-9-6 8-6-5-4 8-2-3Z"/>
    <path fill="${pino}" d="M12 52l17-8 8 1 3-9 3 9 6-7 2 6 24-4 9-7 2 6 5-9 2 9 42 4 21-10v27H12Z"/>
    <path fill="${lago}" d="M9 62l17-14 130-5v27H0Z"/>
    <path fill="${luz}" opacity=".86" d="M68 46h45l-24 3h13l-16 3 7 1-17 3 6-6-8-1ZM34 61h72l-28 2 12 1-23 2 2-2Z"/>
    <path fill="${pino}" d="M0 68l14-11 1-10 6 9 5-7 2 8 15 10 29-1 32-13 21-3 31-13v33H0Z"/>
    ${ramas}
    ${refugio(fiestas)}
    <path fill="${fiestas ? '#f9f0d8' : '#9cc66a'}" d="M84 62l26-7 18 2 18-8 10 3v12l-25-3-20 2-18-2Z"/>
    <path fill="${pino}" d="M142 18l9 17-4-1 8 12-6-2 7 11-14-2-12 3 7-12-6 3 8-14-5 2Z"/>
    <path fill="#4c9e79" d="M142 18l9 17-9-5 4 7-4-1 10 9-10-3 10 12-10-4Z"/>
    ${fiestas ? `<path fill="#ffda66" d="M142 11l2 5 6 .3-5 4 2 6-5-3-5 3 2-6-5-4 6-.3Z"/>
      <path stroke="#ffe18d" stroke-linecap="round" stroke-width="3.6" d="M141 29h.1m4 6h.1m-6 5h.1m8 3h.1m-4 6h.1m-6 1h.1"/>` : ''}
    <g transform="translate(1 16) scale(1.18)">${paseo}</g>
  </svg>`;
}

// 406 · El sendero de la Historia y el vivero del archivo. El centro siempre
// mide lo mismo que el oso que pisa la orilla. A los lados se abre el valle.
export function primeraPagina(historia) {
  const id=historia?'dh-sol':'ar-luna';
  const pinares = (tono, arboles) => `<g fill="${tono}">${arboles.map(([x,y,s]) =>
    `<use href="#${id}-pino" transform="translate(${x} ${y}) scale(${s})"/>`
  ).join('')}</g>`;
  const picos = (x,y,s,reflejo=1) => `<g transform="translate(${x} ${y}) scale(${s*reflejo} ${s})">
    <path fill="${historia?'#a56665':'#42587f'}" d="M-216 81-141 45-118 55-71 23-52 37-17 12-11 14 0 0 19 25 32 22 64 42 78 30 93 46 139 27 207 81Z"/>
    <path fill="${historia?'#744663':'#303d69'}" d="M-56 81 0 0 19 25 32 22 64 42 106 81ZM-141 45-128 66-109 74-118 55ZM-71 23-66 51-53 57-52 37ZM139 27 148 64 170 81H207Z"/>
    <path fill="${historia?'#fff0cc':'#b7d6df'}" d="M-35 25-17 12-11 14 0 0 19 25 32 22 49 33 30 29 21 34 9 22 6 25-1 13-9 26-13 21-19 27-21 22ZM-90 36-71 23-52 37-68 32-69 38-77 32ZM119 36 139 27 154 39 137 34 133 37 128 35Z"/>
  </g>`;
  const manana=`<circle cx="75" cy="51" r="45" fill="#ffd58b" opacity=".21"/>
    <circle cx="75" cy="51" r="32" fill="#ffdc89" opacity=".38"/>
    <circle cx="75" cy="51" r="21" fill="#fff6bb"/>
    <path fill="#ffeac1" opacity=".72" d="M-292 40h75q8-10 23-6 17-22 43-3 16-4 29 9h39ZM-48 54q8-12 23-6 16-24 42-4 7-2 15 10ZM167 47q7-11 24-7 17-20 37-5 12-5 20 5l62 7Z"/>
    <path class="ar-vuelo" fill="none" stroke="#553952" stroke-linecap="round" stroke-width="2"
      d="M-34 26q6 0 9 5 3-7 8-8m-38 13q4 0 7 4 2-4 6-6m24 4q4 0 6 3 1-4 6-5"/>`;
  const noche=`<circle cx="-73" cy="36" r="32" fill="#f6daa6" opacity=".08"/>
    <circle cx="-73" cy="36" r="23" fill="#ffdfab" opacity=".16"/>
    <path fill="#fff2bc" d="M-65 24A14 14 0 1 0-59 40 12 12 0 0 1-65 24Z"/>
    <path stroke="#fff9d2" stroke-width="2.6" stroke-linecap="round" d="M-292 33h.1M-173 17h.1M-142 43h.1M-32 22h.1M29 36h.1M112 40h.1M194 19h.1M254 35h.1M402 16h.1"/>
    <path fill="none" stroke="#b2eaff" opacity=".42" stroke-dasharray="2 3" d="M-14 37 8 19 43 23 57 13 86 37"/>
    <path fill="#ffdc92" d="M8 13l1 5 5 1-5 1-1 5-1-5-5-1 5-1ZM43 18l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM57 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>`;
  const camino=`<path fill="#ffc576" d="M-136 164q5-15 79-24l102-17-35-12 43 9q10 8-38 14t-92 30Z"/>
    <path fill="#7d3923" d="M71 144V73h6v71Z"/>
    <path fill="#c17c4b" d="M72 136V73h3v63Z"/>
    <path fill="#a54a2d" d="M52 93h36l12 9-12 8H52Z"/>
    <path fill="#f59b56" d="M51 91h37l12 9-12 6H51Z"/>
    <path fill="#fff0b8" d="M55 102l8-9 4 5 3-4 7 8Zm24-5h6v-3l7 5-7 5v-3h-6Z"/>
    <path fill="#ff7734" d="M75 77q7-5 15-2t17-2l-5 7 5 4q-7 4-16 1t-16 2Z"/>
    <path fill="#ffe7a2" d="M74 85v-7l-3-4 3-4 3 4-2 4Z"/>`;
  const vivero=`<ellipse cx="-77" cy="142" rx="31" ry="5" fill="#0c1e32"/>
    <path fill="#bb5d44" d="M-93 120h32l-5 20h-22Z"/>
    <path fill="#f68e50" d="M-93 120h15l1 20h-11Z"/>
    <path fill="#ffb963" d="M-96 117h38v7h-38Z"/>
    <use href="#${id}-pino" fill="#218478" transform="translate(-77 119) scale(.63)"/>
    <path fill="#98d996" d="m-77 80-6 15 6-4Zm0 14-11 12 11-4Zm0 11-13 8 13-2Z"/>
    <path fill="#582e31" d="M50 143h56v-9H50ZM52 134h43v-10H52Z"/>
    <path fill="#f9ce89" d="M55 140h49v-4H55ZM58 132h35v-6H58Z"/>
    <path fill="#e46140" d="M49 134h11v9H49Z"/>
    <path fill="#18a39a" d="M52 124h12v10H52Z"/>
    <circle class="ar-llama" cx="76" cy="109" r="41" fill="url(#${id}-luz)"/>
    <path fill="none" stroke="#162b3d" stroke-width="3" d="M71 94q0-13 5-13t5 13"/>
    <path fill="#173445" d="M61 98l11-8h8l11 8-5 2-1 18 5 6H62l5-6-1-18Z"/>
    <path fill="#f69c3e" d="M69 100h14l-1 17H70Z"/>
    <path fill="#fff2a7" d="M71 101h10l-1 14h-8Z"/>
    <path fill="#ffe298" d="M64 122h24v2H64ZM62 97h28v2H62Z"/>`;
  return `<span class="ar-paisaje" aria-hidden="true"><svg viewBox="-840 0 1680 164" preserveAspectRatio="xMidYMax slice" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-cielo" x2="0" y2="1">
        <stop stop-color="${historia?'#864666':'#081535'}"/>
        <stop offset=".4" stop-color="${historia?'#ffac79':'#394885'}"/>
        <stop offset=".76" stop-color="${historia?'#ffebae':'#bc869e'}"/>
      </linearGradient>
      <radialGradient id="${id}-luz"><stop stop-color="#fff2a7"/><stop stop-color="#ffa849" offset="1" stop-opacity="0"/></radialGradient>
      <path id="${id}-pino" d="M0-62-11-38-6-40-16-23-8-26-22-7-3-11-3 0H3V-11L21-8 9-27 16-24 6-42 11-38Z"/>
    </defs>
    <path fill="url(#${id}-cielo)" d="M-840 0H840V164H-840Z"/>
    ${historia?manana:noche}
    ${picos(-587,26,1.46)}${picos(-299,53,.94,-1)}${picos(-94,52,.85)}
    ${picos(103,60,.78,-1)}${picos(285,36,1.18)}${picos(605,8,1.47,-1)}
    <path fill="${historia?'#484556':'#1d3650'}" d="M-840 70-615 56-310 85-219 55-102 87-53 98 52 89 132 76 219 95 390 59 462 79 601 60 840 50V164H-840Z"/>
    <path fill="${historia?'#ef9b69':'#7068a6'}" d="M-114 97H158V132H-114Z"/>
    <path fill="#fff2b4" opacity=".66" d="M-62 100h41v2H-62ZM22 105h78v2H22Zm25 5h23v1H47ZM-75 107h22v1H-75Z"/>
    ${pinares(historia?'#345554':'#1d3741',[[-315,98,1.2],[-253,104,.65],[-174,105,.69],[-132,109,.88],[-105,107,.74],[-65,114,.46],[54,101,.51],[135,111,.84],[156,104,.64],[190,112,.8],[338,94,.72]])}
    <path fill="${historia?'#275552':'#133745'}" d="M-840 115-587 95-393 117-220 84-123 92-38 118 44 120 139 96 234 101 396 88 547 96 840 73V164H-840Z"/>
    ${pinares(historia?'#183b41':'#0b2338',[[-478,115,1.55],[-339,117,.91],[-211,109,1.4],[-152,128,1.19],[-110,130,1.1],[-91,128,.67],[119,130,1.31],[181,121,1.04],[228,115,1.17],[267,110,.87],[408,105,1.45]])}
    <path fill="${historia?'#b97952':'#335d5a'}" d="M-350 164Q-181 120-66 118L11 112 130 127 317 164Z"/>
    <g transform="translate(${historia?145:-485} 30) scale(1.46)">${refugio(false)}</g>
    ${historia?camino:vivero}
    <path fill="#092835" d="M-840 107-613 112-428 104-278 121-245 113-143 144-115 136-75 155-29 164H-840ZM840 164H21L95 135 134 140 242 111 272 118 377 109 490 119 592 102 840 105Z"/>
    <path fill="#145053" d="M-553 161q28-35 79-23 9-32 37-15 56-43 96 15 23-8 87-2l112 28Zm1091 3q-16-31-73-31-40-48-83 5-40-36-84-1l-94 17 7 10Z"/>
    <path fill="#206665" opacity=".78" d="M-515 164q28-29 65-6 30-36 82 6Zm832 0q41-44 87-4 63-30 88 4Z"/>
    <path fill="#ffa646" d="M-462 144l-5-8 8 3 1-6 5 9-9 5Zm51-22 4-7 4 5-5 6Zm12 16 4-7 5 9-5 3ZM409 124l5-7 5 8-5 6Zm24 26-1-5 5 1 1-7 5 8-5 5Z"/>
    <path fill="#568777" d="M-134 154l-11-16 14 10-2-20 8 16 12-10-8 17Zm259-4-14-14 12 6-2-16 8 16 13-11-5 18Z"/>
    <path fill="#ffc268" d="M-137 138l-3-7 7 3-3 6Zm20 3-1-6 6 2-2 6Zm223 6-4-7 8 1 3 5Zm25-12 4-7 4 7-5 6Z"/>
  </svg></span>`;
}
