// Postales animadas de Línea. No se usa la nota, el contenido de la carta
// ni el nombre de la persona para formar el dibujo.
import {abrigo,bandera,brillo,cara,degradado,f,flores,mano,montes,paleta,pino,punto,refugio,serie} from './arte-relieve.js';

const escena = {
  primera:['alba','Un oso consulta un mapa junto a la tienda al amanecer.'],
  campamento:['tarde','Dos osos se abrazan al llegar a la bandera del refugio.'],
  sendero:['dia','El guía consulta el mapa desde un mirador.'],
  racha:['noche','El sendero se ilumina bajo las estrellas.'],
  lluvia:['lluvia','Los osos comparten el paraguas en una tarde de lluvia.'],
  bosque:['dia','Cuatro estaciones en un árbol. El pequeño recoge una hoja dorada.'],
  carta:['tarde','El cartero entrega un sobre junto al refugio.'],
};

function abrazo(p,lluvia) {
  return `<g transform="translate(376 141) rotate(6) scale(1.28)">
    <path fill="#9e482a" stroke="#583741" stroke-width="4" d="M21 30Q55 12 53 45V88L13 90Z"/>
    <path fill="#ef9a42" d="M22 42Q46 33 54 42V63L29 69ZM22 23Q52 9 56 36L27 40Z"/>
    ${abrigo(p)}
    <path fill="none" stroke="#183c60" stroke-width="25" stroke-linecap="round" d="M25 52Q40 70 53 57"/>
    <path fill="#ed6236" d="M31 57Q41 56 50 51L53 63Q42 70 40 69Z"/>
    <g transform="rotate(14)">${cara(p,{gorro:!lluvia,mirada:-2})}</g>
    ${lluvia?paraguas():bandera(58,92,1.03)}
    ${mano(55,56,.91)}
  </g>
  <g transform="translate(287 190) rotate(-16) scale(1.09)">
    ${abrigo(p,true)}
    <g class="rv-bufanda"><path fill="#b43532" d="M-11 35Q-41 70-81 53L-75 65-86 76Q-28 86 4 45Z"/><path fill="#fc6041" d="M-76 55Q-28 60-19 35L0 36Q-32 76-78 61Z"/><path fill="#f8b056" d="M-64 56L-58 57-65 79-70 78ZM-54 58H-50L-56 78H-60Z"/></g>
    <path fill="none" stroke="#305947" stroke-width="25" stroke-linecap="round" d="M20 60Q48 72 72 45"/>
    <path fill="none" stroke="#528454" stroke-width="16" stroke-linecap="round" d="M17 55Q41 66 66 42"/>
    <path fill="#db9a43" d="M49 47 56 42 67 60 61 65Z"/>
    ${mano(75,40,.92)}
    ${cara(p,{feliz:true,mirada:4})}
    ${mano(-44,25,.95)}
  </g>`;
}

function paraguas() {
  return `<g transform="translate(0 31)"><path fill="none" stroke="#562d3a" stroke-width="4" stroke-linecap="round" d="M49 41q0 9 9 4V-110"/>
    <path fill="#ed623c" d="M-137-54Q-123-115-13-124 92-135 109-65Q84-80 56-62 15-79-13-57-56-72-81-51-116-65-137-54Z"/>
    <path fill="#ffd062" d="M-81-51Q-64-113-13-124-36-95-13-57-56-72-81-51ZM56-62Q55-111-13-124 92-135 109-65Q84-80 56-62Z"/>
    <path fill="#6c3243" d="M-14-123v-8h4v8Z"/></g>`;
}

