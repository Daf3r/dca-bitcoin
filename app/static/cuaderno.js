// Los animales del valle, para mirarlos: su foto, qué hacen y a qué hora andan. Aquí no hay nada que llenar (853). Lo que alguien anotó cuando se podía
// (`libro.fauna.vistas`) sigue guardado en su aparato: el cuaderno ni lo enseña ni lo toca, y el Anuario lo lee.
import { delMapa, horarioFauna } from './arte-fauna.js';
import { $, reducido } from './estado.js';
import { foto } from './foto.js';
import { MAPA } from './mapa.js';
import { alIrse } from './ventanas.js';

const ventana = $('d-fauna'), lista = $('fa-lista'), visita = $('m-fauna'), ver = $('fa-ver');
const especies = delMapa(), ids = Object.keys(especies);
const VER = { gallina: 'Verla', ardilla: 'Verla', abeja: 'Verla', mariposa: 'Verla', rana: 'Verla', garza: 'Verla', bandada: 'Verlos', luciernagas: 'Verlas' };
let seleccion = null;
/** Quién anda ahora en el claro. A ratos el claro es de otros, y entonces no se ve a nadie. */
const actual = () => (visita.hidden || visita.style.visibility === 'hidden' ? '' : visita.dataset.visita);

/** La primera fecha que se anotó en este aparato. Si hubo varios animales ese día no sabemos cuál llegó antes. */
export function primeraVisita() {
  let datos;
  try { datos = JSON.parse(localStorage.getItem('libro.fauna.vistas')); } catch { /* sin almacenamiento */ }
  const buena = (f) => typeof f === 'string' && /^\d{4}-\d\d-\d\d$/.test(f) && Number.isFinite(Date.parse(f)) && new Date(f).toISOString().slice(0, 10) === f;
  const vistas = ids.filter((id) => buena(datos?.[id])), fecha = vistas.map((id) => datos[id]).sort()[0];
  if (!fecha) return null;
  const igual = vistas.filter((id) => datos[id] === fecha);
  const nombre = igual.length === 1 ? especies[igual[0]][0] : `${igual.length} especies`;
  return { fecha, nombre, svg:foto(`fauna-${igual[0]}`,[1,1]) };
}

function dibujar() {
  const [nombre, sitio, pista] = especies[seleccion], presente = actual(), anda = seleccion === presente;
  $('fa-nombre').textContent = nombre;
  $('fa-sitio').textContent = anda ? 'Ahora en el valle' : sitio;
  $('fa-desc').textContent = pista;
  $('fa-hora').textContent = horarioFauna(seleccion, visita.dataset.epoca, MAPA.id);
  if ($('fa-animal').dataset.cual !== seleccion) {
    $('fa-animal').dataset.cual = seleccion;
    $('fa-animal').innerHTML = foto(`fauna-${seleccion}`,[3,2]);
  }
  ver.hidden = !anda;
  ver.textContent = `${VER[seleccion] ?? 'Verlo'} en el valle`;
  for (const b of lista.children) {
    const id = b.dataset.especie;
    b.setAttribute('aria-pressed', String(id === seleccion));
    b.toggleAttribute('data-ahora', id === presente);
    b.setAttribute('aria-label', `${especies[id][0]}${id === presente ? ', ahora en el valle' : ''}`);
  }
}

