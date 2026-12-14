// 254 · Vuelve a llevar un recuerdo hasta la siguiente llegada.
// La elección vive en la pestaña. Ni preferencias del libro ni red.
import { $, rutaCercana } from './estado.js';
import { osoTu, patronDeTraje } from './arte-osos.js';
import { dibujoParada, lugarDeParada, trajeDeRuta } from './arte-paradas.js';
import { lugares } from './rumbo.js';
import { abrirRuta } from './ruta.js';
import { abrirLente } from './movimiento.js';

const prendas={
  senda:'Sombrero de camino', faro:'Impermeable de farero', molino:'Delantal del molino',
  tren:'Gorra de maquinista', cristal:'Sombrero en flor', nido:'Boina de vigía', cabina:'Parka de nieve',
};
const catalogo=[['senda','El sendero'],...lugares];
const lugar=id=>catalogo.find(([t])=>t===id)[1];
const disponible=(ruta,id)=>id==='senda' || ruta.visitas.some(p=>lugarDeParada(p).id===id);
const ventana=$('d-equipo'), perchas=$('eq-perchas'), retrato=$('eq-retrato');
let eleccion=null, prueba='';

export function trajeActual(ruta) {
  if (eleccion) {
    const {ultima}=ruta;
    if (eleccion.orden===ultima?.orden && eleccion.llegada===ultima?.m && eleccion.fecha===ultima?.fecha
        && disponible(ruta,eleccion.traje)) return eleccion.traje;
    eleccion=null;
  }
  return trajeDeRuta(ruta);
}

function miniatura(traje,tam) {
  return `<svg class="oso-ilu oso-pose-mochila" width="${tam}" height="${tam}" viewBox="-113 -185 215 215" aria-hidden="true">${osoTu({k:10,traje})}</svg>`;
}

export function vestirViajero(lectura) {
  const viajero=$('t-viajero'), traje=trajeActual(lectura);
  if (viajero.dataset.traje!==traje) {
    viajero.dataset.traje=traje;
    viajero.innerHTML=miniatura(traje,46);
  }
  if (ventana.open) probar(prueba);
}

// No reconstruir el paisaje al cambiarse. Solo varían tres trazos del
// osito de primer plano. El gorrito de cumpleaños conserva prioridad.
function cambiar(traje) {
  const guia=document.querySelector('#m-yo .tu .oso-tu[data-traje]');
  if (!guia || guia.dataset.traje===traje) return;
  const k=Number(guia.parentElement.querySelector('.tu-carpa')?.dataset.escala);
  if (!k) return;
  const patron=patronDeTraje(k,traje,!!guia.querySelector('.oso-gorro'),!!guia.querySelector('.oso-tecomate'));
  for (const [tono,d] of Object.entries(patron)) guia.querySelector('.oso-'+tono).setAttribute('d',d);
  guia.dataset.traje=traje;
}

function aplicar(traje) {
  const ruta=rutaCercana(), {ultima}=ruta;
  if (traje && !disponible(ruta,traje)) { probar(traje); return; }
  eleccion=traje && traje!==trajeDeRuta(ruta)
    ? {traje,orden:ultima?.orden,llegada:ultima?.m,fecha:ultima?.fecha} : null;
  ventana.close();
  cambiar(trajeActual(ruta));
  vestirViajero(ruta);
  $('t-equipo').focus({preventScroll:true});
}

function probar(traje) {
  const ruta=rutaCercana(), actual=trajeActual(ruta);
  const puesto=traje===actual, visitado=disponible(ruta,traje);
  const proximo=ruta.paradas.some(p=>lugarDeParada(p).id===traje);
  if (prueba!==traje) {
    prueba=traje;
    retrato.innerHTML=muelle(traje);
  }
  for(const b of perchas.children) {
    const id=b.value, logrado=disponible(ruta,id);
    b.setAttribute('aria-pressed',String(id===prueba));
    b.toggleAttribute('data-visitado',logrado);
    b.toggleAttribute('data-puesto',id===actual);
    const estado=id===actual?'en uso':logrado?'disponible':'por visitar';
    b.setAttribute('aria-label',prendas[id]+', '+estado);
    b.title=prendas[id]+' · '+estado;
  }
  $('eq-lugar').textContent=lugar(traje);
  $('eq-nombre').textContent=prendas[traje];
  $('eq-uso').textContent=puesto
    ? eleccion?'En uso hasta la próxima parada.':'En uso · Cambia con cada llegada.'
    : visitado?'En esta pestaña hasta la próxima parada.'
      : proximo?'En tu ruta. Se consigue al llegar.':'Se consigue al visitar este lugar.';
  $('eq-usar').hidden=puesto || !visitado;
  $('eq-pista').hidden=!puesto && visitado;
  $('eq-pista').textContent=puesto?'Listo':proximo?'Ver parada en Metas':'Volver al guía';
  $('eq-auto').hidden=!eleccion;
}

