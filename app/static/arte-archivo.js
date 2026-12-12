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
