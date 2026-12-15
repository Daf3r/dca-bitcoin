// Escenas del río y la cámara. El movimiento se aplica solo en las partes
// articuladas. La portada, la galería y los dos marcos de TV pueden coexistir.
import {abrigo,bandera,brillo,cara,degradado,f,firmamento,flores,mano,paleta,pico,pinar,pino,punto,refugio,serie} from './arte-relieve.js';

const marco='viewBox="0 0 560 440" aria-hidden="true" focusable="false"';

export function muelles(n,i) {
  const cantidad=Math.min(n,5),inicio=Math.max(0,Math.min(i-2,n-cantidad));
  return Array.from({length:cantidad},(_,k)=>inicio+k);
}

function caserio(p) {
  const casa=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#ffebae" d="M-14 0V-15L-4-28 8-15H19V1Z"/>
    <path fill="#ad5435" d="M-18-14-4-31 12-30 23-13 6-14-4-26-14-14Z"/>
    <path fill="#d1814d" d="M6-14H19V0H6Z"/>
    <path fill="#513849" d="M-8 0V-10H-3V0ZM0-10H4V-6H0ZM10-10H14V-5H10Z"/>
  </g>`;
  return `<g transform="translate(421 123)">
    <path fill="#fff2c7" d="M-10 0V-27H2V-7L6-19 15-9V0Z"/>
    <path fill="#e96a29" d="M-12-26-4-44 4-26ZM3-9 6-22 34-20 44-8Z"/>
    <path fill="#5a3640" d="M-6-16V-21Q-4-26-2-21V-16Z"/>
    <path fill="url(#${p}halo)" d="M-22-35H14V0H-22Z"/>
    ${casa(-18,4,.77)+casa(-42,10,.51)+casa(18,3,.65)+casa(41,2,.5)}
  </g>`;
}

function riberas(p) {
  const motas=serie(65,i=>punto(372+i*79%186,118+((i*37)%25)-(i*79%186)*.15,i%3===0?1.7:.8));
  return firmamento(p,'alba',237,86,32)+pico(146,54,.64)+pico(427,9,1.03)+
    `<path fill="#5a7390" d="M0 43 60 55 98 48 223 102 258 95 302 89 311 92 356 72 396 82 457 74 560 44V188H0Z"/>
    <path fill="#6c9a87" d="M0 51Q77 71 107 72L174 100 218 103 303 125 440 91 496 85 560 55V180H0Z"/>
    <path fill="#9aba69" d="M134 84Q225 115 305 120L316 136Z"/>`+
    pinar(0,72,277,27,46,'#406765',62)+pinar(282,142,281,24,67,'#276061',-56)+
    `<path fill="#96b451" d="M258 146Q355 134 397 123T560 83V182H0V140Z"/>
    ${caserio(p)}
    <path fill="#8ca843" d="M263 143 310 139 354 127 395 132 422 119 445 123 560 87V169H0Z"/>
    <path fill="#f8cb57" d="M304 140 354 127 393 132 357 131ZM398 132 422 119 498 114 422 125ZM459 125 516 97 560 87 526 99Z"/>
    <path fill="#ffe891" d="${motas}"/>
    <path fill="url(#${p}rio)" d="M0 143H560V440H0Z"/>
    <path fill="#e5ffc4" opacity=".62" d="M152 142Q237 150 349 144L420 150Q359 148 313 159L388 157Q292 178 226 183L177 163 263 150ZM352 197Q281 211 382 224T519 263Q510 247 367 229T352 197Z"/>
    <path fill="#78d6ca" d="M198 171Q459 142 236 184T396 259L347 248Q88 218 206 187ZM356 277Q574 320 212 347L236 359Q603 327 356 277Z"/>
    <path fill="#e8fff1" opacity=".79" d="${serie(122,i=>{
      const y=146+(i*67)%292,x=(i*127)%547;
      return `M${x} ${y}l${4+i*27%39} ${(i%4)-2}l${-12-i%11} ${f(1+(y-146)*.005)}Z`;
    })}"/>
    <path fill="#fdeeae" d="${serie(44,i=>`M${242+(i*137)%130} ${161+(i*79)%260}l${5+(i*23)%28}-1-12 3Z`)}"/>
    <path fill="#276659" d="M0 96Q113 82 258 133L339 141Q259 145 242 162L182 190Q129 228 308 274T-6 368Z"/>
    <path fill="#8eae54" d="M0 96Q115 98 276 137L329 141 271 148 302 141 230 146ZM102 208Q203 254 305 273T0 346L0 316 274 290Q145 273 102 208Z"/>
    <path fill="#3f574b" d="M313 151Q553 143 386 184T361 224L479 259Q532 279 456 314T464 440H560V139H520L393 143Z"/>
    <path fill="#799a39" d="M350 152Q466 134 560 112V380L479 346 449 325Q538 280 449 239L299 213Q265 199 384 177T323 151Z"/>
    <path fill="#c9c754" d="M284 206Q307 185 419 171T560 137L477 169Q338 179 315 202L453 238ZM449 325 506 282 560 278V318L521 310Z"/>
    <path fill="#f9db70" d="M279 207Q378 227 428 229L475 250 418 235ZM409 143 483 127 399 147ZM258 271 304 278 338 291 317 290Z"/>
    ${pinar(0,99,242,39,28,'#174751',49,6)}
    <path fill="#174751" d="M0 95 243 151 210 176 192 189 0 216Z"/>
    <path fill="#367452" d="M92 156Q142 172 216 151L255 153 198 168 139 195Z"/>
    <path fill="#99ae4a" d="M189 172 209 155 245 152 218 158Z"/>
    ${pino(29,192,1.9)}${pino(153,161,.75)}${pino(89,149,.94)}${pino(526,171,1.15)}${pino(493,173,.63)}
    <path fill="#285e4e" d="M0 111Q48 138 82 136L132 178 181 196 205 219 145 237 0 251ZM508 257 560 217V386L514 393 458 407 451 360Z"/>
    <path fill="#688b42" d="M0 173 58 170 110 199 143 213 84 220 0 253ZM453 344 560 285V350L503 362Z"/>
    <path fill="#244e3e" d="M381 210Q389 177 415 197 433 167 456 183 499 164 527 188L463 196 408 217Z"/>
    ${pino(544,310,.95)}${pino(462,195,.32)}${pino(470,194,.49)}${pino(450,197,.2)}
    <path fill="#547833" d="M210 176 190 174 176 202 188 221 143 222 147 175ZM429 210Q449 183 496 190L526 207Z"/>
    <path fill="#334551" d="M192 202 208 193 218 194 230 205 225 213 203 212ZM467 296 485 279 499 281 513 299 507 311 472 310Z"/>
    <path fill="#cd9972" d="M192 202 208 193 218 194 230 205 213 198 202 210ZM467 296 485 279 499 281 513 299 490 287Z"/>
    <path fill="#efb04e" d="${serie(19,i=>punto(3+i*37%94,144+i*21%64,i%3+1))}"/>
    <path fill="#ffd560" d="${serie(80,i=>punto(313+i*47%243,205+(i*23%33)-.0009*(i*47%243)**2,1+i%3*.47))}"/>
    <path fill="#327050" d="M379 440Q425 408 476 402L560 356V440Z"/>
    <path fill="#878e41" d="M411 439 432 416 488 403 560 371V440Z"/>
    <path fill="#f1b945" d="M394 434Q436 409 491 399L560 361V375L491 403Z"/>`;
}

function embarcadero(p,x,y,k,j,escogido,actividad) {
  const foco=escogido?1.34:1;
  return `<g transform="translate(${x} ${y}) scale(${k})" data-i="${j}" class="pieza rv-embarcadero${escogido?' sel':''}">
    <ellipse fill="#104359" opacity=".65" rx="62" ry="7" cy="10"/>
    <path fill="#553028" d="M-45 18V-11H-35V16ZM30 19V-8H40V18ZM-19 12V-4H-9V12Z"/>
    <path stroke="#d78d43" stroke-width="3" d="M-43 16V0M32 15V0M-18 10V1"/>
    <path fill="#522936" d="M-54-9-37-18H49L55-10V0H-54Z"/>
    <path fill="#bb652e" d="M-54-10-44-17 46-19 55-9 55-5-54-4Z"/>
    <path fill="#ffbe49" d="M-54-10-44-18H47L54-10Z"/>
    <path stroke="#b26634" stroke-width="1.4" d="M-22-17-28-10M-10-17-14-10M1-17V-10M15-17 18-10M27-17 33-10"/>
    <path fill="#743d27" d="M-50 9V-27H-40V8ZM39 7V-26H50V8Z"/>
    <path fill="#ffc359" d="M-51-27Q-47-31-39-27L-41-24H-49ZM38-26Q43-30 51-26L50-23H39Z"/>
    <path fill="none" stroke="#efb554" stroke-width="2" d="M-52-12-39-6M-38-11-52-6M37-11 51-5M51-10 38-5"/>
    <g transform="translate(0 -15) scale(${foco})">
      <circle cy="-19" r="${escogido?50:34}" fill="url(#${p}halo)" class="rv-lumbre"/>
      <path fill="#49253a" d="M-15 0V-4L-13-6V-26H-16V-29L-4-36A6 6 0 1 1 4-36L16-29V-26H13V-5L15-4V0ZM-3-40a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/>
      <path fill="#c97021" d="M-14-28-3-34 4-34 14-28ZM-12-5V-24H12V-5Z"/>
      <path fill="${actividad?'#ffce43':'#a1dcd5'}" d="M-10-6V-23H10V-6Z"/>
      <path fill="#fffbd2" class="rv-lumbre" d="M-6-21H5V-7H-6ZM-9-11-7-14-9-17ZM7-9 9-14 7-16Z"/>
      ${escogido?`<path fill="#fff4ad" d="${brillo(0,-53,8)}"/>`:''}
    </g>
    <path fill="${actividad?'#ffcc51':'#9af3d8'}" class="rv-reflejo" d="M-12 9H12L-1 12ZM-8 17Q4 15 14 18L-4 21ZM-6 23 9 24 0 27ZM-14 31 12 29 5 32ZM-6 36H8L1 38Z"/>
    <circle cy="-19" r="${f(41/k)}" fill="transparent"/>
  </g>`;
}

// El remo y las dos manos giran juntos. Cada puño está al final de una
// manga ancha para mantener los hombros quietos durante la palada.
function barca(p) {
  return `<g class="rv-barca">
    <path fill="#5b2a27" stroke="#ffbf5d" stroke-width="7" d="M-17 342Q193 350 294 308Q340 354 234 390L-10 421Z"/>
    <path fill="#9b4a24" d="M0 347Q148 356 282 315L224 360 0 388Z"/>
    <path fill="none" stroke="#612e2c" stroke-width="4" d="M20 346V373M56 347V373M254 325 260 343M274 317 277 328"/>
    <g transform="translate(129 219) scale(1.46)">
      <path fill="#c57027" stroke="#603532" stroke-width="4" d="M-59 31-15 31-3 89H-74Q-72 48-59 31Z"/>
      <path fill="#7f3929" d="M-70 46Q-90 54-79 88L-61 85-56 55-24 49V42Z"/>
      <path fill="#ffb745" d="M-79 52-62 51-68 63-81 64ZM-69 36-47 32-55 71-68 76Z"/>
      <path fill="#d77731" d="M-78 34Q-79 18-40 17L-30 36Q-65 51-75 45Z"/>
      <circle cx="-68" cy="32" r="13" fill="#ffb354" stroke="#73352a" stroke-width="3"/>
      <path fill="none" stroke="#a9502b" stroke-width="2.5" d="M-68 30q7 0 1 7t-8-5q0-11 13-7"/>
      ${abrigo(p)}
      <path fill="none" stroke="#c17638" stroke-width="8" d="M-40 38Q-13 29-17 70"/>
      <path stroke="#ffcb5d" stroke-width="3" fill="none" d="M-39 34Q-22 27-15 47"/>
      <path fill="none" stroke-linecap="round" stroke="#183d58" stroke-width="31" d="M-23 53Q-26 79 1 81M21 55Q44 86 61 49"/>
      <path fill="none" stroke-linecap="round" stroke="#2f7095" stroke-width="22" d="M-25 54Q-30 72 0 75M26 51Q44 79 59 49"/>
      <path fill="#204461" d="M-8 62 5 66 5 91-17 89ZM45 44 64 57 54 70 36 55Z"/>
      <g transform="rotate(-14)">${cara(p,{gorro:true,mirada:12,perfil:true})}</g>
    </g>
    <path fill="#743420" stroke="#4b2827" stroke-width="3" d="M-16 367Q204 379 295 311 322 292 303 354 290 410-12 435Z"/>
    <path fill="url(#${p}casco)" d="M-6 365Q201 378 296 308 322 292 301 355 280 391-8 422Z"/>
    <path fill="none" stroke="#8a3d26" stroke-width="2" d="M-9 384Q235 385 311 327M-4 406Q258 385 303 349"/>
    <path fill="#ffcd76" d="M0 363Q204 374 295 306 319 294 311 331L307 315Q308 303 300 310 213 378 0 372Z"/>
    <path fill="#faad4a" d="M100 393Q226 373 275 351L239 367ZM119 408 176 396 160 403Z"/>
    <g class="rv-remo">
      <path stroke="#693023" stroke-width="14" stroke-linecap="round" d="M76 388 237 268"/>
      <path stroke="#dd883a" stroke-width="10" stroke-linecap="round" d="M76 388 237 268"/>
      <path stroke="#ffd27a" stroke-width="3" stroke-linecap="round" d="M76 385 237 265"/>
      <path fill="#ffad31" stroke="#914121" stroke-width="2" d="M95 367Q84 377 64 381L-8 438Q13 461 41 449L93 402Q113 374 119 362L110 356Z"/>
      <path fill="#ffd374" d="M64 382 103 366 38 415 16 422Z"/>
      <path fill="#d56826" d="M98 376 48 430 26 433Z"/>
      ${mano(136,343,1.7)}${mano(224,278,1.62)}
    </g>
  </g>
  <g class="rv-onda">
    <path fill="#dbffec" d="M60 430Q248 400 286 368L291 371Q304 366 309 352L313 359 321 354 310 365Q355 369 316 390T152 426Q389 383 308 372 257 417 60 430Z"/>
    <path fill="#fff6d2" d="M0 433Q39 419 69 426L106 414 95 424 128 420 85 430 61 429 26 435 7 432Z"/>
    <path fill="#e8fff3" d="${serie(36,i=>punto(75+i*51%263,428-(i*51%263)**2*.0009+((i*17)%27-16),1+i%3*.8))}"/>
  </g>`;
}

const sitios=[[288,177,.51],[417,181,.54],[258,241,.63],[372,272,.78],[471,349,1.29]];
export function lucesDelRio(lista,i,p) {
  const visibles=muelles(lista.length,i);
  // El primer mes, cuando está solo, llega al muelle de la barca.
  return visibles.map((j,k)=>{
    const sitio=visibles.length===1?4:Math.round(k*4/(visibles.length-1));
    return embarcadero(p,...sitios[sitio],j,j===i,!!lista[j].nCompras);
  }).join('');
}

export function viajeRio(lista,{sel=null,p='viaje-'}={}) {
  const luces=lucesDelRio(lista,sel??lista.length-1,p);
  return `<svg class="rv-rio" ${marco}>
    <defs>${paleta(p,'alba')}
    ${degradado(p+'rio',['#84cec1','#279299','#176682','#0b4d67'])}
    ${degradado(p+'casco',['#feb546','#cf6929','#853724'])}</defs>
    <g class="rv-fondo" data-pieza="estratos">${riberas(p)}</g>
    ${barca(p)}
    <g class="rv-muelles">${luces}</g>
    ${flores(434,438,.78)}${flores(496,418,.73)}
  </svg>`;
}

function aurora(p) {
  return `<g class="rv-aurora">
    <path fill="url(#${p}aurora)" d="M342 0H560V9C500 49 314 39 332 107Q305 97 328 42Z"/>
    <path fill="none" stroke="#62fdb7" stroke-opacity=".16" stroke-width="4" d="M329 105C289 43 492 50 531 0"/>
    <path stroke="url(#${p}aurora)" opacity=".57" stroke-width="4" d="${serie(31,i=>{
      const x=i*6+334,y=68-i*1.65+23*Math.sin(i*.19-3);
      return `M${x} ${f(y)}l19 ${-(39+i*17%59)}`;
    })}"/>
    <path fill="#e9fffa" d="${brillo(433,41,3)+brillo(506,31,4)+brillo(367,71,2)+brillo(314,18,5)}"/>
  </g>`;
}

function bosqueLejano(noche) {
  return `<path fill="${noche?'#325881':'#677995'}" d="M0 151 46 168 170 123 261 187 424 170 560 131V240H0Z"/>
    ${pico(280,41,1.53,noche)}
    <path fill="${noche?'#1e4167':'#568286'}" d="M-5 169 76 203 165 191 194 175 217 177 290 136 358 162 403 145 495 196 560 189V333H-5Z"/>
    <path fill="${noche?'#41648f':'#a8b674'}" d="M0 200 165 191 194 175 218 177 284 141 234 182 186 196 115 239ZM65 251 158 224 297 178 225 218Z"/>
    <path fill="${noche?'#264c66':'#3e686f'}" d="M0 187 44 211 135 235 184 242 261 211 344 206 448 185 560 227V332H0Z"/>`+
    pinar(0,226,222,23,45,noche?'#1c3b5a':'#244f57',61)+pinar(192,283,369,28,54,noche?'#12364e':'#205559',-90);
}

function tienda(p,noche) {
  return `<g transform="translate(46 375)">
    <path fill="#8a3c26" d="M-62 8-34-39-29-56 16-64 60 2Z"/>
    <path fill="${noche?'#a7432f':'#f67c2e'}" d="M-65 5-38-35-30-54 13-61-22 3ZM20-56 54 0 38-4Z"/>
    <path fill="#ffb339" d="M-25 0 16-63 27-11Z"/>
    <path fill="#502736" d="M-20 1 16-55 31-3Z"/>
    <path fill="#ffed7d" d="M-8-4 15-49 26-6Z"/>
    <path fill="url(#${p}halo)" d="M-43-4-14-74 60-5Z"/>
    <path fill="none" stroke="#f8c85f" stroke-width="1.5" d="M-60 3-30-57 21-64 71 5M-36-37-54-7"/>
    <path stroke="#643333" stroke-width="3" d="M12-70 33 5M20-69-14 6M73 7V-2M-58 4V-3"/>
    <path fill="#ffffd0" d="M-31-53 17-67 19-62Z"/>
  </g>`;
}

function excursionista(p,x,y,k,cumbre) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <ellipse cy="127" rx="76" ry="11" fill="#132734" opacity=".48"/>
    <path fill="#f1b77d" d="M-34 88H33V100L37 115Q45 128 20 128L9 125 2 103-5 122-26 126Q-48 123-34 88Z"/>
    <path fill="#ffecc2" d="M-31 92H28L37 117 22 122 9 110 0 98-9 120H-33ZM-33 116Q-26 108-9 117T-8 123H-37Z"/>
    <g transform="scale(1 .86)">${abrigo(p)}</g>
    <path fill="#aa542b" stroke="#603034" stroke-width="4" d="M-47 38Q-18 38-24 79L-37 92H-75L-64 40Z"/>
    <path fill="#de8433" d="M-70 57-32 51-36 67-73 73Z"/>
    <path fill="#ffb841" d="M-65 22-38 22Q-18 20-22 46L-64 51Z"/>
    <circle cx="-60" cy="36" r="14" fill="#e99a37" stroke="#804122" stroke-width="4"/>
    <path stroke="#8b4226" fill="none" stroke-width="5" d="M-60 35q-2-6 5-4t0 12q-17 3-11-11M-38 23-40 49M-53 60-56 83"/>
    <g transform="rotate(-10)">${cara(p,{perfil:true,mirada:14,feliz:cumbre})}</g>
    ${cumbre?`<g class="rv-bufanda">
      <path fill="#b93426" d="M-36 33Q16 52 40 22L43 34Q23 70-31 52Q-57 29-92 45L-88 27-103 22Q-73 6-36 33Z"/>
      <path fill="#ff8238" d="M-87 23Q-64 13-35 36L-8 43Q-37 44-59 29Z"/>
    </g>${bandera(65,131,1.48)}`:''}
    <path fill="none" stroke="#1c3558" stroke-width="32" stroke-linecap="round" d="M-11 59Q13 81 ${cumbre?'60 38':'35 74'}"/>
    <path fill="none" stroke="#326084" stroke-width="22" stroke-linecap="round" d="M-10 56Q14 77 ${cumbre?'60 35':'35 70'}"/>
    ${cumbre?mano(64,36,1.2):mano(39,76,1.29)}
  </g>`;
}

