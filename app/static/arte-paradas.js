// Seis escalas pequeñas del camino. La ilustración conserva su identidad
// cuando pasa de tercera a segunda y a primera. Sin datos ni identificadores
// en el dibujo, que se comparte entre el sendero y el mapa.
import { entero, textoMeta } from './lib.js';
import { lugares } from './rumbo.js';
import { foto } from './foto.js';

export function lugarDeParada(p) {
  const [id,nombre]=lugares[p.orden%lugares.length];
  return {id,nombre};
}

// Las visitas son las únicas que visten al guía. El cartel indica el futuro.
export function trajeDeRuta(ruta) {
  return ruta.ultima ? lugarDeParada(ruta.ultima).id : 'senda';
}

const pino=`<path fill="#144e50" d="M0 3 11-13H7L14-24 20-13H17L26 3ZM13-18 13-30 7-17Z"/>
  <path fill="#52a87a" d="M13-31 6-17H10L3-7H7L0 3 11-1 14-9Z"/>`;
const isla=`<ellipse cx="60" cy="75" rx="54" ry="7" fill="#122c3c" opacity=".46"/>
  <path fill="#565275" d="M5 69 17 62H103L114 69 100 78 67 80 38 78 19 76Z"/>
  <path fill="#9dbd62" d="M5 69 19 62 98 61 115 68 76 73H43Z"/>
  <path fill="#dbd579" d="M5 69 24 63 76 63 65 66 90 69 50 71Z"/>`;
const rio=`<path fill="#287992" d="M7 68Q28 61 59 68Q104 62 115 71L90 78H25Z"/>
  <path fill="#6ed5c8" d="M9 69H47L31 72ZM44 76H89L57 79ZM68 67 107 66 106 69Z"/>
  <path class="pa-ola" fill="#fff2c3" d="M18 72H40L25 74ZM62 70H100L81 73ZM77 76H103L92 78Z"/>`;
const cedros=(x,y,t=1)=>`<g transform="translate(${x} ${y}) scale(${t})">${pino}<g transform="translate(14 -2) scale(.65)">${pino}</g></g>`;
const luceros=`<g class="pa-fiesta">
  <path fill="none" stroke="#173d48" stroke-width="2" d="M14 47Q33 64 56 52T107 44"/>
  <path fill="none" stroke="#fff3a2" stroke-width="3.5" stroke-linecap="round" stroke-dasharray=".1 9" d="M14 47Q33 64 56 52T107 44"/>
  <path fill="none" stroke="#f65d42" stroke-width="3.5" stroke-linecap="round" stroke-dasharray=".1 18.1" stroke-dashoffset="-9.1" d="M14 47Q33 64 56 52T107 44"/>
</g>`;

