// Campamentos 78 y 83. El mismo valle en una franja de 80–110 px.
// El fondo llena la tarjeta, la familia y el albergue conservan su escala.
import { casaEnColor, perfil } from './arte-altura.js';
import { refugioDeHito } from './lib.js';
import { campistas } from './arte-osos-poses.js';

// Un almácigo de cuatro días. La fecha del cielo sigue al almanaque del libro.
// Alternar lector y corredor entre floraciones deja ver ambos sin cambiar de etapa.
export function paradaTramo(desde, hechas, cielo, lluvia, fiesta = '', fecha = '') {
  const refugio = refugioDeHito(desde);
  if (cielo === 'noche') return { refugio, actividad: 'fogata' };
  if (cielo === 'amanecer') return { refugio, actividad: 'cafe' };
  if (lluvia) return { refugio, actividad: 'lluvia' };
  if (cielo === 'atardecer') return { refugio, actividad: 'merienda' };
  if (fiesta === 'navidad') return { refugio, actividad: 'nieve' };
  const dia = Math.floor(Date.parse(fecha) / 864e5);
  const ciclo = Number.isFinite(dia) ? ((dia % 8) + 12) % 8 : 2;
  const flor = (hechas + Math.floor(ciclo / 4)) % 2 ? 'mariposa' : 'lectura';
  return { refugio, actividad: ['siembra', 'riego', flor, 'pesca'][ciclo % 4] };
}

const casas = {
  cabana: `<path class="tr-humo" d="M120 27q3-6-7-9t-2-9q7-4 11 0-8 3-3 6t4 12Z"/>
    <path class="tr-muro" d="M82 65V39l20-15 26 8 11 10v22ZM119 33V21h7v15Z"/>
    <path class="tr-madera" d="M83 63V42l19-13 19 13v21Z"/>
    <path class="tr-tabla" d="M84 46h37M84 52h37M84 58h37M123 48h16M123 55h16M123 61h16"/>
    <path class="tr-teja" d="M76 41l25-21 27 5 17 19h-23l-20-17-21 17Z"/>
    <path class="tr-solana" d="M76 41l25-21 23 22-2 2-20-17-21 17ZM80 62h45v3H80Z"/>
    <path class="tr-muro" d="M96 63V44a6 6 0 0 1 12 0v19ZM86 48h7v9h-7Zm25 0h7v9h-7Z"/>
    <path class="tr-luz" d="M88 49h4v6h-4Zm24 0h5v6h-5Zm-13-4a3 3 0 0 1 6 0v5h-6Zm27 2h4v7h-4Zm6 0h4v7h-4Z"/>
    <path class="tr-camino" d="M96 63h12l9 6H89Z"/>`,
  mirador: `<path class="tr-madera" d="M91 66l8-35h7l-9 35Zm30 0-8-35h8l7 35ZM87 36h46v5H87Z"/>
    <path class="tr-muro" d="M95 42l3-2 27 21-2 4Zm26-1 3 2-26 22-2-3ZM91 37V22l19-14 19 14v15Z"/>
    <path class="tr-teja" d="M84 22l26-17 27 17-5 2H88Z"/>
    <path class="tr-solana" d="M84 22l26-17-10 17Zm1 13h50v3H85ZM109 64l-7-22h3l7 22Z"/>
    <path class="tr-luz" d="M94 25h5v7h-5Zm7 0h6v7h-6Zm9 0h6v7h-6Zm8 0h5v7h-5Z"/>
    <path class="tr-baranda" d="M86 35v-6h48v6m-40 0v-6m8 0v6m8-6v6m8-6v6m8-6v6"/>`,
  observatorio: `<path class="tr-madera" d="M85 65V35h51v30Z"/>
    <path class="tr-muro" d="M85 37a25 25 0 0 1 50 0Zm-4 0h59v5H81Zm20 26V52a8 8 0 0 1 16 0v11Z"/>
    <path class="tr-metal" d="M85 36a25 25 0 0 1 25-24Q95 17 95 36Zm20-1q1-15 8-23 20 2 22 23Z"/>
    <path class="tr-muro" d="M103 30 80 17l6-10 22 18Z"/>
    <path class="tr-solana" d="M77 17l7-13 5 2-7 14Zm9 26h50v2H86Z"/>
    <path class="tr-luz" d="M90 50h6v9h-6Zm33 0h7v9h-7Zm-19 3a5 5 0 0 1 10 0v9h-10Z"/>`,
};

const merienda = `<path class="tr-muro" d="M32 60h30v3H32Z"/>
  <path class="tr-solana" d="M40 60q0-9 8-7 5-2 8 7Z"/>
  <path class="tr-tabla" d="m43 54 3 3m1-4 3 3"/>
  <path class="tr-carino" fill="#f85b5b" stroke="#ffddb0" stroke-width="1.2" d="M51 33Q37 23 44 19Q47 17 51 21Q55 16 59 20Q63 24 51 33Z"/>`;