function camino(p,noche,llano) {
  const m=llano?228:0;
  const d=llano?'M30 410C161 348 193 387 280 360C367 387 399 348 530 410':'M30 425Q45 385 144 376T245 339Q249 327 278 320C194 314 346 286 387 263S254 244 335 218 432 190 393 171 502 148 468 129Q452 119 392 131';
  const piedra=llano?'M0 366 77 374 143 335 192 350 227 335 278 351 321 330 401 338 444 325 561 350V440H0Z':'M22 394 132 356 197 315 261 268 277 233 303 221 320 184 363 171 390 131 459 114 536 135 560 216V440H0Z';
  return `<path fill="${noche?'#35507b':'#60546a'}" d="${piedra}"/>
    <g transform="translate(0 ${m})">
      <path fill="${noche?'#172c54':'#4b4359'}" d="M260 299 303 228 307 253 324 195 344 198 360 183 367 230 379 196 395 139 440 131 458 156 478 148 511 217 518 147 541 170 560 252V442H233Z"/>
      <path fill="${noche?'#587fb2':'#9b736e'}" d="M200 316 257 270 267 290 283 235 305 222 335 180 328 192 297 242 291 270 277 296 264 331ZM348 206 389 135 405 126 385 194 377 183ZM390 160 418 133 406 188 386 205ZM420 241 438 151 451 186 465 175 482 221 456 216 439 206ZM292 293 335 231 327 274 342 257 351 289 315 325Z"/>
      <path fill="${noche?'#8bb0d9':'#ffb267'}" d="M262 276 272 241 298 227 307 203 303 226 292 235 278 237ZM309 215 317 193 339 176 391 158 382 173 362 174 334 189ZM367 177 389 132 405 125 396 150 392 141 381 164ZM420 155 433 123 451 147 443 141 433 149 428 140ZM481 182 489 201 502 169 522 140 530 166 545 193 517 178 518 166 503 184 494 211ZM368 281 396 191 415 248 395 220 378 243Z"/>
      <path fill="${noche?'#dfedff':'#a8af55'}" d="M386 138 396 123 425 119 436 120 461 113 515 122 543 139 477 129 442 132 431 127 418 135ZM303 220 322 184 357 180 319 198ZM329 210 350 218 385 211 357 223 322 222ZM441 292 465 254 468 263 478 201 497 204 505 216 521 218 537 201 545 217 561 209 560 252 531 236 509 232 490 228 484 252 475 250 467 277Z"/>
    </g>
    <path fill="${noche?'#7997c2':'#8fa551'}" d="M0 372Q73 354 113 367L212 337 ${llano?'259 340 306 333 336 346':'231 318 260 302 271 308 301 301 286 330 318 322'} 348 355 398 321 516 334 560 299V440H0Z"/>
    <path fill="${noche?'#d9edf7':'#c9bd5e'}" d="M0 392 31 367 79 369 129 356 156 359 174 348 218 348 174 358 144 365 116 360 86 378 59 375ZM169 425 244 356 281 360 317 332 392 351 432 323 472 333 560 307V440Z"/>
    <path opacity=".8" fill="${noche?'#eaf9ff':'#ffdb76'}" d="${serie(66,i=>punto(14+(i*61)%237,378-(i*61%237)*.09+(i*31%59),i%3*.56+.86))}"/>
    <path fill="none" stroke="#db813c" opacity=".6" stroke-width="15" d="${d}"/>
    <path fill="none" stroke="url(#${p}ruta)" stroke-width="9" d="${d}"/>
    <path class="rv-senda" fill="none" stroke="#fff8c2" stroke-width="3.5" stroke-linecap="round" stroke-dasharray=".5 12" d="${d}"/>`;
}