// Coordenadas locales de 120 × 84. Cada pieza móvil tiene su propio eje.
const vistas = {
  faro:`${cedros(60,63,1.1)}
    <path fill="#5d5a68" d="M9 69 18 58 37 56 42 50 63 54 78 68Z"/>
    <path fill="#478160" d="M17 60 38 54 62 52 70 60 43 63Z"/>
    <path fill="#fff4cf" d="M34 59 41 19H58L65 59Z"/>
    <path fill="#df4d34" d="M37 43 39 33 60 27 62 37ZM35 55 64 48 65 59H34Z"/>
    <path fill="#633c45" opacity=".33" d="M51 20 58 20 65 59H52Z"/>
    <path fill="#193549" d="M46 59V52Q49 46 53 52V59M46 37V31H51V37M36 25V19H63V25ZM40 20V11L49 5 59 11V20Z"/>
    <path fill="#de5434" d="M34 13 49 2 65 13Z"/>
    <path fill="#ffe391" d="M43 14H49V20H43ZM51 14H56V20H51Z"/>
    <path class="pa-haz" fill="#ffdf71" opacity=".6" d="M55 16 108 4 105 30 55 19Z"/>
    ${rio}
    <g class="pa-velero">
      <path fill="#6e3531" d="M70 63H108L100 71H80Z"/>
      <path stroke="#462e35" stroke-width="2.5" d="M88 64V36"/>
      <path fill="#ffbd57" d="M69 60 85 41V60Z"/>
      <path fill="#fff3ce" d="M90 60V34L106 59Z"/>
      <path fill="#e15e3d" d="M89 35V29L101 32Z"/>
    </g>`,
  molino:`${isla}${cedros(5,64,1.16)}
    <path fill="#a44835" d="M28 63V32H93V66H29Z"/>
    <path fill="#efb263" d="M28 63V31L51 11 72 31V65Z"/>
    <path fill="#172f40" d="M18 38 50 7 97 11 109 37H73L51 18 24 41Z"/>
    <path fill="#df5141" d="M52 10 96 12 107 32 76 30Z"/>
    <path fill="#ff9551" d="M21 34 49 7 97 10 99 15 52 12 25 37Z"/>
    <path fill="#7d342e" d="M32 63V41H47V63ZM50 28H59V37H50Z"/>
    <path fill="#ffeba3" d="M52 30H57V35H52ZM34 44H45V51H34Z"/>
    ${rio}
    <g class="pa-rueda" stroke="#602e26" stroke-width="4" fill="none">
      <circle cx="77" cy="53" r="21" stroke-width="10"/>
      <circle cx="77" cy="53" r="21" stroke-width="5" stroke="#d78247" stroke-dasharray="9 2"/>
      <path d="M77 32V74M56 53H98M62 38 92 68M62 68 92 38"/>
      <circle cx="77" cy="53" r="5" fill="#ffce74"/>
    </g>
    <path fill="#c9fcdf" d="M42 72 51 68 54 72 58 69 61 74H36ZM81 76 88 72 92 74 95 70 99 75Z"/>`,
  tren:`${cedros(9,68,1.27)}${cedros(82,60,1.06)}${rio}
    <path fill="#9a6450" d="M6 44H114V71H101V60A8 8 0 0 0 85 60V71H76V65A16 16 0 0 0 44 65V71H34V60A8 8 0 0 0 18 60V71H6Z"/>
    <path fill="#ffcd8a" d="M8 44H112V49H8ZM39 68A21 21 0 0 1 81 68H76A16 16 0 0 0 44 68Z"/>
    <path stroke="#342c41" stroke-width="4" d="M4 42H116"/>
    <g class="pa-tren">
      <path class="pa-vapor" fill="#fff5d5" d="M76 18Q77 10 70 12Q66 3 57 8Q51 2 45 10Q44 13 53 12Q59 17 68 15Z"/>
      <path fill="#9e3932" d="M21 39V21H44V39ZM49 38V16H66V24H85L88 38Z"/>
      <path fill="#152e40" d="M18 23V18H45V23M46 18V13H69V18M72 26V18H82V26M63 26H86V35H63Z"/>
      <path fill="#ffc85b" d="M23 25H30V32H23ZM33 25H41V32H33ZM52 20H60V28H52ZM75 35H86L91 39H75Z"/>
      <path fill="none" stroke="#3a2d36" stroke-width="7" stroke-dasharray=".1 12" stroke-linecap="round" d="M28 39H83"/>
    </g>`,
  cristal:`${isla}${cedros(80,64,1.35)}
    <path fill="#2c7381" stroke="#193d49" stroke-width="4" d="M19 64 21 40 59 10 100 40 102 65Z"/>
    <path fill="#a0dfc2" d="M24 40 58 14 94 40ZM26 45H42V62H26ZM81 45H97V62H81Z"/>
    <path fill="#f4f2bc" d="M32 39 49 26 45 39ZM59 17 74 39H58Z"/>
    <path fill="none" stroke="#215754" stroke-width="3" d="M21 41H101M42 64V41L58 13M80 64V41L59 13V40"/>
    <path fill="#18544b" d="M51 66V54Q61 37 70 54V66Z"/>
    <path fill="#ffda72" d="M54 65V54Q60 43 67 54V65Z"/>
    <path fill="#438446" d="M11 68Q2 45 19 58Q19 39 29 55Q49 50 44 67ZM75 66Q74 43 84 53Q97 31 105 54Q121 56 108 67Z"/>
    <path class="pa-flores" fill="none" stroke="#fa8d73" stroke-linecap="round" stroke-width="9" stroke-dasharray=".1 14" d="M13 63 26 54 37 60M83 56 97 49 110 60"/>
    <path fill="#f6dd72" d="M55 11 56 6 52 2 58 3 61 0 64 5 70 5 65 9 67 14 60 11Z"/>`,
  nido:`${isla}${cedros(9,65,1.37)}
    <path stroke="#814333" stroke-width="6" d="M42 68 50 33M72 33 79 69M48 40 74 61M45 61 74 38"/>
    <path fill="#fff3c4" d="M37 35V23L61 10 85 23V35Z"/>
    <path fill="#124653" d="M31 33H91V39H31ZM42 24H50V31H42ZM55 24H67V31H55ZM72 24H80V31H72Z"/>
    <path fill="#1b7574" d="M27 24 61 5 97 24Z"/>
    <path fill="#5cada1" d="M27 24 61 5 51 24Z"/>
    <path fill="#ffc565" d="M60 5V0H77L71 3 77 6ZM31 33H91V35H31Z"/>
    ${cedros(75,64,1.08)}
    <g class="pa-ave">
      <path fill="#21394c" d="M81 13Q91 2 101 14Q110 3 119 9Q109 10 103 21L108 25 100 23 96 28 98 20Q93 12 81 13Z"/>
      <path fill="#ffc25a" d="M93 14 101 16 105 14 101 22Z"/>
    </g>`,
  cabina:`${isla}${cedros(11,65,1.5)}
    <path fill="#34475a" d="M83 62 96 10 104 9 107 65H99L97 28 90 65ZM82 12V6L116 2V9Z"/>
    <path stroke="#36455a" stroke-width="3" d="M2 30 110 6"/>
    <path stroke="#ffcf71" stroke-width="1.5" d="M3 31 111 7"/>
    <g class="pa-funicular">
      <path stroke="#263c4e" stroke-width="4" fill="none" d="M42 20 64 15M53 17V30"/>
      <path fill="#cf483c" stroke="#652e32" stroke-width="2" d="M37 29H70L76 37V53L70 59H36L30 52V36Z"/>
      <path fill="#ff8d4a" d="M35 32H69L71 35H33ZM33 48H73V52H33Z"/>
      <path fill="#132e42" d="M34 36H44V46H34ZM46 36H58V46H46ZM60 36H71V46H60Z"/>
      <path fill="#ffdf9b" d="M36 37H43V41H36ZM48 37H57V41H48ZM62 37H69V41H62Z"/>
    </g>${cedros(79,69,.71)}`,
};

