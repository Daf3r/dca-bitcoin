// 193 · Componer para una pantalla alta. La parte superior queda tranquila
// para el reloj. El muelle, sus habitantes y las orillas se dibujan a otra escala.
import {mirador} from './arte-constancia.js';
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

// 212 · El encuadre ancho descubre el refugio al otro lado del camino.
// La tarjeta y la postal comparten al guardabosques, pero no el DOM ni sus textos.
export function postalMirador(luz,cuadrada,estacion) {
  const insignia={
    fiestas:'<path fill="#ffe7a0" d="M-10-31l1.4 3.5 3.8.2-3 2.4.9 3.6-3.1-2-3.1 2 .9-3.6-3-2.4 3.8-.2Z"/>',
    flores:'<path fill="#ffa5a8" d="M-11-28q1-5 3 0 5-1 1 3 2 5-3 2-5 3-3-2-4-4 2-3Z"/><circle cx="-10" cy="-26" r="1.5" fill="#fff3aa"/>',
    lluvia:'<path fill="#a9e4ea" d="M-10-31q7 9 0 9t0-9Z"/><path fill="#fff" d="M-12-26q0 3 2 3-4 0-2-3Z"/>'
  }[estacion];
  const noche=luz==='noche',ocaso=luz==='ocaso';
  const cielo=noche?'#192459':ocaso?'#865495':'#4ba9cf';
  const bruma=noche?'#827cb2':ocaso?'#ffae69':'#ffe596';
  const tronco=noche?'#102445':'#123e46',brotes=noche?'#42758b':'#409271';
  const vista=cuadrada?'106 0 144 144':'0 0 256 144';
  const cieloEstrellado=noche?`<path fill="#ffefb1" d="${estrellas(86,48)}"/>`:'';
  const refugio=`
    <path fill="#77a48b" d="M0 96q38-6 63 4l11 19-74 18Z"/>
    <path fill="#438676" d="M0 112q25-8 84 11l-2 12H0Z"/>
    ${pino(40,106,.35,'#255966','#73a994')}
    ${noche||ocaso?`<path fill="${noche?'#142352':'#d24423'}" opacity="${noche ? .48 : .14}" d="M0 90l58-35 19 15 14-4 14-19 24 26 8-15 16 11 32-21 18 15 38-28 15 6v104H0Z"/>`:''}
    <g transform="translate(53 87)">
      <ellipse fill="#11353b" opacity=".6" cx="8" cy="21" rx="30" ry="3"/>
      <path fill="#ffebc8" opacity=".72" d="M17-4q-12-7 1-13t-3-14q22 6 6 15t-4 12"/>
      <path fill="#693838" d="M14 0v-10h6V0Z"/>
      <path fill="#a34d2b" d="M-12 20V5L0-7l13 12v15Z"/>
      <path fill="#6b3a34" d="M13 6h18v14H13Z"/>
      <path fill="#dd5633" d="M-1-8h20L35 7H13Z"/>
      <path d="M-16 7 0-9 15 7h19" fill="none" stroke="#ffad56" stroke-width="2.5"/>
      <path fill="#4f342e" d="M-4 20V9h8v11Z"/>
      <path fill="${noche||ocaso?'#ffda6c':'#bdebea'}" d="M-3 10h6v4h-6ZM16 10h5v6h-5ZM23 10h5v6h-5Z"/>
      <circle r="2" fill="#ffe3a0"/>
      <path d="M-4 20h8c2 5 39 4 46 17l-22 7c-3-13-28-11-32-24Z" fill="${noche?'#948985':ocaso?'#eeaf89':'#f5cf92'}"/>
      ${noche||ocaso?'<g fill="#ffdf84"><circle cx="22" cy="13" r="11" opacity=".11"/><circle cx="22" cy="13" r="8" opacity=".13"/></g>':''}
    </g>
    ${pino(5,119,.85,tronco,brotes)}${pino(28,127,.53,tronco,brotes)}${pino(83,114,.21,tronco,brotes)}
  `;
  const prado=`
    <path fill="${tronco}" d="M0 102q21 1 44 18t64 14l54 2q54-5 94-25v34H0Z"/>
    <path fill="${brotes}" d="M0 113l15 14-4-12 18 17-3-11 20 14q40 7 79 6H0ZM177 144q27-3 44-14l-2 6 10-9-2 7 13-14-3 9 19-13v28Z"/>
    <g fill="${noche?'#fff394':'#ffb85a'}">${serie(21,i=>{
      const x=i<12?7+i*8:244-(i-12)*4.7;
      const y=(i<12?103+i*2:111+(i-12)*1.8)+(i*7)%12;
      return `<g transform="translate(${x} ${y}) scale(${.52+(i%3)*.2})">
        ${noche?'<circle r="5" opacity=".16"/>':'<path stroke="#73be8d" d="M0 9V2m0 4-4-2m4 4 4-3"/>'}
        ${noche?'<circle r="1.5"/>':`<path fill="${['#f5a95f','#ffd584','#ff8f73'][i%3]}" d="M0-3q3 1 1 2 4-1 1 2-2 4-3 0-4 2-2-2-1-2 2 0Z"/>`}
        <circle r=".9" fill="#fffcdc"/>
      </g>`;
    })}</g>`;
  return mirador({vista,cielo,bruma,noche,estrellas:cieloEstrellado,refugio,prado,insignia});
}

export function bolsillo({svg,h,dia,portal}) {
  return `<svg viewBox="0 0 360 720" aria-hidden="true" focusable="false">${h?bahia(h,dia):nocheDeFiesta(svg,portal)}</svg>`;
}