$('t-equipo').addEventListener('click',()=>{
  if (ventana.open) return;
  perchas.replaceChildren();
  for (const [traje] of catalogo) {
    const b=document.createElement('button');
    b.type='button'; b.value=traje; b.innerHTML=miniatura(traje,44);
    perchas.append(b);
  }
  probar(trajeActual(rutaCercana()));
  ventana.showModal();
  $('eq-taller').scrollTop=0;
});
perchas.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (b) probar(b.value);
});
perchas.addEventListener('keydown',e=>{
  const total=perchas.children.length;
  const i=[...perchas.children].indexOf(e.target);
  if (i<0 || e.altKey || e.metaKey || e.ctrlKey) return;
  const siguiente={ArrowLeft:(i+total-1)%total,ArrowRight:(i+1)%total,Home:0,End:total-1}[e.key];
  if (!Number.isInteger(siguiente)) return;
  e.preventDefault();
  const b=perchas.children[siguiente];
  b.focus();
  probar(b.value);
});
$('eq-pista').addEventListener('click',()=>{
  const ruta=rutaCercana();
  if (prueba===trajeActual(ruta)) { ventana.close(); return; }
  const parada=ruta.paradas.find(p=>lugarDeParada(p).id===prueba);
  if (parada) { abrirRuta(parada.m,$('eq-pista')); return; }
  const actual=trajeActual(ruta);
  probar(actual);
  perchas.querySelector('[aria-pressed="true"]').focus();
});
$('eq-usar').addEventListener('click',()=>aplicar(prueba));
$('eq-prendas').addEventListener('click',e=>abrirLente(e.currentTarget,{zona:'monte',iniciar:'armario'}));
$('eq-familia').addEventListener('click',e=>abrirLente(e.currentTarget,{zona:'monte',iniciar:'familia'}));
$('eq-auto').addEventListener('click',()=>aplicar(null));
$('eq-cerrar').addEventListener('click',()=>ventana.close());
function recogerEquipo(){
  if (!prueba) return;
  perchas.replaceChildren();
  retrato.replaceChildren();
  dejarCima();
  prueba='';
}
// El evento close puede llegar un cuadro después de devolver el foco.
// Si se vuelve a abrir enseguida, el turno anterior ya quedó recogido.
ventana.addEventListener('beforetoggle',e=>{
  if (e.newState==='closed') recogerEquipo();
});
ventana.addEventListener('close',()=>{
  if (!ventana.open) recogerEquipo();
});