function mapa(p,tipo){
  const sobre=tipo==='carta', guia=tipo==='sendero';
  const objeto=sobre?`<path fill="#ffdc9a" stroke="#b66a3b" stroke-width="2" d="M-40 48H42V99H-40Z"/>
    <path fill="#fff2c5" d="M-39 48H41L2 80Z"/><circle cy="74" r="10" fill="#c73e27"/>
    <path fill="#ffdb6e" d="M-7 76l5-6 2 3 3-5 5 8Z"/>`:
    `<path fill="#f3bc72" stroke="#a96542" stroke-width="1.6" d="M-38 45-7 49 17 41 40 43 42 94 12 90-9 99-40 93Z"/>
    <path fill="#fff4cc" d="M-38 45-7 49-9 98-38 92ZM17 42 40 43 41 92 12 90Z"/>
    <path fill="#4d7880" d="M5 64 17 51 20 54 24 48 33 61Z"/><path fill="#718944" d="M-34 80-29 69-23 80ZM-24 77-19 64-14 76Z"/>
    <path stroke="#c85f38" stroke-width="2" fill="none" stroke-dasharray="3 2" d="M-28 87Q-20 75-7 82T7 76Q2 67 18 66"/><circle cx="19" cy="66" r="2.5" fill="#d0432a"/>`;
  return `<g transform="translate(${guia?378:192} 129) scale(${guia?-1.22:1.22} 1.22)">
    <path fill="#cd662c" stroke="#74372b" stroke-width="3" d="M-35 13Q-62 18-57 81L-23 84-10 16Z"/>
    <path fill="#feb45a" d="M-61 30Q-55 11-35 15L-31 29ZM-52 41-29 43-31 66-55 66Z"/>
    ${abrigo(p)}
    ${cara(p,{gorro:true,mirada:5})}
    <path fill="none" stroke="#214060" stroke-linecap="round" stroke-width="22" d="M-31 49-39 70M25 50Q36 73 42 66"/>
    <g transform="translate(4 0) rotate(-5 4 70)">${objeto}${mano(-38,68,.8)}${mano(41,68,.8)}</g>
  </g>`;
}

function bosque(p){
  const colores=['#c0dfdb','#f19b94','#7eae49','#e97837'];
  const hojas=colores.map((c,i)=>{
    const relleno=serie(32,j=>{
      const x=f(66+119*i+Math.sin(j*2.04)*((j*17)%83)),y=f(29+Math.cos(j*2.04)*((j*33)%48));
      return punto(x,y,11+j%12);
    });
    return `<path fill="${c}" d="${relleno}"/><path fill="#fff2a6" opacity=".57" d="${serie(24,j=>punto(6+119*i+j*31%130,j*29%62,1+j%4))}"/>`;
  }).join('');
  return `<path fill="#693c3b" d="M0 263Q121 238 122 144T-16 24L22 0Q73 15 143 109 205 112 187-17H209Q217 74 205 87 329 15 516 0L505 24Q284 42 197 132 147 201 231 245L309 267Z"/>
    <path fill="#b75d34" d="M65 254Q179 205 133 105L95 52 141 91Q196 100 200 26L202 88 340 38Q171 114 165 165T198 243L155 204Z"/>
    <path fill="#e29046" d="M114 224Q174 177 150 91L159 127 211 92Q176 117 168 148Z"/>
    <path fill="none" stroke="#5f393c" stroke-width="8" stroke-linecap="round" d="M147 122 70 75 21 71M188 115 282 83 360 38 414 57 464 37"/>
    ${hojas}
    <path fill="#ffbd2c" d="${serie(7,i=>`M${240+i*27} ${40+i*47%38}q-4 4-6 11t9 6q8-1 4-9t-7-8Z`)}"/>
    <g transform="translate(316 162) rotate(-7) scale(1.1)">
    ${abrigo(p,true)}${cara(p,{mirada:6})}
    <path fill="none" stroke="#39614f" stroke-linecap="round" stroke-width="22" d="M-26 55-35 77M25 52 60 29"/>
    ${mano(-36,81)}${mano(63,26)}
    <g class="rv-hoja"><path d="M63 28 72-21" stroke="#b46c35" stroke-width="3"/>
    <path fill="#ec6325" d="M68 5 42-8 52-11 50-27 62-19 73-44 81-16 99-20 90-8 95-3Z"/>
    <path fill="#ffcb50" d="M68 5 50-27 62-19 73-44Z"/></g>
    </g>`;
}

