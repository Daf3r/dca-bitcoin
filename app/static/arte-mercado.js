// 372 · Un puesto frente al campanario. La ilustración se carga solo al
// asomarse a Gráficos. Recibe proporciones, nunca las cifras del libro.
import {brillo, degradado, serie} from './arte-relieve.js';

const franja='x2="1" y2=".05"';

function materiales() {
  return `<defs>
    ${degradado('mv-oro',['#8c4021','#de8228','#ffde71','#e98c22','#994624'],franja)}
    ${degradado('mv-canto',['#da740c','#ffb51e','#ffdd50','#fc9f0e','#d46614'],franja)}
    <g id="mv-moneda">
      <path d="M-11-5H11V0Q4 5-11 1Z" fill="url(#mv-canto)" stroke="#d16a16" stroke-width=".8"/>
      <ellipse cy="-5" rx="11" ry="2.5" fill="#ffe15b" stroke="#fff097"/>
      <path stroke="#fffad3" d="M4-4v4M7-4v3"/>
    </g>
  </defs>`;
}

// Con un solo mes, el presupuesto ocupa el platillo de referencia.
export function billete() {
  return `<g transform="translate(0 72) rotate(-6)">
    <rect x="-18" y="-10" width="36" height="20" rx="2" fill="#80dfaa" stroke="#174e40" stroke-width="1.5"/>
    <path stroke="#268159" fill="none" stroke-width="1.5" d="M-15-4q3 0 3-3H12q0 3 3 3V4q-3 0-3 3H-12q0-3-3-3ZM-11 0h3M8 0h3"/>
    <circle r="6.5" fill="#267151"/>
    <path fill="none" stroke="#ffef96" stroke-width="1.5" stroke-linecap="round" d="M1.8-2.5q-4.4-1.8-4 1 .2 1 2.2 1.5t2.2 1.5q.3 2.7-4.3 1M0-4.5V-3M0 3v1.5"/>
  </g>`;
}

// Una moneda es una unidad visual de la balanza. Los importes exactos
// se leen en las dos filas, que comparten la misma referencia.
export function monedas(proporcion) {
  if(!(proporcion>0))return '';
  const n=Math.max(1,Math.round(13*Math.min(1,proporcion)));
  const lugares=[0,-1,1,0,-1,0,1,0,-1,1,0,1,0];
  const niveles=[0,0,0];
  const pilas=serie(n,i=>{
    const j=lugares[i],x=20*j,y=84-6*niveles[j+1]++;
    return `<use href="#mv-moneda" x="${x}" y="${y}"/>`;
  });
  return pilas+`<path class="rv-guinos" d="${brillo(6,82-niveles[1]*6,4)+brillo(22,86-niveles[2]*6,3)}" fill="#fffcdc"/>`;
}

function plato(x) {
  return `<g transform="translate(${x} 0)">
    <g class="mv-vertical"><g class="mv-plato">
      <path fill="none" stroke="#5e342b" stroke-width="2.7" d="M-39 89 0 0 39 89M0 0V86"/>
      <path fill="none" stroke="#ffdb74" stroke-width="1.6" stroke-dasharray="2 2.5" d="M-39 89 0 0 39 89M0 0V86"/>
      <ellipse cy="87" rx="41" ry="6" fill="#9b451e" stroke="#f1ab3b" stroke-width="2"/>
      <g class="mv-monedas"></g>
      <path fill="url(#mv-oro)" stroke="#743822" stroke-width="1.5" d="M-41 87Q-34 106 1 105Q29 106 41 87Q0 95-41 87Z"/>
      <path stroke="#ffdc71" stroke-linecap="round" stroke-width="2" d="M-41 87Q-2 94 41 87" fill="none"/>
      <circle r="4.5" stroke="#ad5425" fill="#ffd161" stroke-width="2"/>
    </g></g>
  </g>`;
}

function balanza() {
  return `<g transform="translate(396 146)">
    <ellipse cy="148" fill="#732810" opacity=".4" rx="68" ry="6"/>
    <path d="M-52 145V137L-44 130H44L52 137V145Z" fill="url(#mv-oro)" stroke="#733826" stroke-width="2"/>
    <path d="M-47 136H46" stroke="#ffdb6d" stroke-width="2"/>
    <path d="M-36 130Q-36 124-25 123Q-5 115-6 88V-17H6V88Q4 115 25 123Q36 124 36 130Z" fill="url(#mv-oro)" stroke="#6a3020" stroke-width="2"/>
    <path fill="none" stroke="#ffe690" stroke-width="1.6" d="M1 16V96Q-1 114-14 122"/>
    <path d="M-10 96Q0 100 10 96V102Q1 106-10 102ZM-23 120H23V125H-23Z" fill="url(#mv-oro)" stroke="#8d4825" stroke-width="1"/>
    <g class="mv-inclinar"><g class="mv-oscilar">
      <path fill="url(#mv-oro)" stroke="#843d17" stroke-width="1.8" d="M-65-3Q-41-2-29-9Q0-17 29-9Q44-2 65-3V3Q47 5 30 1Q0-7-30 1Q-49 5-65 3Z"/>
      ${plato(-66)}${plato(66)}
    </g></g>
    <path fill="url(#mv-oro)" stroke="#74371d" stroke-width="2" d="M-9-14H9V12H-9Z"/>
    <circle cy="-22" r="8" fill="url(#mv-oro)" stroke="#94491b" stroke-width="1.5"/>
    <circle r="6" fill="#ffd75a" stroke="#9b481c" stroke-width="2.5"/>
    <path fill="#fffbd9" d="${brillo(-3,-26,5)}"/>
  </g>`;
}

/** El puesto es una foto del valle (443); la balanza va encima, dibujada, porque pesa los sats de verdad. */
export function puesto() {
  return `<svg class="mv-puesto foto foto-mercado" viewBox="0 0 560 380" aria-hidden="true" focusable="false">${materiales()}${balanza()}</svg>`;
}
