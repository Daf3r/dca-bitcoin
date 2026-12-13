// 193 · Componer para una pantalla alta. La parte superior queda tranquila
// para el reloj. El muelle, sus habitantes y las orillas se dibujan a otra escala.
import {pose} from './arte-osos-poses.js';
import {luna} from './montana.js';

const serie=(n,dibujo)=>Array.from({length:n},(_,i)=>dibujo(i)).join('');
const estrellas=(cantidad,alto)=>serie(cantidad,i=>{
  const x=(47+i*137)%360,y=(i*i*23+i*41+13)%alto;
  return i%9===0?`M${x} ${y}l1-4 1 4 3 1-3 1-1 4-1-4-3-1Z`:`M${x} ${y}h1v1h-1Z`;
});
const pino=(x,y,k,tinta,brillo)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="${tinta}" d="M-3 13V-13L-39-4-19-37-29-30-14-59-23-53-9-82-15-78 0-124 16-78 10-83 25-55 16-60 32-31 20-37 43-3 4-13V13Z"/>
  <path fill="${brillo}" opacity=".55" d="M0-124 16-78 5-91ZM9-81 25-55 11-65ZM14-57 32-31 16-42ZM20-34 43-3 24-16Z"/>
</g>`;
const destellos=serie(28,i=>`M${i*167%360} ${520+i*i*7%121}l1.4-2 1.4 2-1.4 2Z`);
const estrellaFugaz=`<path fill="#ffe5a4" d="M221 226 313 174 224 228 223 232 220 229 216 230 218 226 216 222Z"/>`;

function nocheDeFiesta(svg,portal) {
  const fondo=portal?'#090d2b':'#142358', orilla=portal?'#0f182e':'#173541';
  const y=portal?267:249, alto=portal?216:236.25, ancho=portal?384:405;
  const lamina=svg.replace('<svg ',`<svg x="${(360-ancho)/2}" y="${y}" width="${ancho}" height="${alto}" `);
  return `<defs>
    <linearGradient id="cl-boreal" x2="0" y2="1">
      <stop stop-color="#060e2a"/><stop offset=".29" stop-color="${fondo}"/>
      <stop offset=".55" stop-color="${fondo}"/><stop offset=".65" stop-color="${orilla}"/>
      <stop offset="1" stop-color="#040e21"/>
    </linearGradient>
    <linearGradient id="cl-velo" x2="0" y2="1">
      <stop stop-color="${fondo}"/><stop offset="1" stop-color="${fondo}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect fill="url(#cl-boreal)" width="360" height="720"/>
  <path fill="${portal?'#38ecc1':'#a3adff'}" opacity=".12" d="M0 165Q102 239 360 134V187Q93 246 0 175ZM0 195Q174 260 360 175Q247 254 0 195Z"/>
  ${lamina}
  <rect y="${y-1}" width="360" height="17" fill="url(#cl-velo)"/>
  <path fill="#fff5cd" opacity=".84" d="${estrellas(120,y+14)}"/>
  ${portal?estrellaFugaz:''}
  <path fill="#133347" d="M0 469Q112 530 225 516Q287 507 360 470V620H0Z"/>
  ${pino(9,550,1.24,'#0d293f','#26626f')}${pino(326,566,.8,'#0d293f','#34707c')}
  <path fill="#0b2036" d="M0 505Q185 578 360 486V648H0Z"/>
  <ellipse cx="180" cy="564" rx="93" ry="19" fill="#315165"/>
  <ellipse cx="180" cy="562" rx="74" ry="13" fill="#bf8c62"/>
  <g transform="translate(${portal?133:114} 458)">${pose(portal?'lee':'duermen',{tam:112,plantar:false})}</g>
  <path fill="#061729" d="M0 540Q103 560 150 591Q251 575 360 527V720H0Z"/>
  ${pino(359,610,1.62,'#061729','#164356')}${pino(46,605,.83,'#061729','#1d4955')}
  <path fill="#ffda8a" d="${destellos}"/>`;
}

function bahia(h,diaValle) {
  const v=window.libroCielo.colores(h), noche=h>=20, tarde=h>15, dia=h===12;
  const x=dia?248:noche?227:tarde?256:95, y=dia?206:noche?228:tarde?283:272;
  const luz=dia?'#edfffa':'#ffe39b';
  const fiesta=diaValle.slice(5,7)==='12';
  const flor=fiesta?'#ffca67':window.libroCielo.epoca(diaValle)==='lluviosa'?'#bfda73':'#ff9a89';
  const astro=noche ? luna(x,y,32,window.libroCielo.faseLunar(new Date(Date.parse(`${diaValle}T06:00:00Z`)+h*36e5)))
    : `<circle fill="${v['--astro']}" cx="${x}" cy="${y}" r="32"/>`;
  const pinares=serie(63,i=>`M${i*6-7} 370v-15h-6l6-9h-4l6-12h-3l6-${11+i*19%13} 6 ${11+i*19%13}h-3l6 12h-4l6 9h-6v15Z`);
  const reflejo=serie(24,i=>`M${x-7+(i*13)%27-i*1.8} ${374+i*5}h${8+i*2}l-8 1.5h-${16+i}Z`);
  const pueblo=serie(5,i=>`<g transform="translate(${177+31*i} ${339+i*23%9})">
    <path fill="${i%2?'#ae5744':'#d18051'}" d="M0 4 13-5 27 5V19H0Z"/>
    <path fill="${v['--monte-sombra']}" d="M-5 6 13-7 32 6ZM9 19V10H15V19Z"/>
    <path fill="${luz}" d="M2 9h4v5H2ZM19 9h5v5h-5Z"/>
  </g>`);
  return `<defs>
    <linearGradient id="cl-aire" x2="0" y2="1">
      <stop stop-color="${v['--c0']}"/><stop offset=".24" stop-color="${v['--c2']}"/>
      <stop offset=".51" stop-color="${v['--c4']}"/><stop offset=".55" stop-color="${v['--lejos']}"/>
      <stop offset=".83" stop-color="${v['--monte-sombra']}"/>
    </linearGradient>
    <radialGradient id="cl-farol"><stop stop-color="#ffed85" stop-opacity=".84"/><stop offset="1" stop-color="#ffb338" stop-opacity="0"/></radialGradient>
  </defs>
  <rect fill="url(#cl-aire)" width="360" height="720"/>
  <path fill="#fff7ca" opacity="${v['--estrellas']}" d="${estrellas(127,301)}"/>
  ${noche?estrellaFugaz:''}
  <circle fill="${v['--halo']}" cx="${x}" cy="${y}" r="65"/>
  <circle fill="${v['--halo']}" cx="${x}" cy="${y}" r="49"/>
  ${astro}
  <path fill="${v['--nube']}" d="M-34 212q37-12 63-8 19-25 41-2 20-6 40 7ZM178 274q20-9 30-6 12-16 26-3 25-6 65 9ZM261 232q23-6 38-3 27-23 46-6 19-3 34 10Z"/>
  <path fill="${v['--lejos']}" d="M0 268 53 308 123 262 177 314 212 288 263 322 327 253 360 284V366H0Z"/>
  <path fill="${v['--medio']}" d="M0 311 44 299 118 232 203 316 248 294 301 326 360 278V359H0Z"/>
  <path fill="${v['--monte']}" d="M0 274 49 313 118 232 101 276 157 330 204 308 241 336 298 300 360 324V366H0Z"/>
  <path fill="${v['--nieve']}" d="M77 280 118 232 159 273 132 260 122 265 110 254 102 273 94 269ZM305 277 327 253 347 272 331 267 325 272 322 265Z"/>
  <path fill="${v['--pino0']}" d="${pinares}"/>
  ${pueblo}
  <path fill="${v['--pino1']}" d="M0 346 60 363 139 355 253 367 360 354V368L255 373 175 368 129 373 54 369 0 382Z"/>
  <path fill="${luz}" opacity=".78" d="${reflejo}"/>
  <path fill="${luz}" opacity=".42" d="${serie(52,i=>`M${(i*163)%360} ${376+i*89%132}l${9+i%21} 1-17 1Z`)}"/>
  <g transform="translate(${tarde?166:234} 386)"><g class="cl-vela">
    <path fill="#fff2d7" d="M0 34H30V0ZM33 34H49L33 13Z"/>
    <path fill="#a34338" d="M-3 36H55L46 43H5Z"/>
    <path fill="#fff4ca" d="M-5 44H60L22 46Z"/>
  </g></g>
  <path fill="${v['--pino0']}" d="M0 410 58 471 217 522 360 469V720H0Z"/>
  <path fill="#533039" d="M12 506H230L283 563H0V536ZM212 537H229V582H212Z"/>
  <path fill="#b96b43" d="M10 506H230L242 519H0ZM0 523H246L260 537H0ZM0 541H264L281 558H0Z"/>
  <g transform="translate(83 410)">${pose(noche?'lee':dia?'sobre':'mochila',{tam:121,plantar:false})}</g>
  <g transform="translate(211 478)">
    <path fill="#583634" d="M-3 0h6v50h-6Z"/>
    <circle fill="url(#cl-farol)" r="34"/>
    <path fill="#593f3d" d="M-12-8 0-19 12-8H9V9H-9V-8Z"/>
    <path fill="#ffdf7f" d="M-6-6H6V7H-6Z"/>
  </g>
  ${pino(12,545,1.66,v['--pino1'],v['--pino0'])}${pino(340,550,1.43,v['--pino1'],v['--pino0'])}
  <path fill="${v['--pino1']}" d="M0 511Q81 584 202 597L245 568 260 578 360 489V720H0Z"/>
  <path fill="#061326" opacity=".28" d="M0 570Q102 633 208 628T360 564V720H0Z"/>
  ${fiesta?`<path stroke="#162f3c" stroke-width="2" fill="none" d="M-11 400Q21 436 55 460M307 469Q343 443 374 397"/>
    <path stroke="#ffdc76" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round" fill="none" d="M-11 400Q21 436 55 460M307 469Q343 443 374 397"/>`:''}
  <path fill="${flor}" d="${serie(18,i=>`M${i*79%360} ${578+i*i%41}l-5-8 6 3 5-5-3 9Z`)}"/>
  ${tarde?`<path fill="#ffe58b" d="${destellos}"/>`:''}`;
}

export function bolsillo({svg,h,dia,portal}) {
  return `<svg viewBox="0 0 360 720" aria-hidden="true" focusable="false">${h?bahia(h,dia):nocheDeFiesta(svg,portal)}</svg>`;
}
