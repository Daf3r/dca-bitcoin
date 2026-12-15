// 372 · Un puesto frente al campanario. La ilustración se carga solo al
// asomarse a Gráficos. Recibe proporciones, nunca las cifras del libro.
import {brillo, cara, degradado, firmamento, paleta, pico, pinar, pino, punto, serie} from './arte-relieve.js';

const p='mv-';
const franja='x2="1" y2=".05"';

function materiales() {
  return `<defs>
    ${paleta(p,'alba')}
    ${degradado('mv-prado',['#f3c658','#88ad4b','#307963','#26535a'])}
    ${degradado('mv-madera',['#4b2831','#b46535','#85472e','#482630'],franja)}
    ${degradado('mv-mesa',['#ffd190','#de8a48'])}
    ${degradado('mv-blanco',['#fffbed','#ffe6c4','#eda770'])}
    ${degradado('mv-mandarina',['#fa8b3f','#e5582b','#b63726'])}
    ${degradado('mv-oro',['#8c4021','#de8228','#ffde71','#e98c22','#994624'],franja)}
    ${degradado('mv-canto',['#da740c','#ffb51e','#ffdd50','#fc9f0e','#d46614'],franja)}
    ${degradado('mv-piel-pan',['#ffda76','#e67e28','#9e3c20'])}
    ${degradado('mv-mostaza',['#ffe15c','#ffab12','#d96709'])}
    ${degradado('mv-jarra',['#d39454','#ffdc98','#ffefc5','#efbd84'],franja)}
    <g id="mv-moneda">
      <path d="M-11-5H11V0Q4 5-11 1Z" fill="url(#mv-canto)" stroke="#d16a16" stroke-width=".8"/>
      <ellipse cy="-5" rx="11" ry="2.5" fill="#ffe15b" stroke="#fff097"/>
      <path stroke="#fffad3" d="M4-4v4M7-4v3"/>
    </g>
  </defs>`;
}