const jardinera = `<path fill="#793f2b" d="M5 56Q17 51 29 56L26 67H9Z"/>
  <path fill="#f88b4d" d="M5 56H29V60H5ZM9 61H25L23 67H11Z"/>
  <path fill="#ffe3a3" d="M12 61H16L18 64L20 61H24L18 66Z"/>`;
const tallo = `<path fill="#183f33" d="M16 55Q4 56 3 44Q14 42 16 49V37H19V49Q21 40 30 42Q31 53 19 54V57H16Z"/>
  <path fill="#8cd54e" d="M15 53Q7 53 5 46Q11 46 15 53M19 52Q22 44 28 44Q27 51 19 52"/>`;
const flor = tallo + `<path fill="#ff8066" d="M17 32C8 17 1 31 10 34C-2 37 8 48 14 40C13 50 25 46 22 40C32 45 34 32 25 33C31 23 19 23 17 32Z"/>
  <circle fill="#ffdf6e" cx="17" cy="35" r="5"/>`;
const momentos = {
  siembra: `<path class="tr-semilla" fill="#ffde72" d="M21 41Q13 50 21 51Q27 50 21 41Z"/>${jardinera}`,
  riego: `${tallo}${jardinera}<g transform="translate(-3 4)"><g class="tr-regadera">
    <path fill="#0d4666" d="M32 50L24 45L30 56H42V45H32ZM41 46Q52 44 49 52L42 55Z"/>
    <path fill="#5bcbda" d="M33 47H42V55H33ZM24 42L29 47L22 48ZM43 47Q50 46 46 51H43Z"/></g></g>
    <path class="tr-riega" stroke="#b9faff" stroke-linecap="round" stroke-width="2.1" d="M19 47L16 50M23 48V53M18 45L12 48"/>`,
  pesca: `<path fill="#20728b" d="M2 65Q17 58 40 64L34 70H3Z"/>
    <path class="tr-ondas" d="M6 65Q13 62 22 65M15 68H33"/>
    <path fill="none" stroke="#61352b" stroke-width="2.4" d="M42 57Q28 26 14 31"/>
    <path stroke="#ffe5b9" stroke-width="1.1" d="M14 31L16 62"/>
    <g class="tr-corcho"><circle fill="#fff7c7" cx="16" cy="60" r="3"/><path fill="#df4930" d="M13 60a3 3 0 0 1 6 0Z"/></g>
    <g class="tr-pez"><path fill="#ffd46d" d="M6 61L4 55L10 58Q19 51 23 59Q21 66 10 62L4 65Z"/>
      <circle fill="#273340" cx="18" cy="58" r="1.5"/></g>`,
  cafe: `<g class="tr-ave">
    <path fill="#f6983f" d="M21 29L30 31L20 34Z"/>
    <path fill="#124557" d="M8 38Q8 30 16 28Q24 27 22 37Q19 43 11 40L4 49L5 41L2 43Z"/>
    <path fill="#fdaf4d" d="M11 37Q17 40 22 34Q20 43 11 39Z"/>
    <path class="tr-ala" fill="#17c8ce" d="M15 35Q6 41 3 26Q11 27 15 35Z"/>
    <circle fill="white" cx="18" cy="31.5" r="1.35"/></g>
    <g class="tr-taza">
    <path class="tr-humo" d="M46 50q-5-4 1-8t1-6q5 3 0 7t0 7Z"/>
    <path class="tr-teja" fill-rule="evenodd" d="M38 50h14v1a5 5 0 1 1-1 9q-7 6-12-1Zm14 4v4a2 2 0 1 0 0-4Z"/>
    <path class="tr-luz" d="M38 50h14v2H38Zm5 5h4v3h-4Z"/>
    <path class="oso-hocico" d="M41 57a3 3 0 1 0-6 0 3 3 0 1 0 6 0m14 1a3 3 0 1 0-6 0 3 3 0 1 0 6 0"/></g>`,
  lectura: `${flor}${jardinera}<path class="tr-pagina" d="M45 56l10-3v9l-10 2Z"/>`,
  merienda,
  mariposa: `<g class="tr-mariposa"><g class="tr-aleteo">
    <path fill="#512e36" d="M56 25C36 20 50 7 56 22 62 7 76 20 56 25 74 21 61 39 56 26 51 39 38 21 56 25Z"/>
    <path fill="#ff933e" d="M55 24Q43 20 50 17Q53 16 55 24M57 24Q69 20 62 17Q59 16 57 24"/>
    <path fill="#ffec85" d="M55 25Q45 25 51 29Q53 30 55 25M57 25Q67 25 61 29Q59 30 57 25"/>
    </g><path fill="#2f2730" d="M55 23L53 20 56 22 59 20 57 23 56 29Z"/></g>`,
  nieve: `<g class="tr-muneco">
    <path fill="none" stroke="#613027" stroke-width="2.6" stroke-linecap="round" d="M50 57 37 52 37 48M37 52 33 52M60 55 71 48 70 44M71 48 75 47"/>
    <path fill="#c2dce7" d="M55 68a14 11 0 1 0-.1 0M55 50a10 10 0 1 0-.1 0"/>
    <path fill="#fffef3" d="M52 65a11 10 0 1 0-.1 0M53 48a8 9 0 1 0-.1 0"/>
    <path fill="#ba3828" d="M43 31H66V35H43ZM47 31Q47 19 60 23L66 28 62 29V32ZM44 45Q53 49 64 44L65 49 59 50 65 57 60 59 55 50H44Z"/>
    <circle cx="66" cy="28" r="3" fill="#fff9ce"/>
    <path fill="#263640" d="M48 37h3v3h-3Zm8 0h3v3h-3Zm-4 15h3v3h-3Zm0 6h3v3h-3Z"/>
    <path fill="#eb701f" d="M53 40L42 43 54 44Z"/>
    </g>
    <g class="tr-bola"><circle cx="35" cy="41" r="5" fill="#b0d9e9"/><circle cx="34" cy="40" r="4" fill="#fffefa"/></g>
    <path class="tr-polvo" fill="#fffefa" d="M46 20h3v3h-3ZM59 16h3v3h-3ZM54 12h3v3h-3ZM66 21h3v3h-3Z"/>`,
  lluvia: `<path class="tr-paraguas-palo" d="M33 25v35q0 6-5 3"/>
    <g class="tr-paraguas"><path class="tr-teja" d="M5 32q3-13 24-20l1-4 3-1 2 4q23 0 31 15-8-2-13 3-8-2-15 2-8-2-16 2-9-2-17-1Z"/>
    <path class="tr-solana" d="M8 30q5-12 23-18-7 6-9 18Zm24-18q14 1 21 15-7-1-15 2Z"/></g>
    <path class="tr-charco" d="M7 68q10-4 24 0-9 4-24 0Zm53 4q8-4 17-1-8 4-17 1Z"/>`,
  fogata: `<path class="tr-cobija" d="M30 54q16 7 30 2l12-3 3 12q-9 2-24 0-21-1-24 0Z"/>
    <path class="tr-bordado" d="m31 57 4 5 4-3 5 4 5-3 5 4 5-5 5 3 6-5"/>
    <path class="tr-muro" d="m7 64 22-5 2 5-22 5Zm3-7 20 8-3 4-20-8Z"/>
    <g class="tr-fuego"><path class="tr-teja" d="M17 63Q5 59 11 47l4 4q-1-9 5-15 0 9 7 15l1-3q6 15-11 15Z"/>
    <path class="tr-luz" d="M19 63Q11 61 17 53l3-6q2 7 5 9 1 6-6 7Z"/></g>
    <path class="tr-chispas tr-luz" d="M10 40h2v3h-2Zm14-7h2v2h-2Zm-9-6h2v3h-2Z"/>`,
};