function ladera(p,noche,baja,igual) {
  const alto=!igual&&noche!==baja;
  const espejo=igual?noche:baja;
  return `<g class="rv-vertiente">
    ${firmamento(p,noche?'noche':'alba',noche?457:76,noche?47:157,noche?17:35)}
    ${noche?aurora(p):''}
    ${bosqueLejano(noche)}
    <g${espejo?' transform="translate(560) scale(-1 1)"':''}>
      ${pino(38,381,1.55,noche)+pino(82,362,.78,noche)+pino(178,354,.48,noche)}
      ${camino(p,noche,igual)}
      ${pino(537,187+(igual?170:0),.93,noche)}
      <path fill="${noche?'#86c5e2':'#9eac60'}" d="M0 354 6 332 17 338 24 315 30 337 62 314 65 336 84 328 92 347 127 342 130 352 184 322 207 328 222 322 248 330 239 338 233 341 221 339 213 351 104 360 33 355Z"/>
      ${alto?refugio(p,481,126,.83)+excursionista(p,405,89,.34,true):tienda(p,noche)+excursionista(p,133,318,.43,false)}
      <path fill="${noche?'#254474':'#425445'}" d="M0 406 39 410 85 399 124 428 182 414 230 440H0ZM233 440 307 377 360 389 399 344 417 331 460 359 467 317 561 284V440Z"/>
      <path fill="${noche?'#90badd':'#718044'}" d="M231 440 294 384 336 360 366 379 455 341 513 312 560 295V440Z"/>
      <path fill="${noche?'#516a92':'#405c53'}" d="M311 405 357 352 390 328 401 299 414 333 434 319 460 260 516 291 553 197 560 298 461 332 371 393Z"/>
      <path fill="${noche?'#c4e5f8':'#97a250'}" d="M342 386 389 324 401 299 401 336 391 342 386 364 373 367ZM423 367 453 293 480 290 492 302 522 266 509 306 470 299 463 322 449 316Z"/>
      ${pino(511,405,1.23,noche)+pino(433,411,.85,noche)+pino(385,425,.59,noche)}
      <path fill="${noche?'#dfebff':'#8b9850'}" d="M53 440 84 419 107 417 135 397 167 416 202 408 259 432 331 420 386 404 441 419 560 374V440Z"/>
      ${flores(-14,442,.85,noche)}${flores(175,445,.7,noche)}
    </g></g>`;
}

export function camaraTiempo(cambio,{p='camara-',corte=50}={}) {
  const paletas=serie(2,i=>{
    const id=p+(i?'n':'d');
    return paleta(id,i?'noche':'alba')+degradado(id+'ruta',['#ffae2c','#ffdb51','#ff972e']);
  });
  return `<svg class="rv-camara" ${marco}>
    <defs>${paletas}
    <linearGradient id="${p}naurora" x1="0" y1="0" x2=".3" y2="1">
      <stop stop-color="#33ece5" stop-opacity=".1"/><stop offset=".63" stop-color="#15da98" stop-opacity=".59"/><stop offset="1" stop-color="#5cffbf" stop-opacity=".11"/>
    </linearGradient>
    <clipPath id="${p}corte"><rect class="rv-corte" width="${f(5.6*corte)}" height="440"/></clipPath>
    </defs>
    <g class="rv-fondo" data-pieza="tronco">${ladera(p+'n',true,cambio<0,cambio===0)}</g>
    <g clip-path="url(#${p}corte)">${ladera(p+'d',false,cambio<0,cambio===0)}</g>
    <path class="rv-linde" stroke="#fff6d9" stroke-width="2.8" d="M${f(5.6*corte)} 0V440"/>
  </svg>`;
}