function casas(x,y,k) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#884943" d="M0 2V-31L16-49 58-45 72-27V-2Z"/>
    <path fill="#ffd591" d="M0 0V-31L16-47 29-30V0Z"/>
    <path fill="#ffedb7" d="M29-30H69V-3L29 0Z"/>
    <path fill="#bc4127" d="M-5-27-4-32 15-53 60-51 76-27 29-28 15-47Z"/>
    <path fill="#fa8834" d="M15-52 60-51 72-32 30-33Z"/>
    <path fill="#364050" d="M11 0V-14A5 5 0 0 1 21-14V0ZM35-19h6v9h-6zm12 0h6v9h-6zm12 0h6v9h-6z"/>
    <circle fill="#663337" cx="15" cy="-30" r="3"/>
  </g>`;
}
function comarca() {
  return `${firmamento(p,'alba',460,62,24)}
    <path d="M180 123 304 102 350 120 426 74 447 91 486 72 520 102 560 80V225H180Z" fill="#c47a68"/>
    ${pico(525,45,.78,true)+pico(393,79,.56,true)}
    <path fill="#44737a" d="M130 185 302 132 337 136 410 103 456 121 516 84 560 88V248H130Z"/>
    ${pinar(193,159,375,31,79,'#316467',-26,106)}
    <path fill="url(#mv-prado)" d="M0 145Q165 100 361 179Q451 187 560 115V365H0Z"/>
    ${pinar(229,160,73,45,14,'#1f594b',7,16)+pinar(396,177,109,34,20,'#2d694f',-8,22)}
    <path fill="#8e4633" d="M299 163V112L313 96 330 111V155L315 168Z"/>
    <path fill="#ffebbd" d="M299 166V110H317V167Z"/>
    <path fill="#ecaa66" d="M317 109 327 112V158L317 167Z"/>
    <path fill="#ec652b" d="M295 111 312 81 329 112Z"/>
    <path fill="#9a4132" d="M312 81 319 112H329Z"/>
    <path fill="#404150" d="M305 126v-7a3 3 0 0 1 6 0v7Zm15-2v-5l4 1v5Z"/>
    <path stroke="#774232" stroke-width="1.5" d="M312 85V74m-4 4h8"/>
    ${casas(328,163,.55)+casas(276,171,.48)+casas(308,170,.38)+casas(512,151,.76)}
    <path fill="#7f9d40" d="M0 175Q252 156 332 176T560 136V242H0Z"/>
    <path fill="#ffd071" d="M337 170Q271 174 336 184T327 201Q382 193 332 180T337 170Z"/>
    ${pino(430,189,.52)+pino(276,187,.32)+pino(478,214,.79)+pino(551,222,.62)}
    ${pinar(0,231,573,45,63,'#206257',-19,129)}
    <path fill="#184544" d="M0 305Q90 205 223 241T560 211V360H0Z"/>
    <path d="${serie(107,i=>punto((33+i*51)%559,188+(73*i)%123,i%4===0?1.3:.73))}" fill="#fbdb6d" opacity=".65"/>
  `;
}

function toldo(){
  const bandas=serie(9,i=>{
    const x=-43+44*i,y=-27+47*i;
    return `<path fill="url(#mv-${i%2?'blanco':'mandarina'})" d="M${x}-2h44L${y+47} 47v13c-1 34-46 34-47 0V47Z"/>
      <path fill="#6a2821" opacity=".16" d="M${y} 47h47V60c-1 27-39 33-45 6Q${y+1} 55 ${y} 47"/>`;
  });
  return `<path fill="#593125" d="M0 19H357V60L242 183V312H0Z" opacity=".35"/>
    <path fill="url(#mv-madera)" d="M25 40H72V328H25ZM215 40H241V307H215Z"/>
    <path stroke="#552d27" stroke-width="14" d="M225 153 319 53M0 68H351"/>
    <path stroke="#a05229" stroke-width="7" d="M226 160 319 61"/>
    <path fill="#d68239" d="M236 78H240V166L238 180ZM71 79H67V161L69 171Z"/>
    <path d="M0 18H343V57H0Z" fill="#342327"/>
    ${bandas}
    <path d="M0 45H395V47H0Z" fill="#fff2b7" opacity=".36"/>
    <path d="M107-4Q23 6 3 136M47 23 13 58" stroke="#703924" stroke-width="4" fill="none"/>
    <g class="mv-rama">${serie(13,i=>{
      const x=[114,94,76,69,53,35,26,14,17,11,5,33,5][i], y=[-7,7,2,13,21,38,55,72,93,108,122,14,22][i];
      return `<path transform="translate(${x} ${y}) rotate(${i%2?-51:28})" fill="${['#edc634','#598139','#c4b32a','#719533'][i%4]}" d="M0 0Q-15 14 0 33Q17 18 0 0"/>`;
    })}</g>`;
}

function panadero() {
  return `<g>
    <g class="mv-saludo">
      <path fill="#eda66a" d="M157 251Q200 221 222 193T261 181C293 205 228 261 198 274Z"/>
      <path fill="url(#mv-piel)" d="M156 245Q184 239 231 181C249 155 282 180 268 201Q258 222 193 268Z"/>
      <path fill="#ffe5bc" d="M218 205Q230 170 247 172Q254 176 246 184L230 207Z"/>
      <path d="M237 179Q263 158 269 190M256 176 254 180" fill="none" stroke="#fff6df" stroke-width="4" stroke-linecap="round"/>
    </g>
    <path fill="#ed9153" d="M65 338C55 302 69 230 131 212Q217 198 243 338Z"/>
    <path fill="url(#mv-piel)" d="M65 335C55 288 81 218 157 212Q229 223 239 335Z"/>
    <path fill="#ffeed2" d="M104 332Q126 249 183 240Q230 258 239 333Z"/>
    <path fill="#eab070" d="M88 289Q135 276 153 298Q148 274 103 275Z"/>
    <path fill="url(#mv-piel)" d="M101 266C147 265 171 294 141 311Q109 332 90 316Z"/>
    <path stroke="#d89056" d="M113 270Q131 272 143 286" stroke-width="2" fill="none"/>
    <path fill="#a64f1f" d="M79 225Q117 215 176 209L209 221Q216 253 103 260L79 244Z"/>
    <path fill="url(#mv-mostaza)" d="M76 226Q97 214 137 225L185 205Q229 216 192 242Q169 258 91 251Q74 251 76 226"/>
    <path fill="#d46a14" d="M90 244Q150 252 193 231Q165 254 90 244M181 237 204 296 173 303 166 245Z"/>
    <path fill="url(#mv-mostaza)" d="M167 235Q182 263 176 303L208 299Q198 255 181 232ZM184 236Q200 264 199 282L221 275Q212 242 192 229Z"/>
    <path stroke="#d3750f" stroke-width="3" stroke-linecap="round" d="M178 303v7m6-8 1 7m5-7 1 6m5-7 1 6m5-7 1 6m4-6 2 5"/>
    <g transform="translate(138 169) rotate(-12) scale(1.51)">
      <g class="mv-panadero">
        ${cara(p,{mirada:5})}
        <path fill="#efb480" d="M-23-38-26-44Q-46-48-33-62Q-23-77-10-69Q6-82 18-69Q41-70 34-47Q33-42 24-41L21-31Z"/>
        <path fill="#fffbec" d="M-24-40-26-47C-42-51-33-74-15-68Q-5-81 9-71Q25-78 29-64Q42-47 25-44L21-34Z"/>
        <path fill="#f5d8bb" d="M-29-57Q-22-48-17-51Q-24-60-16-68Q-18-57-10-51L-7-50Q-10-65-4-69L0-51Q13-58 10-71Q20-60 12-50Q27-53 32-61Q36-48 21-43L-22-40Z"/>
        <path fill="#fff6e5" d="M-25-46Q-2-51 25-45L23-35Q-4-43-22-34Z"/>
        <path stroke="#f8cfa6" stroke-width="1.5" fill="none" stroke-linecap="round" d="M-23-35Q-2-44 22-36"/>
      </g>
    </g>
  </g>`;
}

function hogaza(x,y,k=1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#a44221" d="M-42 0C-47-40 36-51 44-5Q50 14-9 12Q-42 14-42 0"/>
    <path fill="url(#mv-piel-pan)" d="M-41 0C-47-44 35-50 44-6Q44 11-13 8Q-40 10-41 0Z"/>
    <path fill="#fff0ae" d="M-23-27Q-19-27-9-9Q-17-10-25-25ZM-5-32Q0-33 11-9Q-1-18-7-30ZM14-31Q23-29 28-11Q20-19 14-31Z"/>
    <path fill="#fff3af" opacity=".8" d="${serie(29,i=>punto((i*31)%63-33,-5-(i*41)%16,.9))}"/>
  </g>`;
}

