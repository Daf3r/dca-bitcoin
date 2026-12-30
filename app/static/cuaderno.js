// Las visitas se pueden mirar sin anotarlas. Se guarda solo la primera
// fecha de cada especie y, desde el 194, el minuto del valle. Todo en este aparato.
import { delMapa, todas } from './arte-fauna.js';
import { $ } from './estado.js';
import { foto } from './foto.js';
import { fechaLarga } from './lib.js';
import { MAPA } from './mapa.js';
import { alIrse } from './ventanas.js';

const CLAVE = 'libro.fauna.vistas', LUZ = 'libro.fauna.luz';
const luz = {};
let soloSesion = false;
const ventana = $('d-fauna'), lista = $('fa-lista'), visita = $('m-fauna');
const accion = $('fa-marca'), aviso = $('fa-aviso');
const especies = delMapa(), ids = Object.keys(especies), vistas = {};
let seleccion = null;
const actual = () => visita.hidden ? '' : visita.dataset.visita;
function leer() {
  if (soloSesion) return;
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    // Las fechas siguen en su formato original, incluso si el suplemento se daña.
    let horas;
    try { horas = JSON.parse(localStorage.getItem(LUZ)); } catch { /* solo fechas */ }
    for (const id of ids) {
      const f = datos?.[id];
      if (typeof f === 'string' && /^\d{4}-\d\d-\d\d$/.test(f) && Number.isFinite(Date.parse(f)) &&
          new Date(f).toISOString().slice(0, 10) === f) vistas[id] = f;
      else delete vistas[id];
      const minuto = horas?.[id]?.minuto;
      if (vistas[id] && horas?.[id]?.fecha === f && Number.isInteger(minuto) && minuto >= 0 && minuto < 1440)
        luz[id] = { fecha:f, minuto };
      else delete luz[id];
    }
  } catch { /* disponible sin almacenamiento */ }
}

/** (851) Lo anotado en otro mapa, donde andan otros animales: aquí no se cuenta, pero se queda guardado. */
const deOtroMapa = (clave) => {
  try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(clave)) ?? {}).filter(([id]) => Object.hasOwn(todas, id) && !Object.hasOwn(especies, id))); } catch { return {}; }
};

/** Primera fecha anotada en este cuaderno. Si hubo varias aves o
 * animales ese día no sabemos cuál llegó antes. */
export function primeraVisita() {
  leer();
  const fecha = Object.values(vistas).sort()[0];
  if (!fecha) return null;
  const igual = ids.filter(id=>vistas[id]===fecha);
  const nombre = igual.length === 1 ? especies[igual[0]][0] : `${igual.length} especies`;
  return { fecha, nombre, svg:foto(`fauna-${igual[0]}`,[1,1]) };
}

