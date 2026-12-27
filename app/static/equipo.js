// 254 · Vuelve a llevar un recuerdo hasta la siguiente llegada.
// La elección vive en la pestaña. Ni preferencias del libro ni red.
import { $, rutaCercana } from './estado.js';
import { patronDeTraje } from './arte-osos.js';
import { lugarDeParada, trajeDeRuta } from './arte-paradas.js';
import { lugares } from './rumbo.js';
import { claveRecuerdos, visitado as yaVisitado } from './orilla.js';
import { abrirLente } from './movimiento.js';
import { companero, fijarCompanero, irALaOrilla, tresD } from './tresd.js';
import { alIrse } from './ventanas.js';

const prendas={
  senda:'Sombrero de camino', faro:'Impermeable de farero', molino:'Delantal del molino',
  tren:'Gorra de maquinista', cristal:'Sombrero en flor', nido:'Boina de vigía', cabina:'Parka de nieve',
};
const catalogo=[['senda','El sendero'],...lugares];
const lugar=id=>catalogo.find(([t])=>t===id)[1];
const disponible=(ruta,id)=>id==='senda' || yaVisitado(ruta,id);
const ventana=$('d-equipo'), perchas=$('eq-perchas'), retrato=$('eq-retrato');
let eleccion=null, prueba='';
/** (691) Con el valle en 3D, o con su foto, no hay siete trajes: «Tú» va vestido de su mapa y las perchas son los recuerdos de su mochila. */
let recuerdos=null, llevaba='';
const dibujado=()=>!document.documentElement.matches('[data-tresd],[data-espera3d],[data-fija]');

export function trajeActual(ruta) {
  if (eleccion) {
    const {ultima}=ruta;
    if (eleccion.orden===ultima?.orden && eleccion.llegada===ultima?.m && eleccion.fecha===ultima?.fecha
        && disponible(ruta,eleccion.traje)) return eleccion.traje;
    eleccion=null;
  }
  return trajeDeRuta(ruta);
}

// Los retratos salen del valle en 3D (valle3d/retratos.mjs). Las miniaturas van en una sola tira.
const miniatura=traje=>`<i class="guia-mini" data-traje="${traje}" aria-hidden="true"></i>`;

export function vestirViajero(lectura) {
  const viajero=$('t-viajero'), traje=trajeActual(lectura), lleva=claveRecuerdos(lectura);
  if (viajero.dataset.traje!==traje) {
    viajero.dataset.traje=traje;
    viajero.innerHTML=miniatura(traje);
    $('t-tramo').dataset.traje=traje; // (502) el guía junto a «Próxima parada» lleva lo mismo (el CSS lo viste)
  }
  // (691) Al osito del valle en 3D se le cuelga lo que dejó la última parada.
  if (lleva!==llevaba) { llevaba=lleva; window.dispatchEvent(new Event('libro:traje')); }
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
  deDonde.focus({preventScroll:true});
}

