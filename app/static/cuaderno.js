// Las visitas se pueden mirar sin anotarlas. Se guarda solo la primera
// fecha de cada especie y, desde el 194, el minuto del valle. Todo en este aparato.
import { pose } from './arte-osos-poses.js';
import { especies, figuraFauna, paraje } from './arte-fauna.js';
import { $ } from './estado.js';
import { fechaLarga } from './lib.js';

const CLAVE = 'libro.fauna.vistas', LUZ = 'libro.fauna.luz';
const luz = {};
let soloSesion = false;
const ventana = $('d-fauna'), lista = $('fa-lista'), visita = $('m-fauna');
const accion = $('fa-marca'), aviso = $('fa-aviso');
const ids = Object.keys(especies), vistas = {};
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

/** Primera fecha anotada en este cuaderno. Si hubo varias aves o
 * animales ese día no sabemos cuál llegó antes. */
export function primeraVisita() {
  leer();
  const fecha = Object.values(vistas).sort()[0];
  if (!fecha) return null;
  const igual = ids.filter(id=>vistas[id]===fecha);
  const nombre = igual.length === 1 ? especies[igual[0]][0] : `${igual.length} especies`;
  return { fecha, nombre, svg:paraje(igual[0]) };
}

function dibujar() {
  const [nombre, sitio, pista] = especies[seleccion], presente = actual();
  const donde = vistas[seleccion] ? `Visto el ${fechaLarga(vistas[seleccion])}` : sitio;
  $('fa-nombre').textContent = nombre;
  $('fa-sitio').textContent = seleccion === presente ? 'Ahora en el valle' : sitio;
  $('fa-desc').textContent = vistas[seleccion] ? `${pista} ${donde}.` : pista;
  const apunte = luz[seleccion], sello = $('fa-luz');
  const epoca = vistas[seleccion] ? window.libroCielo.epoca(vistas[seleccion]) : visita.dataset.epoca;
  $('fa-animal').innerHTML = paraje(seleccion,true,epoca);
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
  ['Una luz cruza el arroyo. En la otra orilla hay un sendero.', 'Seguir las luciérnagas'],
  ['Tras los pinos se asoma un tejado. Hay un farol junto a la puerta.', 'Encender el farol'],
  ['La cabaña se ilumina. Dos ojos brillan en la rama de la derecha.', 'Mirar la rama'],
  ['¡Un tecolote! Desde aquí vigila el camino de regreso al valle.', 'Volver al arroyo'],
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
  $('fa-senda').innerHTML = escenaNocturna(paso);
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
    `<button type="button" data-especie="${id}" title="${especies[id][0]}">${figuraFauna(id)}</button>`).join('');
  aviso.textContent = 'Elige un animal para conocer su horario. Tus notas se guardan en este dispositivo.';
  dibujar();
  ofrecerPaseo();
  ventana.showModal();
  $('fa-hoja').scrollTop = 0;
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
    localStorage.setItem(CLAVE, JSON.stringify(vistas));
    if (Object.keys(luz).length) localStorage.setItem(LUZ, JSON.stringify(luz));
    else localStorage.removeItem(LUZ);
    soloSesion = false;
    aviso.textContent = quitar ? 'Se quitó la anotación de este dispositivo.' : `Anotaste un avistamiento de ${especies[seleccion][0].toLowerCase()}.`;
  } catch { soloSesion = true; aviso.textContent = 'El cambio solo se conservará durante esta visita.'; }
  dibujar();
});
$('fa-nombre').tabIndex = -1;
$('fa-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  lista.replaceChildren();
  $('fa-animal').replaceChildren();
  paseo.open = false;
  $('fa-senda').replaceChildren();
});
visita.addEventListener('click', abrir);
$('pu-fauna').addEventListener('click', abrir);
visita.addEventListener('visita', () => { if (ventana.open) { dibujar(); ofrecerPaseo(); } });