export function dibujoParada(p,conLuces=true) {
  const {id}=lugarDeParada(p);
  return `<g class="ru-lugar pa-${id}">${vistas[id]}${conLuces?luceros:''}</g>`;
}

export function postalParada(p,conLuces=true) {
  return `<svg viewBox="0 0 120 84" aria-hidden="true" focusable="false">${dibujoParada(p,conLuces)}</svg>`;
}

// (455) El mismo lugar, en 3D. Las seis fotos salen de una sola franja (valle3d/fuente/lugares.js): tres seguidas encajan una con otra.
export const fotoParada=(p,clase='')=>{const {id}=lugarDeParada(p); return foto(`lugar-${id}`,[480,453],`ru-lugar pa-${id}${clase && ` ${clase}`}`);};
/** Un tramo de la franja con lo que se mueve en él: el fondo sin el actor, el actor y lo que pasa por delante. Las capas se piden solo al verse. */
export const tramoVivo=p=>{const {id}=lugarDeParada(p); return `<span class="foto foto-lugar-${id} ru-lugar pa-${id}">${id==='cristal'?'':`<i class="vivo vivo-${id}"><i></i><i></i>${id==='cabina'||id==='molino'?'':'<i></i>'}</i>`}</span>`;};

// El botón ocupa su propia repisa. No mueve al escalador, la familia,
// la cumbre ni sus áreas táctiles. Se coloca al componer el relieve, nunca
// durante los fotogramas de la subida, del tiempo o de la cotización.
const fuera=(x,y,w,h,[l,t,r,b],gap=4)=>x+w+gap<=l || x>=r+gap || y+h+gap<=t || y>=b+gap;
function repisa({W,H,p,base,cajas,senda},w,h) {
  let mejor=null;
  for(const lado of [-1,1]) {
    for(let alto=0;alto<=126;alto+=6) for(const dy of alto?[-alto,alto]:[0]) {
      const y=Math.round(p.y-h+dy);
      if(y<5 || y+h>Math.min(H-6,base+8)) continue;
      for(let dx=12;dx<=160;dx+=9) {
        const x=Math.round(p.x+(lado>0?dx:-w-dx));
        if (x<6||x+w>W-6) break;
        const costo=dx+Math.abs(dy)*1.09+(dy>24?9:0);
        if(mejor&&mejor.costo<=costo) break;
        if(cajas.some(q=>!fuera(x,y,w,h,q))) continue;
        if(senda.some(q=>!fuera(x,y,w,h,q,7))) continue;
        mejor={x,y,w,h,lado,costo};
        break;
      }
    }
  }
  return mejor;
}