function dibujar() {
  const [nombre, sitio, pista] = especies[seleccion], presente = actual();
  const donde = vistas[seleccion] ? `Visto el ${fechaLarga(vistas[seleccion])}` : sitio;
  $('fa-nombre').textContent = nombre;
  $('fa-sitio').textContent = seleccion === presente ? 'Ahora en el valle' : sitio;
  $('fa-desc').textContent = vistas[seleccion] ? `${pista} ${donde}.` : pista;
  const apunte = luz[seleccion], sello = $('fa-luz');
  const epoca = vistas[seleccion] ? window.libroCielo.epoca(vistas[seleccion]) : visita.dataset.epoca;
  if ($('fa-animal').dataset.cual !== seleccion) {
    $('fa-animal').dataset.cual = seleccion;
    $('fa-animal').innerHTML = foto(`fauna-${seleccion}`,[3,2]);
  }
  sello.hidden = !apunte;
  if (apunte) {
    const { minuto } = apunte;
    const dos = n=>String(n).padStart(2,'0');
    sello.dataset.noche = String(minuto < 360 || minuto >= 1080);
    $('fa-hora').textContent = `${dos(Math.floor(minuto/60))}:${dos(minuto%60)} · Época ${epoca}`;
  }
  accion.textContent = vistas[seleccion] ? 'Quitar del cuaderno' :
    seleccion === presente ? 'Anotar avistamiento' : presente ? `Ver ahora · ${especies[presente][0]}` : 'El valle descansa';
  accion.dataset.tipo = vistas[seleccion] ? 'quitar' : seleccion === presente ? 'anotar' : 'ahora';
  accion.disabled = !presente && !vistas[seleccion];
  $('fa-cuenta').textContent = `${Object.keys(vistas).length} de ${ids.length}`;
  for (const b of lista.children) {
    const id = b.dataset.especie;
    b.setAttribute('aria-pressed', String(id === seleccion));
    b.toggleAttribute('data-ahora', id === presente);
    b.toggleAttribute('data-visto', Boolean(vistas[id]));
    b.setAttribute('aria-label', `${especies[id][0]}${id === presente ? ', ahora en el valle' : ''}${vistas[id] ? ', anotado' : ''}`);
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
  leer();
  seleccion = actual() || ids.find((id) => vistas[id]) || ids[0];
  lista.innerHTML = ids.map((id) =>
    `<button type="button" data-especie="${id}" title="${especies[id][0]}"><i></i><span>${especies[id][0]}</span></button>`).join('');
  ids.forEach((_, n) => lista.children[n].style.setProperty('--n', String(n)));
  aviso.textContent = 'Elige un animal para conocer su horario. Tus notas se guardan en este dispositivo.';
  dibujar();
  ofrecerPaseo();
  ventana.showModal();
  $('fa-hoja').scrollTop = 0;
  if (MAPA.id === 'tortuga') suelta('./cuaderno-tortugas.js', (m) => m.pintaTortugas($('fa-tortugas'), () => ventana.close())); // (853)
  suelta('./cuaderno-gato.js', (m) => m.pintaGato($('fa-gato'), () => ventana.close()));
  suelta('./cuaderno-pesca.js', (m) => m.pintaPesca($('fa-pesca'), () => ventana.close()));
}

/** Las hojas sueltas, las tortugas (853), el gato (600) y la pesca (606): se piden al abrir el cuaderno. */
async function suelta(ruta, pinta) {
  const url = new URL(ruta, import.meta.url);
  url.search = new URL(import.meta.url).search;
  try { pinta(await import(url.href)); } catch { /* el cuaderno sigue sin ella */ }
}
lista.addEventListener('click', (e) => {
  const id = e.target.closest('[data-especie]')?.dataset.especie;
  if (!id) return;
  seleccion = id;
  dibujar();
  $('fa-hoja').scrollTop = 0;
  $('fa-nombre').focus({ preventScroll: true });
});
accion.addEventListener('click', () => {
  if (accion.dataset.tipo === 'ahora') {
    if (actual()) seleccion = actual();
    dibujar();
    return;
  }
  const quitar = accion.dataset.tipo === 'quitar';
  if (!quitar && actual() !== seleccion) { dibujar(); return; }
  if (quitar) {
    delete vistas[seleccion];
    delete luz[seleccion];
  } else {
    const fecha = window.libroCielo.dia();
    vistas[seleccion] = fecha;
    luz[seleccion] = {fecha,minuto:Math.min(1439,Math.floor(window.libroCielo.hora()*60+1e-7))};
  }
  try {
    const horas = { ...deOtroMapa(LUZ), ...luz };
    localStorage.setItem(CLAVE, JSON.stringify({ ...deOtroMapa(CLAVE), ...vistas }));
    if (Object.keys(horas).length) localStorage.setItem(LUZ, JSON.stringify(horas));
    else localStorage.removeItem(LUZ);
    soloSesion = false;
    aviso.textContent = quitar ? 'Se quitó la anotación de este dispositivo.' : `Anotaste un avistamiento de ${especies[seleccion][0].toLowerCase()}.`;
  } catch { soloSesion = true; aviso.textContent = 'El cambio solo se conservará durante esta visita.'; }
  dibujar();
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