export function escenaCampistas(actividad) {
  return campistas(actividad) + momentos[actividad];
}

export function pintarRefugio({ refugio, actividad }) {
  const centro = { cabana: 102, mirador: 110, observatorio: 109 }[refugio] ?? 109;
  const casa = casas[refugio] ?? `<g transform="translate(${centro} 65) scale(${Math.min(2.45,48/perfil(refugio).alto).toFixed(2)})">${casaEnColor(refugio)}</g>`;
  const puerta = actividad === 'siembra' ? `<g transform="translate(${centro - 102} 0)"><path class="tr-puerta" fill="#402a28" d="M96 64V47a6 6 0 0 1 12 0V64Z"/>
    <path class="tr-hoja-puerta" fill="#bc6940" d="M96 64V47a6 6 0 0 1 12 0V64Z"/></g>` : '';
  const suelo = actividad === 'mariposa' ? `<path class="tr-huella tr-h1" d="M42 69q-5-4-4 1t4-1ZM38 65q-5-4-4 1t4-1Z"/>
    <path class="tr-huella tr-h2" d="M33 69q-5-4-4 1t4-1ZM29 66q-5-4-4 1t4-1Z"/>
    <path fill="#ffba56" d="M5 67l-3-5 4 1 3-5 4 4 3-1-3 5ZM18 68l-3-4 4 1 3-2-1 5Z"/>
    <path fill="#fe896b" d="M8 62q-7-5-3-7l3 2q7-5 6 0l-4 5ZM26 67l-5-7 6 2 3-4 2 6Z"/>`
    : actividad === 'nieve' ? `<path fill="#e1eff5" d="M1 68Q9 59 42 64T77 65Q62 74 3 71Z"/>` : '';
  return `<svg viewBox="0 0 152 76" class="tr-escena oso-ilu" focusable="false" aria-hidden="true">
    <path class="tr-suelo" d="M2 68q2-6 45-8t66-1q39 1 37 6-2 6-68 5Q6 74 2 68Z"/>
    ${casa}
    ${puerta}
    <path class="v-navidad tr-guirnalda" d="M80 35q22 9 31 8t29-7"/>
    <path class="tr-baranda" d="M73 67V55m7 12V54m-10 6 14-1m50 6V54m8 11V53m-11 6 16-2"/>
    ${suelo}${escenaCampistas(actividad)}
  </svg>`;
}