// La pista espera al lector. No depende de la hora exacta, de una animación
// ni del volumen. El paso se conserva en memoria durante esta sesión.
const paseo = $('fa-paseo'), seguir = $('fa-seguir');
const pistas = [
  ['Unas luces cruzan el prado. Al fondo, el sendero sube junto al arroyo.', 'Seguir las luciérnagas'],
  ['Entre los pinos se asoma un tejado. Las ventanas están encendidas.', 'Encender el farol'],
  ['Con el farol se ve la puerta. Alguien mira desde lo alto del tejado.', 'Mirar el tejado'],
  ['¡Un tecolote! Desde aquí vigila el camino de regreso al valle.', 'Volver al arroyo'],
];
// Lo que se mueve encima de cada foto: las luciérnagas del prado y la luz del farol que lleva el osito.
const luces = [
  `<g class="fa-destellos">${[[118,338],[152,372],[92,392],[330,402],[404,352],[486,386],[566,330],[642,372]].map(([x,y],i)=>
    `<g transform="translate(${x} ${y})"><circle r="${17-i%3*3}" fill="#caff8a" opacity=".2"/><circle r="${4.6-i%3*.7}" fill="#ffffae"/></g>`).join('')}</g>`,
  '',
  `<defs><radialGradient id="fa-lumbre"><stop stop-color="#ffd77a" stop-opacity=".95"/><stop offset=".3" stop-color="#ffbe4c" stop-opacity=".42"/><stop offset="1" stop-color="#ffb23c" stop-opacity="0"/></radialGradient></defs>
    <circle class="fa-farol" fill="url(#fa-lumbre)" cx="501" cy="368" r="112"/>`,
  '',
];
let paso = 0;
function ofrecerPaseo() {
  paseo.hidden = !paseo.open && !paso && document.documentElement.dataset.cielo !== 'noche';
}
function sendero() {
  if (!ventana.open || !paseo.open) {
    $('fa-senda').replaceChildren();
    return;
  }
  const [texto,accion] = pistas[paso];
  $('fa-senda').innerHTML = foto(`paseo-${paso+1}`,[960,516],paso===3?'fa-hallazgo':'','',luces[paso]);
  $('fa-pista').textContent = texto;
  seguir.textContent = accion;
}
seguir.addEventListener('click',()=>{
  paso = (paso+1) % pistas.length;
  sendero();
  seguir.scrollIntoView({block:'nearest',behavior:'instant'});
});
paseo.addEventListener('toggle',()=>{
  ofrecerPaseo();
  sendero();
  if (paseo.open && ventana.open) paseo.scrollIntoView({block:'nearest',behavior:'instant'});
});
function abrir() {
  if (ventana.open) return;
  seleccion = actual() || ids[0];
  lista.innerHTML = ids.map((id) =>
    `<button type="button" data-especie="${id}" title="${especies[id][0]}"><i></i><span>${especies[id][0]}</span></button>`).join('');
  ids.forEach((_, n) => lista.children[n].style.setProperty('--n', String(n)));
  dibujar();
  ofrecerPaseo();
  ventana.showModal();
  $('fa-hoja').scrollTop = 0;
  if (MAPA.id === 'tortuga') suelta('./cuaderno-tortugas.js', (m) => m.pintaTortugas($('fa-tortugas'), (lugar) => { ventana.close(); suelta('./recorrido.js', (r) => r.recorrer(lugar)); })); // (853)
  suelta('./cuaderno-gato.js', (m) => m.pintaGato($('fa-gato'), () => ventana.close()));
  suelta('./cuaderno-pesca.js', (m) => m.pintaPesca($('fa-pesca'), () => ventana.close()));
}

/** Lo que se pide solo al usarlo: las hojas de las tortugas (853), del gato (600) y de la pesca (606), y el recorrido. */
async function suelta(ruta, usa) {
  const url = new URL(ruta, import.meta.url);
  url.search = new URL(import.meta.url).search;
  try { usa(await import(url.href)); } catch { /* el cuaderno sigue sin ella */ }
}
lista.addEventListener('click', (e) => {
  const id = e.target.closest('[data-especie]')?.dataset.especie;
  if (!id) return;
  seleccion = id;
  dibujar();
  $('fa-hoja').scrollTop = 0;
  $('fa-nombre').focus({ preventScroll: true });
});
// Se cierra el cuaderno y la cámara va a él. Sin el valle en 3D está dibujado en la portada, y basta con volver ahí.
ver.addEventListener('click', () => {
  ventana.close();
  if (document.documentElement.hasAttribute('data-tresd')) { suelta('./recorrido.js', (m) => m.recorrer('claro')); return; }
  if ($('d-pueblo').open) $('d-pueblo').close();
  visita.scrollIntoView({ block: 'center', behavior: reducido() ? 'instant' : 'smooth' });
  visita.focus({ preventScroll: true });
});
$('fa-nombre').tabIndex = -1;
$('fa-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => alIrse(ventana, () => {
  lista.replaceChildren();
  $('fa-animal').replaceChildren();
  delete $('fa-animal').dataset.cual;
  paseo.open = false;
  $('fa-senda').replaceChildren();
}));
visita.addEventListener('click', abrir);
$('pu-fauna').addEventListener('click', abrir);
visita.addEventListener('visita', () => { if (ventana.open) { dibujar(); ofrecerPaseo(); } });