function mostrador() {
  return `<path fill="#613524" d="M0 342H560V380H0Z"/>
    <path fill="url(#mv-mesa)" d="M0 324Q92 328 560 321V349L0 354Z"/>
    <path fill="#b4562a" d="M0 354 560 349V360L0 365Z"/>
    <path fill="#ffce80" d="M0 353 560 347V350L0 355Z"/>
    <path fill="#743a25" d="M246 361H326L314 380H248ZM334 360H479L475 380H324ZM482 360H560V380H481Z"/>
    <path stroke="#7c311e" stroke-width="1.5" d="M2 367H95M153 367H213M280 378l-29-1M477 369h27m2 0h13m-141 4h54M258 341l22-1m1 0h17m-54 9h56" opacity=".65"/>
    <path fill="url(#mv-blanco)" d="M14 327 195 331 228 352 220 380H61L53 354Z"/>
    <path fill="#c8492d" d="M18 327 27 327 74 354 84 380H68L62 354ZM169 330H183L213 351 206 380H193L199 353Z"/>
    <path fill="#ba772f" d="M15 329Q99 321 164 332Q230 351 63 352Z" opacity=".5"/>
    ${serie(3,i=>`<g transform="translate(${13+i*27} 287) rotate(${i*11-19})">
      <rect width="28" height="76" rx="15" x="-14" y="${-75-i%2*17}" fill="url(#mv-piel-pan)"/>
      <path d="M-9-59Q3-56 8-47M-10-41Q0-40 7-30M-9-25Q1-23 9-12" fill="none" stroke="#ffe788" stroke-width="4" stroke-linecap="round"/>
      </g>`)}
    <path d="M-10 279H95L84 328H0Z" fill="#8f431c"/>
    <path stroke="#d0803a" stroke-width="4" d="M0 284H93M0 292H89M0 300H88M0 309H87M0 318H86"/>
    <path stroke-linecap="round" stroke="#f4b456" stroke-width="7" d="M0 279H95M15 285l4 38m16-38 4 38m17-38v38m23-38-3 38"/>
    <path stroke="#b75821" stroke-width="3" stroke-dasharray="3 4" d="M0 280h93M19 290v32m18-32v32m19-32v32m22-32v32"/>
    ${hogaza(129,333,1)+hogaza(55,335,1.23)+hogaza(166,335,.63)}`;
}