// Encuentro ilustrado independiente del registro de avistamientos.
function escenaNocturna(n) {
  const repetir = (total,fn)=>Array.from({length:total},(_,i)=>fn(i)).join('');
  const luz = n>=2?'#ffdb80':'#273249';
  const arboles = repetir(24,i=>`M${i*18-8} 152v-26h-10l7-15h-5l9-18h-6l11-${17+i*11%24} 11 ${17+i*11%24}h-6l9 18h-5l7 15h-10v26Z`);
  const luceros = repetir(6,i=>`<g transform="translate(${111+i*26} ${170-i*9+(i%2)*8})">
    <circle r="10" fill="#caff8a" opacity=".14"/><circle r="3" fill="#ffffae"/></g>`);
  const refugio = `<g>
    <path fill="#9f5441" d="M122 102L198 52 269 99V158H122Z"/>
    <path fill="#723a32" d="M218 101L235 77 269 96V158H218ZM147 52H163V91H147Z"/>
    <path fill="#2a2141" d="M100 106L183 45H238L288 102H217L181 65 109 114Z"/>
    <path fill="#e98766" d="M95 106L181 39 231 101 220 107 180 56 103 115Z"/>
    <path fill="#412337" d="M165 160V115Q180 90 195 115V160Z"/>
    <path fill="${luz}" d="M131 117H155V140H131Z M232 115H252V135H232Z"/>
    <path stroke="#653738" stroke-width="3" d="M143 117V140M131 128H155M242 115V135M232 125H252"/>
    <circle fill="${luz}" cx="181" cy="82" r="8"/>
    <path fill="#352132" d="M194 111L206 100 218 111 214 130H198Z"/>
    <path fill="${n>=2?luz:'#914737'}" d="M201 113H212V125H201Z"/>
    ${n>=2?'<circle class="fa-farol" fill="url(#fa-lumbre)" cx="206" cy="118" r="78"/>':''}
  </g>`;
  return `<svg viewBox="0 0 400 215" focusable="false">
    <defs>
      <linearGradient id="fa-fondo" x2="0" y2="1"><stop stop-color="#12214c"/><stop offset=".58" stop-color="#70649b"/><stop offset="1" stop-color="#184853"/></linearGradient>
      <radialGradient id="fa-lumbre"><stop stop-color="#ffce58" stop-opacity=".85"/><stop offset="1" stop-color="#ffbe3c" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#fa-fondo)" d="M0 0H400V215H0Z"/>
    <path fill="#fcf6c9" d="${repetir(30,i=>`M${(i*127)%400} ${(i*i*13)%92}h1.6v1.6h-1.6Z`)}"/>
    <circle fill="#fff3bf" cx="67" cy="42" r="21"/>
    <path fill="#413e74" d="M0 68L55 91 123 41 225 108 341 55 400 83V155H0Z"/>
    <path fill="#142c46" d="${arboles}M0 129Q180 110 400 135V215H0Z"/>
    <path fill="#31565d" d="M0 177Q193 111 400 175V215H0Z"/>
    ${n?refugio:'<path fill="#468392" d="M0 150Q199 134 278 175L400 181V215H0Z"/><path fill="#7ecfc3" d="M38 172H181L130 176H24ZM232 190H312L256 194Z"/>'}
    <path fill="#ac8068" d="M24 215L${n?'163 157H196L157':'149 135H179L126'} 215Z"/>
    <path fill="#091c2e" d="M400 0H373L362 82 278 108 254 91 273 117 360 98 345 142 324 155 344 154 314 203 400 198Z"/>
    <g transform="translate(44 115)">${pose('mochila',{tam:82,plantar:false})}</g>
    ${n===3?`<g class="fa-hallazgo"><g transform="translate(261 40)">${figuraFauna('buho').replace('<svg ','<svg width="84" height="68" ')}</g></g>`:
      n===2?'<path fill="#ffdf7f" d="M294 75q-5 0-5-6 9 0 9 6ZM310 75q5 0 5-6-9 0-9 6Z"/>':''}
    ${n===0?'<g class="fa-destellos">'+luceros+'</g>':''}
    <path fill="#0c303c" d="M0 170L37 193 44 179 52 200 169 215H0ZM217 215L281 189 309 194 311 164 332 187 374 159 400 178V215Z"/>
    <path fill="#efa555" d="M35 208l-9-16 9 7 7-5-2 13ZM328 206l-5-15 7 6 6-9-2 18Z"/>
  </svg>`;
}
