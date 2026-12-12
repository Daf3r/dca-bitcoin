// Campamentos 78 y 83. El mismo valle en una franja de 80–110 px.
// El fondo llena la tarjeta, la familia y el albergue conservan su escala.
import { campistas } from './arte-osos-poses.js';

export function paradaTramo(desde, hechas, cielo, lluvia) {
  const refugio = desde < 1e6 ? 'cabana' : desde < 1e7 ? 'mirador' : 'observatorio';
  if (cielo === 'noche') return { refugio, actividad: 'fogata' };
  if (cielo === 'amanecer') return { refugio, actividad: 'cafe' };
  if (lluvia) return { refugio, actividad: 'lluvia' };
  if (cielo === 'atardecer') return { refugio, actividad: 'merienda' };
  return { refugio, actividad: hechas % 2 ? 'mariposa' : 'lectura' };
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
  <path class="tr-tabla" d="m43 54 3 3m1-4 3 3"/>`;
const momentos = {
  cafe: `<g class="tr-taza">
    <path class="tr-humo" d="M46 50q-5-4 1-8t1-6q5 3 0 7t0 7Z"/>
    <path class="tr-teja" fill-rule="evenodd" d="M38 50h14v1a5 5 0 1 1-1 9q-7 6-12-1Zm14 4v4a2 2 0 1 0 0-4Z"/>
    <path class="tr-luz" d="M38 50h14v2H38Zm5 5h4v3h-4Z"/>
    <path class="oso-hocico" d="M41 57a3 3 0 1 0-6 0 3 3 0 1 0 6 0m14 1a3 3 0 1 0-6 0 3 3 0 1 0 6 0"/></g>`,
  lectura: `<path class="tr-pagina" d="M45 56l10-3v9l-10 2Z"/>`,
  merienda,
  mariposa: `<g class="tr-mariposa"><path class="tr-luz" d="M56 25q-13-1-7-8 5-1 7 8 1-10 7-9 6 6-7 9Z"/>
    <path class="tr-teja" d="M56 24q-11-3-7 4 3 3 7-4 11-5 7 3-4 4-7-3Z"/></g>`,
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

export function pintarRefugio({ refugio, actividad }) {
  return `<svg viewBox="0 0 152 76" class="tr-escena oso-ilu" focusable="false" aria-hidden="true">
    <path class="tr-suelo" d="M2 68q2-6 45-8t66-1q39 1 37 6-2 6-68 5Q6 74 2 68Z"/>
    ${casas[refugio]}
    <path class="v-navidad tr-guirnalda" d="M80 35q22 9 31 8t29-7"/>
    <path class="tr-baranda" d="M73 67V55m7 12V54m-10 6 14-1m50 6V54m8 11V53m-11 6 16-2"/>
    ${campistas(actividad)}${momentos[actividad]}
  </svg>`;
}