// 256 · La visita empieza desde el vestuario. El dibujo no pesa en
// la portada ni sigue vivo cuando se vuelve a las perchas.
const cima=$('eq-cima'), puesto=$('eq-cumbre'), vista=$('eq-vista');
let peticion=0, postal=null, observar=null;
function mostrarCima(mostrar) {
  $('eq-taller').hidden=mostrar;
  puesto.hidden=!mostrar;
  ventana.toggleAttribute('data-cima',mostrar);
  cima.querySelector('span').textContent=mostrar?'Equipo':'Cima';
  $('eq-t').firstChild.textContent=mostrar?'Vigías':'Equipo';
  $('eq-t').querySelector('span').textContent=mostrar?' de la cima':' del guía';
  $('eq-cerrar').setAttribute('aria-label',mostrar?'Cerrar vigías':'Cerrar equipo');
  $('eq-aviso').textContent='';
  cima.removeAttribute('aria-busy');
}
function dejarCima() {
  peticion++;
  observar?.disconnect();
  observar=null;
  postal=null;
  mostrarCima(false);
  vista.replaceChildren();
}
cima.addEventListener('click',async()=>{
  if (postal) { dejarCima(); return; }
  if (cima.hasAttribute('aria-busy')) return;
  const turno=++peticion;
  cima.setAttribute('aria-busy','true');
  $('eq-aviso').textContent='Subiendo a la cima…';
  const url=new URL('./arte-vigias.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  let modulo;
  try { modulo=await import(url.href); }
  catch {
    if (turno===peticion) {
      cima.removeAttribute('aria-busy');
      $('eq-aviso').textContent='No se pudo cargar la cima. Toca Cima para volver a intentarlo.';
    }
    return;
  }
  if (turno!==peticion || !ventana.open) return;
  const raiz=document.documentElement;
  const escena=()=>{
    postal=modulo.postalCumbre(raiz.dataset);
    vista.innerHTML=postal.lamina;
    $('eq-turno').textContent=postal.titulo;
    $('eq-respuesta').textContent=postal.frase;
    $('eq-saludar').textContent=postal.accion;
  };
  escena();
  mostrarCima(true);
  puesto.scrollTop=0;
  // La luz, las fiestas y los turnos ya cambian con el reloj del
  // valle. Solo actualizamos la lámina si cambia el momento.
  observar=new MutationObserver(cambios=>{
    if (cambios.some(c=>c.oldValue!==raiz.getAttribute(c.attributeName))) escena();
  });
  observar.observe(raiz,{attributes:true,attributeOldValue:true,
    attributeFilter:['data-cielo','data-cumbre','data-turno','data-tu','data-navidad','data-fiesta']});
});
function respuesta(i) {
  if (!postal) return;
  $('eq-respuesta').textContent=i===-1?postal.juntos:postal.avisos[i];
  const svg=vista.firstElementChild;
  svg.classList.toggle('vg-juntos',i===-1);
  svg.querySelectorAll('.vg-turno').forEach((g,j)=>g.classList.toggle('vg-actua',i===-1||i===j));
  for(const a of svg.getAnimations({subtree:true})) a.currentTime=0;
}
$('eq-mirador').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (b) respuesta(Number(b.value));
});
$('eq-saludar').addEventListener('click',()=>respuesta(-1));