// Medir con la placa y la plaza. Montar solo cuando ya se conoce
// el espacio exacto de la familia y de sus adornos en la cumbre.
export function ponerPoste(b,parada,{host,W,H,p,yo,k,by,placa,camino,L,l,tren,papel}) {
  const escena=host.parentElement;
  const {left,top}=host.getBoundingClientRect();
  const cajas=[[yo.x-24*k,yo.y-43*k,yo.x+24*k,yo.y+8*k]];
  // El último punto del cordel también debe respetar el nombre.
  if (placa) cajas.push([placa.x-6,placa.y-4,placa.x+placa.w+6,placa.y+placa.h+4]);
  const reserva='.cima,.saldo,.m-bandera,#m-agua,#m-retrato,#m-fauna,#m-pueblo,#m-etiquetas text,#m-etiquetas rect,#m-eco .eco-anillo,#m-campos .campo-ico,#m-campos .banderin';
  for (const el of escena.querySelectorAll(reserva)) {
    const r=el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    cajas.push([r.left-left,r.top-top,r.right-left,r.bottom-top]);
    // Un titular bajo el saldo, incluso si el saludo llega más tarde.
    if (W<1100 && el.classList.contains('saldo'))
      cajas.push([r.left-left,r.bottom-top,r.left-left+154,r.bottom-top+(H<625?30:40)]);
  }
  // El tren debe verse también al pasar por detrás de la cota.
  if (tren) cajas.push([tren.x,tren.y,tren.x+tren.w,tren.y+tren.h]);
  if (papel) cajas.push(papel);
  const senda=[];
  for (let i=Math.max(0,l-220);i<=Math.min(L,l+220);i+=10) {
    const {x,y}=camino.getPointAtLength(i);
    senda.push([x,y,x,y]);
  }
  return osos=>dibujarPoste(b,parada,escena,{W,H,p,base:by,cajas:[...cajas,...osos],senda});
}

