// Atlas de metas. El relieve es ilustrativo y recibe la escala de la
// expedición. Las cifras, las fechas y la fracción recorrida viven en HTML.
import { cronista } from './arte-osos-poses.js';
import { bandera } from './arte-cumbres.js';
import { dibujoParada } from './arte-paradas.js';

function pinar(x0, x1, paso, alto, y) {
  let d = '';
  for (let x = x0; x <= x1; x += paso) {
    const h = Math.round(alto * (.66 + .3 * Math.sin(x * .35)));
    d += `M${x} ${Math.round(y(x)) - h}l${paso * .6} ${h * .67}h-${paso * .35}l${paso * .7} ${h * .33}h-${paso * 2}l${paso * .7}-${h * .33}h-${paso * .35}Z`;
  }
  return d;
}

// Las manos y los dos oculares bajan juntos y vuelven a la altura de
// los ojos. El rostro y las orejas comparten el modelo del álbum.
function vigia() {
  return `<g class="ru-vigia" transform="translate(-19 24) scale(.91)">
    <ellipse cx="148" cy="218" rx="67" ry="9" fill="#071f2c" opacity=".52"/>
    <path fill="#8d5038" d="M74 205Q64 155 79 153L113 142 176 147Q200 138 216 157L212 205Z"/>
    ${cronista(false, 'chico')}
    <g class="ru-mirar">
      <path fill="#eecfae" d="M87 171Q76 160 87 136L104 110L128 118L119 156Q113 185 87 171ZM205 171Q221 165 209 136L195 110L166 118L177 155Q182 184 205 171Z"/>
      <path fill="#fff4dd" d="M83 149L91 128L119 141Q113 163 102 163Q80 165 83 149ZM211 149L203 128L175 141Q181 163 192 163Q214 165 211 149Z"/>
      <path fill="#153044" d="M102 121V93L120 82L142 96H154L175 82L194 94V122Z"/>
      <rect x="127" y="102" width="43" height="10" rx="3" fill="#d89342"/>
      ${[117,179].map((x)=>`<g transform="translate(${x} 115)">
        <circle cy="-6" r="26" fill="#2d5361"/>
        <circle r="26" fill="#142f42"/><circle r="21" fill="#70bcb4" stroke="#ffe0a2" stroke-width="3"/>
        <path fill="#1c5871" d="M-18 4L-9-6-1 2 8-10 18 1Q16 18 0 18Q-14 18-18 4Z"/>
        <path fill="#ffedbe" d="M-13-5L-3-15 3-13-11-1ZM-9 4L5-10 7-8-7 6Z"/>
      </g>`).join('')}
      <ellipse cx="90" cy="130" rx="11" ry="15" fill="#ffdfb6"/><ellipse cx="206" cy="130" rx="11" ry="15" fill="#ffdfb6"/>
    </g>
  </g>`;
}