function probar(traje) {
  if (recuerdos) { prueba='mochila'; return recuerdos.cuelga(perchas,retrato); }
  const ruta=rutaCercana(), actual=trajeActual(ruta);
  const puesto=traje===actual, visitado=disponible(ruta,traje);
  const proximo=ruta.paradas.some(p=>lugarDeParada(p).id===traje);
  if (prueba!==traje) {
    prueba=traje;
    retratar(traje);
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
  $('eq-pista').textContent=puesto?'Listo':proximo?'Ver ese lugar':'Volver al guía';
  $('eq-auto').hidden=!eleccion;
}

// (511) Quién sube contigo: perro, gato o búho. Se elige por aparato y se ve al momento, en el valle en 3D.
const NOTAS={
  '':'Solo la mochila y la vara.',
  perro:'Va detrás y se sienta cuando el guía descansa.',
  gato:'Viaja en la mochila, sin caminar un paso.',
  buho:'Llega al anochecer y se posa en la vara.',
};
const suben=$('eq-companero');
function conCompanero() {
  const quien=companero();
  suben.hidden=!tresD();
  suben.querySelector(`input[value="${quien}"]`).checked=true;
  $('eq-compa-nota').textContent=NOTAS[quien];
  retrato.dataset.sube=suben.hidden?'':quien;
}
suben.addEventListener('change',e=>{ fijarCompanero(e.target.value); conCompanero(); });

/** Quién lo abrió: ahí vuelve el foco. */
let deDonde=null;
/** (522) Se abre tocando a «Tú» en la orilla. */
/** @param {HTMLElement} origen @param {typeof import('./mochila.js')} mochila lo de cuando no es el dibujo (691); lo trae la orilla */
export function abrirEquipo(origen, mochila) {
  if (ventana.open) return;
  // Si se vuelve a abrir enseguida, el turno anterior queda recogido antes.
  recogerEquipo();
  deDonde=origen;
  conCompanero();
  perchas.replaceChildren();
  recuerdos=dibujado()?null:mochila;
  retrato.toggleAttribute('data-mapa',!!recuerdos);
  if (recuerdos) retratar('mapa');
  else {
    perchas.setAttribute('aria-label','Probar trajes');
    $('eq-auto').textContent='Automático';
    for (const [traje] of catalogo) {
      const b=document.createElement('button');
      b.type='button'; b.value=traje; b.innerHTML=miniatura(traje);
      perchas.append(b);
    }
  }
  probar(trajeActual(rutaCercana()));
  ventana.showModal();
  $('eq-taller').scrollTop=0;
}
perchas.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b) return;
  recuerdos?.elige(b.value);
  probar(b.value);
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
  recuerdos?.elige(b.value);
  probar(b.value);
});
$('eq-pista').addEventListener('click',()=>{
  if (recuerdos) {
    const m=recuerdos.cuelga(perchas,retrato);
    ventana.close();
    if (m) irALaOrilla(null,{ m });
    return;
  }
  const ruta=rutaCercana();
  if (prueba===trajeActual(ruta)) { ventana.close(); return; }
  const parada=ruta.paradas.find(p=>lugarDeParada(p).id===prueba);
  if (parada) { ventana.close(); irALaOrilla(null,{ m:parada.m }); return; } // la orilla sigue abierta debajo: solo cambia de lugar
  const actual=trajeActual(ruta);
  probar(actual);
  perchas.querySelector('[aria-pressed="true"]').focus();
});
$('eq-usar').addEventListener('click',()=>aplicar(prueba));
$('eq-prendas').addEventListener('click',e=>abrirLente(e.currentTarget,{zona:'monte',iniciar:'armario'}));
$('eq-familia').addEventListener('click',e=>abrirLente(e.currentTarget,{zona:'monte',iniciar:'familia'}));
$('eq-auto').addEventListener('click',()=>{
  if (!recuerdos) { aplicar(null); return; }
  const b=perchas.querySelector('[aria-pressed="true"]');
  recuerdos.elige(b.value);
  probar('');
  b.focus({preventScroll:true}); // este botón se acaba de ir
});
$('eq-cerrar').addEventListener('click',()=>ventana.close());
function recogerEquipo(){
  if (!prueba) return;
  perchas.replaceChildren();
  retrato.replaceChildren();
  recuerdos?.descuelga(retrato);
  dejarCima();
  prueba='';
}
ventana.addEventListener('close',()=>{
  if (!ventana.open) alIrse(ventana,recogerEquipo);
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
// Cada toque vuelve a empezar el saludo de ese oso, o el de los tres.
function respuesta(i) {
  if (!postal) return;
  $('eq-respuesta').textContent=i===-1?postal.juntos:postal.avisos[i];
  const cornisa=vista.firstElementChild;
  delete cornisa.dataset.saluda;
  void cornisa.offsetWidth;
  cornisa.dataset.saluda=i===-1?'todos':String(i);
}
$('eq-mirador').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (b) respuesta(Number(b.value));
});
$('eq-saludar').addEventListener('click',()=>respuesta(-1));

// El guía, sobre el primer mirador del camino. Cada traje es una tira (quieto, parpadea, saluda) que se pide al probarlo: el
// anterior se queda hasta que la nueva está lista, para que nunca haya un hueco.
function retratar(traje) {
  const nuevo=document.createElement('i'), tira=document.createElement('b');
  nuevo.className='eq-guia';
  nuevo.dataset.traje=traje;
  nuevo.append(tira);
  let lugar=retrato.querySelector('.eq-lugar');
  if (!lugar) { retrato.innerHTML='<div class="eq-lugar"><i class="eq-sube"></i></div>'; lugar=retrato.firstElementChild; }
  lugar.append(nuevo);
  const entra=()=>{
    if (!nuevo.isConnected || nuevo.hasAttribute('data-listo')) return;
    for(const v of lugar.querySelectorAll('.eq-guia')) { if (v===nuevo) break; v.remove(); }
    nuevo.setAttribute('data-listo','');
  };
  const url=/^url\("(.+)"\)$/.exec(getComputedStyle(tira).backgroundImage)?.[1];
  const imagen=new Image();
  imagen.src=url??'';
  imagen.decode().then(entra,entra);
}
