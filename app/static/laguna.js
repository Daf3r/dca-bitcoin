import {tiendas} from './arte-pueblo.js';

// 76 · La superficie usa las coordenadas de la ribera en la escena.
// Va dentro de lago-nivel para que los reflejos bajen con el agua en verano.
export function luzSobreAgua(p, izquierda) {
  const q = (x, y) => p(izquierda ? x : -x, y);
  // Dos trazos quebrados por la ondulación. La orilla los recorta al
  // bajar el nivel del agua y el viento usa el mismo pulso que la sierra.
  const estela = (x, signo) => [.128,.066,.09,.044,.06,.022].map((ancho,i)=>{
    const centro = x + signo * (i%2 ? .045 : -.018) - signo * .018*i;
    const y = -.58 + i*.19;
    return `M${p(centro-ancho,y)}L${p(centro+ancho,y)}`;
  }).join('');
  const faroles = [-.56, -.49, -.32, -.26, .38].map((x, i) => {
    const y = i % 2 ? -.37 : -.22;
    return [0, 1, 2].map((n) => `M${p(x - .02, y + n * .21)}l${n === 1 ? 4 : 2} 0`).join('');
  }).join('');
  return `<path class="lago-pico" d="M${q(-.65,-.31)}L${q(-.32,.4)} ${q(-.26,.21)} ${q(-.21,.27)} ${q(.09,-.49)} ${q(-.34,-.6)}Z"/>
    <path class="lago-celaje" d="M${q(.13,-.32)}Q${q(.19,-.16)} ${q(.26,-.21)}Q${q(.34,.18)} ${q(.47,-.18)}Q${q(.53,-.06)} ${q(.59,-.31)}Z
      M${q(-.62,-.24)}Q${q(-.57,.01)} ${q(-.48,-.13)}Q${q(-.39,.02)} ${q(-.32,-.25)}Z"/>
    <g class="lago-espectro ribera-reflejo" stroke-linecap="round">
      <path d="${estela(-.47,-1)}"/><path d="${estela(.5,1)}"/>
    </g>
    <path class="lago-luces" d="${faroles}"/>`;
}

// Pasarela con postes, techo de teja y un bote varado. En las pantallas
// más grandes ya está el muelle de la atarraya con sus dos cayucos.
function embarcadero(x, y, k) {
  return `<g class="lago-muelle" transform="translate(${x} ${y}) scale(${k})">
    <path fill="#173743" opacity=".52" d="M-2 3H22L14 8H3Z"/>
    <path fill="#593f33" d="M0-8H2V3H8V-8H10V3H19V-2H21V6H19V4H12V7H10V4H2V6H0Z"/>
    <path fill="#dc9962" d="M-2-6L3-13H10L14-6ZM-1 0H20L22 3H1Z"/>
    <path fill="#9a4630" d="M-3-6L3-13L7-6H15V-5H-3Z"/>
    <path fill="#ffdf93" d="M3-13H11L12-11H4ZM-2 0H19V1H-2Z"/>
    <path class="lago-farol" d="M3-4H7V-1H3Z"/>
    <path fill="#573530" d="M10 5L26 4L23 8H14Z"/>
    <path fill="#ecae62" d="M9 4L26 3L24 5L11 6Z"/>
  </g>`;
}

// La estela, los picos y los ojos comparten trazo dentro de cada familia.
function patos(x, y, k) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <g class="lago-patos">
      <path stroke="#d5ffff" stroke-width=".8" opacity=".78" d="M-13 1H-4M-3 1H10M-24 2H-15"/>
      <path fill="#ffedb9" d="M-6-4Q-3-3 2-4L3-7L7-6Q9 2 0 0Q-4 0-6-4"/>
      <path fill="#aa6846" d="M-5-3Q-1-5 3-3Q1 1-5-3"/>
      <path fill="#104848" d="M2-5V-7A3 3 0 1 1 7-5V-4Z"/>
      <path fill="#ffd156" d="M-14-2H-11A2 2 0 1 1-7-2Q-7 1-11 0ZM-23-1H-20A2 2 0 1 1-16-1Q-16 2-20 1Z"/>
      <path fill="#ff882a" d="M7-7L11-6L7-5ZM-7-3L-5-2L-7-1ZM-16-2L-14-1L-16 0Z"/>
      <path stroke="#181919" stroke-linecap="round" stroke-width="1.3" d="M-8-3h.1M-17-2h.1"/>
      <circle fill="#fff9de" cx="5.6" cy="-7.7" r=".75"/>
    </g>
  </g>`;
}

function peces(x, y, k, pez) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path class="lago-banco" d="M-9-3Q-5-7 2-3L5-5V-1L2-3Q-5 1-9-3ZM5 1Q9-2 13 1L16-1V3L13 1Q9 4 5 1Z"/>
    <ellipse class="lago-anillo" rx="9" ry="2.1"/>
    <path class="lago-ave" fill="#0d3349" d="M-15-5Q-5-7 0-2Q5-7 15-5L3 0L1 2L-5 1L-2-1Z"/>
    <g class="lago-salto" transform="scale(${pez/k})">
      <g class="lago-pez">
        <path fill="#e66c39" stroke="#703737" stroke-width=".9" d="M-4-1L-9-5L-8 0L-9 4L-4 1Q1 6 8 0Q7-3 3-4L-1-6L-1-4Z"/>
        <path fill="#ffe995" d="M-4 0Q1 2 8 0Q2 5-4 0Z"/>
        <circle cx="4.3" cy="-1.4" r="1.2" fill="#19283a"/>
      </g>
      <path class="lago-gotas" d="M-8 0L-10-4M-2-1L-3-6M5-1L9-4"/>
      <ellipse class="lago-estela" rx="12" ry="3"/>
    </g>
  </g>`;
}