function ramo() {
  const flores=[[0,-127,1],[-17,-90,.76],[20,-108,.69],[13,-84,.94],[-22,-114,.6],[-9,-103,1],[29,-91,.66],[12,-135,.52]];
  return `<g transform="translate(517 325)">
    <ellipse fill="#802d25" opacity=".36" cy="4" rx="39" ry="5"/>
    <path stroke="#93ab46" stroke-width="2" fill="none" d="${flores.map(([x,y])=>`M-5-44L${x} ${y}`).join('')}"/>
    <path fill="#96c452" d="M-5-55Q1-75 29-70Q10-56-5-55M-9-62Q-33-78-29-90Q-12-78-9-62M-6-77Q4-108 22-98Q14-85-6-77M8-98Q23-136 29-121Q18-102 8-98"/>
    ${flores.map(([x,y,k],j)=>`<g transform="translate(${x} ${y}) scale(${k})">
      <path fill="${['#fb9360','#ffc32c','#f49a84','#ffcf3b','#fff9d1','#ffcc3d','#ffbaa5','#ff9449'][j]}" d="${serie(7,i=>{
        const a=i*Math.PI*2/7; return punto(7*Math.cos(a),7*Math.sin(a),4);
      })}"/><circle fill="${j%2?'#c66223':'#fff59d'}" r="4.5"/></g>`).join('')}
    <path stroke="#fcdfa5" fill="none" stroke-width="6" d="M15-56C49-67 43-29 23-21"/>
    <path fill="url(#mv-jarra)" d="M-23-66H19Q12-48 20-41Q32-16 19 2Q1 7-23 2C-32-23-28-31-20-42Q-11-52-23-66"/>
    <path fill="#326581" d="M-3-21Q-14-30-14-37Q-3-35-3-21M-2-19Q0-32 14-36Q12-22-2-19M-2-31Q-10-41-1-46Q6-40-2-31M-2-10Q-19-11-19-20Q-3-21-2-10M-1-10Q2-21 14-21Q12-11-1-10Z"/>
    <path stroke="#397284" fill="none" stroke-width="1.5" d="M-2-37V-1M-18-56Q1-53 15-56M-23-3Q0 0 20-3"/>
  </g>`;
}

function gorrion() {
  return `<g transform="translate(465 338)">
    <ellipse cx="0" cy="1" rx="23" ry="3.4" fill="#7b361d" opacity=".5"/>
    <path stroke="#5c3d2e" stroke-width="1.9" d="M-6-9L-9 0h-4M0-10 3 0h-4"/>
    <g class="mv-pico">
      <path fill="#5d3427" d="M-3-14 28-13 36-6 16-7Z"/>
      <path fill="#ffbc49" d="M-21-23Q-19-39-4-32L18-13Q-12 6-21-23"/>
      <path fill="#ffdd8b" d="M-22-24Q-19-36-6-31L0-26Z"/>
      <path fill="#b15229" d="M-3-24Q18-22 23-11Q-5-8-3-24"/>
      <path fill="#f08525" d="M-20-24Q-8-25-3-13Q-17-11-20-24Z"/>
      <path fill="#382c29" d="M-21-27-29-24-21-22Z"/>
      <circle cx="-14" cy="-26" r="2.3" fill="#392324"/>
    </g>
  </g>`;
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
  return `<g transform="translate(373 188)">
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

export function puesto() {
  return `<svg class="mv-puesto" viewBox="0 0 560 380" aria-hidden="true" focusable="false">
    ${materiales()}
    ${comarca()}
    ${toldo()}
    ${panadero()}
    ${mostrador()}
    ${balanza()}
    ${ramo()}
    ${gorrion()}
  </svg>`;
}