function dibujarPoste(b,parada,escena,geo) {
  const {p,cajas}=geo;
  const cifra=textoMeta(parada.m,false);
  const {id,nombre}=lugarDeParada(parada);
  // Una cota con ocho decimales de BTC ocuparía casi todo el cielo
  // en móvil. El nombre del lugar cabe sin redondear una llegada.
  const corto=nombre.split(' ')[0];
  // Las paradas fraccionarias conservan todos sus dígitos. Si no
  // cabe la unidad, primero se prueba la cifra sola y después el lugar.
  const unidad=parada.m<1e8 ? (parada.m===1?' sat':' sats') : '';
  const buscar=texto=>{
    const w=Math.max(68,Math.ceil(texto.length*8.7)+26);
    const grande=repisa(geo,w,62);
    if (grande && grande.costo<=45) return grande;
    const chica=repisa(geo,w,48);
    return !grande || (chica && chica.costo+9<grande.costo) ? chica : grande;
  };
  let rotulo=cifra.length>11?corto:cifra+unidad;
  let sitio=buscar(rotulo);
  if (!sitio && rotulo===cifra+unidad && unidad) {
    rotulo=cifra;
    sitio=buscar(rotulo);
  }
  if (!sitio && corto.length<rotulo.length) {
    rotulo=corto;
    sitio=buscar(rotulo);
  }
  if(!sitio) {
    b.hidden=true;
    b.replaceChildren();
    b.value='';
    b.removeAttribute('aria-label');
    b.removeAttribute('title');
    delete b.dataset.lugar;
    return;
  }
  const {x,y,w,h,lado}=sitio;
  b.value=String(parada.m);
  b.title=`${nombre} · ${entero(parada.m)} sats`;
  b.setAttribute('aria-label',`${rotulo}. Próxima parada, ${nombre}. ${entero(parada.m)} sats. Abrir mapa.`);
  b.dataset.lugar=id;
  b.toggleAttribute('data-corto',h<60);
  b.toggleAttribute('data-derecha',lado<0);
  b.style.left=x+'px'; b.style.top=y+'px'; b.style.width=w+'px';
  const palo=b.querySelector('b');
  if (!palo || palo.textContent!==rotulo || b.querySelector('.pa-'+id)===null) {
    b.innerHTML=`<i aria-hidden="true"></i>${postalParada(parada)}<b></b>`;
    const etiqueta=b.querySelector('b');
    if (unidad && rotulo===cifra+unidad) {
      const sufijo=document.createElement('small');
      sufijo.textContent=unidad;
      etiqueta.append(cifra,sufijo);
    } else etiqueta.textContent=rotulo;
  }
  // Un cordel corto hasta la cota. Si la cota cae justo detrás de
  // una figura, se llega hasta el borde y se deja su silueta intacta.
  const sx=w/2,sy=h-15;
  const angulo=Math.atan2(p.y-y-sy,p.x-x-sx);
  const distancia=Math.hypot(p.x-x-sx,p.y-y-sy);
  let largo=0;
  for (;largo<distancia;largo+=2) {
    const a=x+sx+largo*Math.cos(angulo),c=y+sy+largo*Math.sin(angulo);
    if (cajas.some(q=>!fuera(a,c,1,1,q,2))) break;
  }
  const linea=b.querySelector('i');
  // No dejar una bolita suelta entre «Tú» y la punta del letrero.
  const borde=Math.min(sx/Math.abs(Math.cos(angulo)),(angulo>0?15:9)/Math.abs(Math.sin(angulo)));
  linea.hidden=largo<borde+14 || distancia>155;
  linea.style.width=largo+'px';
  linea.style.transform=`rotate(${angulo}rad)`;
  b.hidden=false;
  // La señal puede quedar por encima o por debajo de una bandera.
  // Insertarla a su altura real mantiene Tab en el sentido de lectura
  // y la tarjeta que abre una bandera queda después de las señales.
  const caja=escena.querySelector('#m-banderas');
  if (caja) {
    const despues=[...caja.querySelectorAll('.m-bandera')].find(e=>parseFloat(e.style.top)>y)
      ?? caja.querySelector('#m-tarjeta');
    if (b.parentNode!==caja || b.nextElementSibling!==despues) {
      const foco=b===document.activeElement;
      caja.insertBefore(b,despues);
      if (foco) b.focus({preventScroll:true});
    }
  }
  return rotulo!==corto;
}