// El mismo muelle en cada estación. La luz y las fiestas se toman del
// calendario de la portada. Nada de relojes ni de consultas al servidor.
function muelle(t) {
  const orden=lugares.findIndex(([id])=>t===id);
  const fondo=orden<0
    ? `<path fill="#cc5439" d="M8 73 36 15 87 23 115 73Z"/>
       <path fill="#ffa74a" d="M2 73 36 13 73 73Z"/><path fill="#41303e" d="M13 73 36 24 55 73Z"/>
       <path fill="#ffe5a4" d="M2 72 36 12 74 72H69L36 19 7 72ZM87 25l18 45H101L84 25Z"/>
       <path fill="#693943" d="M34 16V0H37V19Z"/><path fill="#e54b32" d="M37 0 66 4 37 12Z"/>
       <path fill="#ffd35c" d="M20 71 36 45 33 67 41 71Z"/>`
    : dibujoParada({orden});
  const bosque=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#163946" d="M3 82 21 48H14L28 26H22L34 3 48 27H42L58 50H51L69 82Z"/>
    <path fill="#368374" d="M5 78 23 47H17L29 26H24L34 2 35 32 25 56 36 52 22 77Z"/>
    <path fill="var(--eq-hielo)" d="M22 27 34 2 48 27 35 15 33 22 31 17ZM14 50 28 26 23 45 31 42 22 49ZM46 47 53 53 61 65Z"/>
  </g>`;
  return `<svg class="oso-ilu" viewBox="0 0 480 202">
    <defs>
      <linearGradient id="eq-cielo" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="var(--eq-alto)"/><stop offset="1" stop-color="var(--eq-bajo)"/>
      </linearGradient>
      <radialGradient id="eq-brillo">
        <stop stop-color="#fff4ad" stop-opacity=".92"/><stop offset="1" stop-color="#ffeba0" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path fill="url(#eq-cielo)" d="M0 0H480V142H0Z"/>
    <circle fill="url(#eq-brillo)" cx="300" cy="49" r="94"/>
    <circle fill="#fff8ca" cx="300" cy="49" r="29"/>
    <path fill="#fff4b6" class="eq-luceros" d="M57 20l2 7 6 2-6 2-2 6-2-6-6-2 6-2ZM245 16l2 6 5 2-5 2-2 6-2-6-6-2 6-2ZM404 40l2 7 6 1-6 2-2 7-2-7-6-2 6-1ZM219 46l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM353 14l1 4 5 1-5 2-1 4-2-4-4-2 4-1Z"/>
    <path fill="#fff9e3" opacity=".54" d="M0 59H68Q65 47 50 48 48 40 37 43 17 21 0 35ZM214 53Q223 46 237 47 252 33 263 47 281 45 291 53ZM328 28Q337 22 349 24 367 9 381 20 404 17 414 28Z"/>
    <path fill="#618798" d="M0 130V90L73 38 160 112 215 75 231 84 263 54 309 105 342 81 371 91 426 31 480 74V141Z"/>
    <path fill="#394c69" d="M215 75 234 107 252 104 263 54 310 106 304 132 195 133 175 112ZM417 62 426 31 480 74V140H405Z"/>
    <path fill="#fef5d9" d="M36 66 73 38 107 67 75 50 71 61 66 51ZM240 76 263 54 289 83 265 68 261 80 254 70ZM399 61 426 31 460 58 430 44 433 58 422 49Z"/>
    <path fill="#265464" d="M0 81 145 114 189 100 268 113 353 102 403 109 480 75V145H0Z"/>
    <path fill="var(--eq-agua)" d="M0 125H480V199H0Z"/>
    <path fill="#ffedac" opacity=".75" d="M265 126h73l-25 6h-40l18 4h39l-39 4h-23l37 5h-51l32 4h25l-8 6h-44l18-4-42-8 28-5-21-6Z"/>
    <path fill="#b7f1df" opacity=".7" d="M0 140h90l-37 3H0Zm193-6h57l-38 3Zm10 19h42l18 3h-68Zm182-25h95v4h-52Zm-14 20h36l-17 3Zm-34 9h92l-38 4h-69Z"/>
    ${bosque(-34,28,1.57)}${bosque(30,82,.9)}${bosque(420,49,1.31)}${bosque(378,81,.8)}
    <path fill="#193d46" d="M256 141Q307 122 348 128T480 123V153Z"/>
    <g transform="translate(258 34) scale(1.45)">${fondo}</g>
    <path fill="#593137" d="M0 163H480V202H0ZM11 133H60V174H11ZM453 133H480V181H453Z"/>
    <path fill="#da7a40" d="M0 156H480V177H0ZM0 180H480V202H0Z"/>
    <path fill="#f9bd71" d="M0 157H480V161H0ZM0 180H480V184H0ZM0 194l65-3-29 4ZM242 166l167-1-105 5Z"/>
    <path fill="#914330" d="M78 156 51 202H46L74 156ZM359 157 393 202H388L355 157ZM316 192h46l-19 4ZM201 190l54 2-14 3Z"/>
    <ellipse cx="146" cy="180" rx="100" ry="13" fill="#59323d" opacity=".5"/>
    <g class="eq-figura" transform="translate(156 174) scale(.8)">${osoTu({k:10,traje:t})}</g>
    <g class="v-navidad">
      <path fill="none" stroke="#255142" stroke-width="5" d="M0 12Q48 36 93 0M212 0Q243 23 283 4Q342 31 399 4Q447 35 480 14"/>
      <path fill="none" stroke="#ffde66" stroke-linecap="round" stroke-width="7" stroke-dasharray=".1 19" d="M0 17Q48 41 93 5M212 5Q243 28 283 9Q342 36 399 9Q447 40 480 19"/>
      <path fill="none" stroke="#ff644c" stroke-linecap="round" stroke-width="7" stroke-dasharray=".1 38.1" stroke-dashoffset="-19" d="M0 17Q48 41 93 5M212 5Q243 28 283 9Q342 36 399 9Q447 40 480 19"/>
    </g>
  </svg>`;
}