let fin;
export function saltarPez() {
  const capa = document.getElementById('m-laguna');
  if (!capa || capa.hasAttribute('data-salto')) return;
  capa.dataset.salto = '';
  const voz = document.getElementById('m-salto');
  if (voz) voz.textContent = 'Un pez salta sobre el lago.';
  clearTimeout(fin);
  fin = setTimeout(() => {
    capa.removeAttribute('data-salto');
    if (voz) voz.textContent = '';
  }, 1800);
}

// 378 · Una repisa de nieve en la orilla lejana. El agua y la orilla
// comparten el mismo SVG. El mitón y la bola se animan por separado.
function islaDeInvierno(cx,cy,rx,ry,k,papel){
  const x=.69*rx, y=-.7*ry;
  // El gorro y el arco de la bola caben bajo la última guirnalda.
  const pie=cy+y;
  const debajo=papel && cx+x+18*k>papel[0] && cx+x-16*k<papel[2] && pie>papel[1];
  const z=Math.min(k,(46*k+y-1)/28,debajo?(pie-papel[3]-3)/28:k);
  if(z<.44)return '';
  return `<g class="lago-invierno" transform="translate(${x} ${y}) scale(${z})">
    <use href="${tiendas}#isla-nevada"/>
    <use class="lago-oso" href="${tiendas}#invierno-oso"/>
    <use class="lago-miton" href="${tiendas}#invierno-miton"/>
    <use class="lago-copo" href="${tiendas}#invierno-copo"/>
  </g>`;
}

// Una lámina pequeña e independiente. Las animaciones no repintan el SVG
// grande de la sierra, tampoco necesitan un reloj ni un bucle de dibujo.
export function dibujarLaguna(host, { cx, cy, rx, ry }, W, limiteToque, papel) {
  const svg = host.parentElement?.querySelector('#m-laguna');
  if (!svg) return;
  const k = Math.min(1.65, rx / 77, ry / 13);
  const margen = Math.ceil(46 * k), alto = margen + ry * 1.7;
  svg.setAttribute('viewBox', `${-rx} ${-margen} ${rx * 2} ${alto}`);
  Object.assign(svg.style, { left: `${cx - rx}px`, top: `${cy - margen}px`, width: `${rx * 2}px`, height: `${alto}px` });
  const lluvia = Array.from({ length: 14 }, (_, i) => {
    const x = ((i * 7 % 17) / 17 - .5) * rx * 1.33, y = ((i * 3 % 7) / 7 - .5) * ry;
    return `M${x.toFixed(1)} ${y.toFixed(1)}q3 2 6 0`;
  }).join('');
  // El salto pasa entre la garza de la tarde y la manopla. Reservar
  // diez unidades para el cuerpo inclinado y acortar el arco de lado
  // a lado en el teléfono, sin aplanarlo ni recortar la cola.
  const pez = Math.min(k, rx / 103);
  const paso = Math.min(4, (rx * .13 / pez - 10.4) / 4);
  svg.style.setProperty('--lago-paso', paso + 'px');
  svg.innerHTML = `${islaDeInvierno(cx,cy,rx,ry,k,papel)}<path class="lago-lluvia" d="${lluvia}"/>
    <g transform="translate(${rx * .64} ${ry * .34}) scale(${k})">
      <path fill="#64873e" d="M-5 0Q-8-3-1-3T4 0L1 0L4 1Q-4 3-5 0ZM-13 2Q-13 0-9 0T-5 2Q-9 5-13 2Z"/>
      <path fill="#ffd8be" d="M-5-3L-2-2L-1-6L1-3L4-4Q1 2-5-3Z"/>
    </g>
    ${peces(rx * .38, ry * .22, k, pez)}
    ${W < 1920 ? embarcadero(-.93 * rx, ry * .2, k) : ''}
    ${patos(-rx * .18, ry * .5, W >= 1920 ? Math.min(k, rx / 98) : k)}`;
  const b = host.parentElement.querySelector('#m-agua');
  if (!b) return;
  const w = Math.max(48, Math.min(rx * 1.65, 400));
  const arriba = Math.min(cy - 24, limiteToque - 48);
  Object.assign(b.style, { left: `${cx - w / 2}px`, top: `${arriba}px`, width: `${w}px` });
  b.hidden = false;
  b.onclick = saltarPez;
}