export function panoramaRuta(nivel, emblema = '', parada = null) {
  const sendero = 'M237 224C280 241 450 207 469 191S386 187 409 164S517 146 519 127S469 112 488 90L505 53';
  const bosque = pinar(0, 216, 8, 48, (x) => 135 + x * .39)
    + pinar(405, 695, 7, 26, (x) => 159 - (x - 405) * .17);
  const cerca = pinar(0, 31, 18, 98, (x) => 205 + x * .52) + pinar(623, 704, 14, 83, (x) => 206 - (x - 623) * .43);
  const sol = nivel === 'cima' ? 392 : 280;
  return `<svg viewBox="0 0 700 246" class="oso-ilu ru-panorama" aria-hidden="true" focusable="false">
    <circle cx="${sol}" cy="72" r="64" fill="#ffebaa" opacity=".18"/><circle cx="${sol}" cy="72" r="43" fill="#fff6bf" opacity=".3"/>
    <circle cx="${sol}" cy="72" r="31" fill="#fff0ae"/>
    <path fill="#ffefaf" class="ru-noche" d="M38 25l3 9 8 3-8 2-3 10-2-9-10-3 9-3ZM217 31l2 9 7 2-7 2-2 8-2-8-9-2 9-2ZM423 8l3 9 7 3-7 2-3 11-3-11-7-2 7-3ZM609 13l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
    <path class="ru-brisa" fill="#fff4d1" opacity=".78" d="M-51 54Q-40 39 27 38Q51 5 93 33Q136 25 153 42L190 46 160 54ZM296 41Q311 38 330 39Q345 23 363 34Q386 30 414 41ZM559 80Q607 64 629 72Q654 54 672 62Q696 43 738 80Z"/>
    <path fill="var(--ru-lejos)" d="M0 97L89 63 151 95 216 52 255 96 304 79 343 94 397 53 463 96 513 85 585 96 623 65 700 102V232H0Z"/>
    <path fill="var(--ru-roca)" d="M0 168L103 104 129 111 182 83 217 103 244 121 309 71 322 78 344 54 382 97 400 87 440 118 534 89 584 115 647 98 700 127V193H0Z"/>
    <path fill="var(--ru-luz)" d="M112 136L182 83 171 115 188 107 163 145ZM231 138L309 71 299 97 322 78 344 54 328 104 315 98 300 137ZM331 116L344 54 349 85 377 116 350 97Z"/>
    <path fill="#fff4d8" d="M283 91L309 71 322 78 344 54 365 78 346 68 343 82 336 74 326 88 310 82 313 90 306 87 290 100Z"/>
    <path fill="var(--ru-oscura)" d="M300 162L449 88 463 70 506 48 530 70 540 68 617 135 700 102V195H262Z"/>
    <path fill="var(--ru-roca)" d="M338 150L463 70 506 48 485 84 466 82 422 143ZM506 48L528 72 522 78 537 108 512 93 489 120Z"/>
    <path fill="var(--ru-luz)" d="M383 131L449 88 463 70 506 48 466 90 436 103 419 126Z"/>
    <path fill="#ffe9ce" d="M435 98L449 88 463 70 506 48 530 70 540 68 560 86 535 78 527 85 504 64 481 88 484 73 466 84 455 81Z"/>
    <path fill="#316f72" d="M0 97L129 141 289 159Q426 118 498 124L700 84V189H0Z"/>
    <path fill="#135054" d="${bosque}M0 122Q223 222 417 151L700 100V218H0Z"/>
    <path fill="#6cb6af" d="M170 167Q324 157 465 168L413 181 350 179 305 193 326 223 129 200Z"/>
    <path class="ru-agua" fill="#ffe4a0" d="M208 171H306L219 174ZM262 178H384L349 181H267ZM289 186H325L296 188Z"/>
    <path fill="var(--ru-prado)" d="M0 159Q162 182 270 199Q324 192 383 169L519 131Q590 89 700 117V246H0Z"/>
    <path fill="var(--ru-colina)" d="M0 182Q225 148 351 205Q411 235 480 177Q596 128 700 131V246H0Z"/>
    <path fill="#123d43" d="${cerca}M0 193Q148 170 263 216Q358 254 459 227Q611 185 700 167V246H0Z"/>
    <path fill="#53914e" d="M0 220Q107 191 250 239L264 246H0Z"/>
    <path fill="#ffca69" d="M43 227q-4-12 5-5q5-6 5 4q-6 8-10 1M186 224l-5-8 7 2 6-8-1 11ZM205 233l-1-7 4 2 6-2-2 6Z"/>
    <path fill="#ec9360" d="M27 213l-7-11 9 4 5-7 2 10ZM61 230l-3-7 6 2 5-5-1 10ZM181 239l-9-9 9 2 6-4 2 7Z"/>
    <path class="ru-aves" fill="#163743" d="M217 36q11 0 15 6q5-9 17-10q-15 7-16 16q-6-8-16-12M191 56q9 0 13 6q5-8 13-8q-8 3-13 14q-4-9-13-12Z"/>
    <path fill="#623837" d="M503 50V9H508V51Z"/>
    <g class="ru-lienzo">${emblema ? bandera(emblema, 'x="507" y="2" width="56" height="38"') : `<path fill="var(--ru-bandera)" d="M508 10C526 0 540 20 563 9L555 21 562 32Q546 39 533 31Q521 25 508 32Z"/>
      <path fill="#fff3cf" d="M521 12L525 17 533 20 527 24 523 28 519 22 514 19 519 17Z"/>`}</g>
    ${parada ? `<g transform="translate(517 47) scale(1.06)">${dibujoParada(parada)}</g>` : ''}
    ${vigia()}
    <g fill="none" stroke-linecap="round">
      <path d="${sendero}" stroke="#122f3e" opacity=".62" stroke-width="12"/>
      <path d="${sendero}" stroke="#ffebbe" stroke-width="5" stroke-dasharray="5 11"/>
      <path class="ru-trazo" d="${sendero}" stroke="#ffae4e" stroke-width="7" pathLength="100"/>
    </g>
    <g class="ru-pos">
      <circle r="16" fill="#fff5d3" opacity=".32"/>
      <circle r="11" fill="#153344" stroke="#ffedbd" stroke-width="3"/>
      <path fill="#ffba47" d="M0-9L3-3 8-1 4 3 5 8 0 5-5 8-4 3-8-1-3-3Z"/>
    </g>
  </svg>`;
}
