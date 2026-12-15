// El paseo no recibe el libro. Solo se carga a petición desde el álbum.
import { horizonteIncursion } from './incursion.js';
import { paisajeDeFecha, laminaSala } from './sala.js';
import { proyectar } from './proyeccion.js';
import { programasDelValle } from './estaciones-tv.js';
import { animarPostal, archivoAnimado } from './ritmo-postal.js';

const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function mural() {
  const {cielo,torre,castillo}=horizonteIncursion();
  const pinar=serie(106,i=>{
    const x=i*10-40,y=365+Math.round(18*Math.sin(i*.147))-Math.abs(53-i)*.53;
    return `M${x} ${Math.round(y)}l-10-4 8-12-6 2 7-12-3 1 5-${11+i*7%17} 6 17-4-3 8 12-5-1 7 12-6-2 8 12v47h-17Z`;
  });
  const reflejo=(x,color,ancho)=>`<path class="in-estela" fill="${color}" d="${serie(26,i=>{
    const w=8+(i*29%ancho);
    return `M${x+(i*17)%47-22-w/2} ${388+i*5}l${w} -1 -6 2 -${w} 1Z`;
  })}"/>`;
  const pino=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#081627" d="M-7 20V-28L-83-6-45-65-63-58-30-115-48-108-23-146-35-142-11-182-22-175 0-241 26-178 14-181 39-141 26-145 57-107 34-114 72-57 48-67 88-5 6-28V20Z"/>
    <path fill="#1b4053" d="M0-241 26-178 10-191 5-178ZM19-166 39-141 17-149ZM25-137 57-107 33-116ZM38-100 72-57 44-76ZM44-59 88-5 50-29Z"/>
  </g>`;
  return `<svg viewBox="0 0 960 540" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="paseo-noche" x2="0" y2="1">
        <stop stop-color="#090d2b"/><stop offset=".36" stop-color="#283266"/>
        <stop offset=".59" stop-color="#3c998e"/><stop offset=".72" stop-color="#ffc87a"/><stop offset="1" stop-color="#162a46"/>
      </linearGradient>
      <linearGradient id="paseo-agua" x2="0" y2="1">
        <stop stop-color="#588a9b"/><stop offset=".18" stop-color="#315371"/><stop offset="1" stop-color="#0f182e"/>
      </linearGradient>
      <linearGradient id="paseo-aurora">
        <stop stop-color="#396eff"/><stop offset=".5" stop-color="#a4f9f9"/><stop offset="1" stop-color="#68f393"/>
      </linearGradient>
      <radialGradient id="paseo-luz"><stop stop-color="#ffd177"/><stop offset="1" stop-color="#ff914b" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#paseo-noche)" d="M0 0H960V540H0Z"/>
    <path fill="url(#paseo-aurora)" opacity=".12" d="M0 84Q63 170 413 169T960 43V0Q735 156 355 121T0 21ZM0 93Q322 280 659 157Q305 273 0 66Z"/>
    <path fill="#cce4ff" opacity=".72" d="${serie(172,i=>`M${(i*673)%961} ${(i*i*17+114)%271}l1-2 1 2-1 2Z`)}"/>
    <g transform="translate(-231 4)">${cielo}</g>
    <path fill="#464a78" d="M0 232 53 171 170 244 284 159 368 249 394 238 460 314 582 210 614 247 703 164 769 213 874 109 960 215V413H0Z"/>
    <path fill="#6086a0" d="M284 159 344 231 325 223 283 189 294 211 273 206 236 255 247 205ZM703 164 738 209 696 191 670 225ZM874 109 932 198 877 146 857 194 858 167 817 191Z"/>
    <path fill="#bde0e2" d="M284 159 317 194 288 178 279 189 276 181 245 199ZM582 210 604 235 579 226 548 240ZM874 109 907 151 882 135 874 145 868 132 840 147Z"/>
    <path fill="#29385e" d="M0 162 51 221 89 219 212 293 286 230 399 317 445 286 534 332 632 211 778 301 879 190 960 129V421H0Z"/>
    <path fill="#1c2c4d" d="M0 196 263 291 348 275 458 357 629 310 871 240 960 208V402H0Z"/>
    <g transform="translate(180 309) scale(1.47)">${torre}</g>
    <g transform="translate(776 300) scale(1.47)">${castillo}</g>
    <path fill="#11263e" d="${pinar}"/>
    <path fill="#183753" d="M0 364Q170 301 303 354T567 360T810 319L960 356V390H0Z"/>
    <path fill="#1e4855" d="M0 371L145 356L302 373L562 370L756 350L960 372V392H0Z"/>
    <path fill="url(#paseo-agua)" d="M0 377H960V540H0Z"/>
    <path fill="#243450" opacity=".8" d="M0 377H407L364 406 288 392 184 462 0 414ZM539 377H960V475L714 407 668 427Z"/>
    <path fill="#c6faff" opacity=".27" d="${serie(115,i=>`M${(i*121)%960} ${379+(i*i*73)%151}h${10+i*7%79}l-10 1Z`)}"/>
    ${reflejo(180,'#8be9ff',69)}${reflejo(477,'#fcefb0',92)}${reflejo(778,'#7bf8c7',74)}
    <g fill="#132237">
      <path d="M262 348Q480 364 694 348V393H671Q659 337 634 388H626Q605 332 582 386H569Q532 330 503 386H492Q458 331 428 385H416Q390 332 362 386H353Q329 336 307 390H294Q285 351 262 394Z"/>
      <path stroke="#8ba69e" fill="none" stroke-width="2" d="M262 348Q480 364 694 348"/>
      ${serie(11,i=>{
        const x=278+i*40,y=346+Math.round(Math.sin(i*Math.PI/10)*8);
        return `<path d="M${x} ${y}v-10" stroke="#1c2635" stroke-width="2"/>
          <circle cx="${x}" cy="${y-10}" r="12" fill="url(#paseo-luz)" opacity=".7"/>
          <circle cx="${x}" cy="${y-10}" r="1.8" fill="#fff0a1"/>`;
      })}
    </g>
    <path fill="#102338" d="M0 284 80 347 196 377 305 397 73 394 0 410ZM960 271 860 343 768 369 636 384H960Z"/>
    <path fill="#091726" d="M0 367 86 403 187 414 157 423 320 477 527 526 692 481 786 477 863 412 960 389V540H0Z"/>
    ${pino(40,453,1.28)}${pino(100,435,.68)}
    <g transform="translate(960 0) scale(-1 1)">${pino(29,468,1.41)}${pino(103,447,.67)}</g>
    <path fill="#764e48" d="M240 540 393 469H561L707 540Z"/>
    <path stroke="#34293a" stroke-width="4" d="M380 478H582M355 490H607M324 505H637M279 525H679"/>
    <path fill="#1c2236" d="M387 490V437H401V490ZM552 488V444H567V488Z"/>
    <path fill="#ffc176" d="M386 439H403V443H386ZM551 445H568V449H551Z"/>
    <circle cx="394" cy="423" r="48" fill="url(#paseo-luz)" opacity=".65"/>
    <path fill="#271e33" d="M384 437V412H382L394 402 406 412H404V437Z"/>
    <path fill="#ffe79c" d="M387 415H392V432H387ZM395 415H401V432H395Z"/>
  </svg>`;
}

export function laminasPaseo(incursion, dia=window.libroCielo.dia()) {
  const lago=(titulo,h)=>()=>({titulo,h,dia,svg:paisajeDeFecha(dia,h).html});
  const vistas=[
    lago('Alba en el mirador',6),
    lago('La vela del mediodía',12),
    lago('Última travesía',17.7),
    ()=>({titulo:'La hora azul',svg:laminaSala({kiosco:true,dia})}),
    lago('La bahía dormida',21),
  ];
  if(incursion) vistas.push(()=>({titulo:'Doomsday',portal:true,svg:mural()}));
  return vistas;
}

export function pasear(incursion,alSalir) {
  const dia=window.libroCielo.dia(),vistas=laminasPaseo(incursion,dia);
  const programas=[{id:'paseo',nombre:'Paseo',demora:12000,vistas},...programasDelValle(dia)];
  function guardar(escena){
    if(!escena?.postal)return;
    const url=URL.createObjectURL(new Blob([archivoAnimado(escena)],{type:'image/svg+xml'}));
    const enlace=document.createElement('a');
    enlace.download=`valle-${escena.dia}.svg`;
    enlace.href=url;
    enlace.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return proyectar({n:vistas.length,alSalir,sala:{programas,guardar,animar:animarPostal}});
}