function suelo(noche) {
  return `<path fill="${noche?'#446483':'#94705e'}" d="M0 258 37 235 81 244 155 234 218 264 255 271 329 252 390 278 451 251 472 255 513 231 560 238V308H0Z"/>
    <path fill="${noche?'#a5d6dc':'#ffaa58'}" d="M0 258 37 235 81 244 30 242ZM98 252 155 234 210 260 149 245ZM390 278 451 251 472 255 513 231 560 238 513 239 475 266 449 259Z"/>
    <path fill="#343445" d="M0 274 76 256 124 284 136 275 172 285 210 272 242 292 313 290 374 279 391 288 450 260 478 278 530 256 560 268V310H0Z"/>
    <path fill="#62627a" d="M0 275 75 256 55 308H0ZM112 307 138 277 173 285 160 291 202 307ZM314 306 374 279 351 309ZM397 309 449 262 479 278 442 272 435 297ZM483 284 531 256 560 268 551 308 525 298Z"/>
    <path fill="#ffbc61" d="M0 275 75 256 122 283 72 263ZM135 276 173 285 211 272 241 292 207 278 169 291ZM478 278 530 256 560 268 534 264Z"/>
    <path fill="#234b40" d="M0 309V245L18 273 36 230 40 277 66 266 52 294 99 301 106 308ZM470 308 510 287 502 272 531 288 550 250V280L580 250V309Z"/>
    ${flores(-10,309,1,noche)}${flores(464,307,1.18,noche)}
    <path fill="#ffd584" d="M99 309 93 294 106 302 105 286 117 304 127 288 125 309ZM364 309 353 298 361 298 362 291 371 304 384 292 380 309Z"/>
    <path class="rv-guinos" fill="#ffed95" d="${brillo(22,218,4)+brillo(97,279,5)+brillo(509,165,6)+brillo(459,37,4)}"/>`;
}

export function postalRecuerdo(arte) {
  const p='rv-', [hora,desc]=escena[arte], lluvia=arte==='lluvia', noche=hora==='noche';
  const izq=arte==='primera'||arte==='carta';
  let figura;
  if(arte==='bosque')figura=bosque(p);
  else if(izq||arte==='sendero')figura=mapa(p,arte);
  else figura=abrazo(p,lluvia);
  const lejos=arte==='primera'?
    '<path fill="#ff8223" d="M330 232L389 144 480 157 525 237Z"/><path fill="#f7c258" d="M330 232L389 144 436 235Z"/><path fill="#813c36" d="M355 232L389 159 416 235Z"/><path fill="#ff913f" d="M385 232L389 159 416 235Z"/>'
    :refugio(p,izq?421:91,238,1.22);
  return `<svg viewBox="0 0 560 308" class="rv-lamina" role="img" aria-label="${desc}" focusable="false">
    <defs>${paleta(p,hora)}${degradado('rv-rayo',['#ffed9e','#fff9dc'])}</defs>
    ${montes(p,hora)}
    ${pino(21,246,1.46,noche)}${pino(542,238,1.24,noche)}
    ${noche?`<path fill="none" stroke="url(#rv-rayo)" stroke-width="4" stroke-dasharray=".5 12" stroke-linecap="round" class="rv-senda" d="M30 264Q259 221 161 213T319 173"/>`:''}
    ${arte==='bosque'?'':lejos}
    ${pino(izq?506:26,251,.58,noche)}${pino(izq?526:42,249,.32,noche)}
    ${figura}${suelo(noche)}
    ${lluvia?`<path class="rv-gotas" fill="none" stroke="#c3edff" stroke-width="1.5" stroke-opacity=".6" d="${serie(64,i=>`M${i*103%560} ${i*71%367-54}l-4 11`)}"/>`:''}
  </svg>`;
}
