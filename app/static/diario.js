import { altitud, archivoDiario, diario, diarioParaOir, entero, escalaMontana, fechaHablada, fechaLarga, hoyISO, nombreHito, textoDiario, tituloMes } from './lib.js';
import { cabeceraDiario, portada, vineta } from './arte-editorial.js';
import { pegado } from './cifras.js';
import { alCambiarVoces, callar, leer, leyendo, vozEspanol } from './escuchar.js';
import { $, R, S, vozLibro, rutaCercana } from './estado.js';

// El Diario del Libro (campamento 15A, idea 46): una portada con lo que pasó, para todos (también los lectores). Es una tarjeta del
// Resumen. Se arma con datos que ya existen (`lib.diario`); sin sección de «quién abrió y cuándo»: eso se sentiría como vigilancia.
// (Campamento 17) En el teléfono el Diario ocupaba pantalla y media antes de «Próxima etapa». Ahora sale en portada (titular y una
// línea) y «Leer el Diario de hoy» lo abre entero; otro toque lo pliega. Se recuerda la edición abierta (por dispositivo): la de
// mañana vuelve a salir en portada. En tablet y escritorio el botón no existe y el Diario va abierto (lo decide el CSS).
const CLAVE_ABIERTO = 'libro.diario.abierto';
let edicionAbierta = null;
try { edicionAbierta = localStorage.getItem(CLAVE_ABIERTO); } catch { /* sin almacenamiento: plegado */ }
let ultimo = null; // el último diario pintado
function pintarPliegue() {
  const abierto = Boolean(ultimo) && edicionAbierta === ultimo.edicion;
  $('diario').toggleAttribute('data-abierto', abierto);
  $('dia-abrir').setAttribute('aria-expanded', String(abierto));
  // Solo se escribe si cambió: el Diario se repinta con cada precio (cada 30 s) y el botón puede tener el foco.
  const poner = (id, txt) => { if ($(id).textContent !== txt) $(id).textContent = txt; };
  poner('dia-abrir-t', abierto ? 'Plegar el Diario' : 'Leer el Diario de hoy');
  poner('dia-abrir-d', abierto || !ultimo ? '' : ` · ${ultimo.haceUnAnio || ultimo.notaAnio || ultimo.talDia ? 'hace un año, ' : ''}clasificados y pronóstico`);
}
$('dia-abrir').addEventListener('click', () => {
  if (!ultimo) return;
  edicionAbierta = edicionAbierta === ultimo.edicion ? null : ultimo.edicion;
  try { if (edicionAbierta) localStorage.setItem(CLAVE_ABIERTO, edicionAbierta); else localStorage.removeItem(CLAVE_ABIERTO); } catch { /* vale para esta visita */ }
  if (!edicionAbierta) callar(); // plegar el Diario lo cierra: si se estaba leyendo, se calla
  pintarPliegue();
});

// «Escuchar» (campamento 19, idea 33): el Diario leído por la voz del propio aparato (escuchar.js). Solo suena al tocarlo; otro toque lo
// calla, y también se calla al cambiar de pestaña, al plegar el Diario, al irse de la página o a la tele. Sin una voz en español del
// aparato el botón no sale (en Chrome las voces llegan un momento después: se vuelve a mirar cuando avisan). Es un interruptor:
// `aria-pressed` dice si está leyendo y el nombre no cambia.
const bOir = $('dia-oir');
let edicionLeida = null;
const marcarOir = (si) => bOir.setAttribute('aria-pressed', String(si));
function pintarOir() {
  const hay = Boolean(ultimo) && Boolean(vozEspanol());
  if (!hay) callar();
  bOir.hidden = !hay;
}
bOir.addEventListener('click', () => {
  if (leyendo()) { callar(); return; }
  if (!ultimo) return;
  if (leer(diarioParaOir(ultimo, { montana: S.montana }), { alTerminar: () => { marcarOir(false); edicionLeida = null; } })) { marcarOir(true); edicionLeida = ultimo.edicion; }
  else pintarOir(); // la voz ya no está (el sistema la quitó): fuera el botón
});
alCambiarVoces(pintarOir); // (en el nivel superior está bien: escuchar.js no importa nada de la app, así que ya está cargado)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') callar(); });
window.addEventListener('pagehide', () => callar());
for (const ev of ['libro:pestana', 'libro:tv']) document.addEventListener(ev, () => callar());

// En móvil la portada suele quedar plegada toda la visita. Montar los detalles al
// acercarse por primera vez, con la edición vigente y sin rehacerlos en cada scroll.
let completa = !('IntersectionObserver' in window);
if (!completa) {
  const cerca = new IntersectionObserver(entradas => {
    if (!entradas.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    completa = true;
    if (ultimo) pintarLaminas(ultimo);
  }, { rootMargin: '240px 0px' });
  cerca.observe($('dia-grabado'));
}
function pintarLaminas(d) {
  const grab = $('dia-grabado');
  const clave = String(d.altitud) + (completa ? '' : '-perfil');
  if (grab.dataset.altitud !== clave) {
    grab.dataset.altitud = clave;
    grab.innerHTML = portada(d.altitud, completa);
  }
  const tiempo = $('dia-tiempo');
  if (completa && tiempo.dataset.clima !== d.clima) {
    tiempo.innerHTML = vineta(d.clima);
    tiempo.dataset.clima = d.clima;
  }
}

// 182 · Archivo reconstruido al abrirlo. Nunca guarda notas, simula un
// precio antiguo ni reutiliza el balance actual para una fecha del pasado.
const archivo = $('d-archivo'), meses = $('ar-mes');
const ejemplares = new Map();
function mostrarJornada(d, dia) {
  for (const b of $('ar-dias').children) b.setAttribute('aria-pressed', String(b === dia));
  const f = $('ar-fecha');
  f.dateTime = d.fecha;
  f.textContent = fechaHablada(d.fecha);
  $('ar-titular').textContent = d.hito ? `Primera llegada a ${nombreHito(d.hito)}${d.hito < 1e8 ? ' sats' : ''}` :
    d.entradas && d.salidas ? 'Compras y salidas' : d.entradas ? 'Día de compra' : 'Día de salida';
  const dl = $('ar-datos');
  dl.replaceChildren();
  for (const [nombre, n] of [['Compras',d.entradas],['Salidas',d.salidas],['Cierre',d.cierre]]) {
    if (!n && nombre !== 'Cierre') continue;
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = nombre;
    dd.textContent = `${entero(n)} sats`;
    dl.append(dt,dd);
  }
  const cima = altitud(d.cierre, escalaMontana(d.cierre));
  // Ambos grabados pueden estar montados a la vez. Cada uno tiene sus tintas.
  const grabado = $('ar-grabado');
  grabado.innerHTML = portada(cima).replaceAll('diario-', 'archivo-');
  grabado.firstElementChild.setAttribute('preserveAspectRatio','xMidYMid slice');
}
function abrirMes(paso = 0) {
  if (paso) {
    meses.selectedIndex += paso;
    meses.focus({preventScroll:true});
  }
  $('ar-antes').disabled = meses.selectedIndex === meses.options.length - 1;
  $('ar-despues').disabled = meses.selectedIndex === 0;
  const jornadas = ejemplares.get(meses.value);
  const dias = $('ar-dias');
  dias.replaceChildren();
  for (const d of jornadas) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(Number(d.fecha.slice(-2)));
    b.setAttribute('aria-label',fechaHablada(d.fecha));
    b.addEventListener('click', () => mostrarJornada(d,b));
    dias.prepend(b);
  }
  mostrarJornada(jornadas[0],dias.lastElementChild);
}
meses.addEventListener('change', () => abrirMes());
$('ar-antes').addEventListener('click', () => abrirMes(1));
$('ar-despues').addEventListener('click', () => abrirMes(-1));
$('dia-archivo').addEventListener('click', () => {
  const dias = archivoDiario(R.items);
  if (!dias.length) return;
  callar();
  ejemplares.clear();
  meses.replaceChildren();
  for (const d of dias) {
    const mes = d.fecha.slice(0,7);
    if (!ejemplares.has(mes)) {
      meses.add(new Option(tituloMes(mes), mes));
      ejemplares.set(mes, []);
    }
    ejemplares.get(mes).push(d);
  }
  abrirMes();
  $('dia-archivo').focus({preventScroll:true});
  archivo.showModal();
  archivo.scrollTop = 0;
});
$('ar-cerrar').addEventListener('click', () => archivo.close());
archivo.addEventListener('close', () => {
  if (archivo.open) return;
  ejemplares.clear();
  for (const id of ['ar-mes','ar-dias','ar-fecha','ar-titular','ar-grabado','ar-datos']) $(id).replaceChildren();
  $('ar-fecha').removeAttribute('datetime');
});

export function pintarDiario() {
  const caja = $('diario');
  const d = S.cargado && R?.items && R.nCompras ? diario(R, hoyISO(), rutaCercana().paradas[0]?.m) : null;
  caja.hidden = !d;
  if (!d) { ultimo = null; pintarOir(); return; }
  if (edicionLeida && edicionLeida !== d.edicion) callar(); // pasó la medianoche mientras se leía: la de ayer ya no es la portada
  // El nombre de la montaña (campamento 19), si quien anota le puso uno, va delante de la fecha: como el lugar desde donde escribe un periódico.
  // Va en piezas que no se parten por dentro («16 / nov 2026») y el «·» queda al final de su renglón, nunca al principio del siguiente;
  // el texto sigue siendo el mismo («Desde «La Ceiba» · 16 nov 2026 · edición n.º 301»).
  const pieza = (clase, txt) => { const e = document.createElement('span'); e.className = clase; e.textContent = txt; return e; };
  const cab = caja.querySelector('.dia-cab');
  if (!cab.querySelector('.dia-sierra')) cab.insertAdjacentHTML('afterbegin', cabeceraDiario);
  const ed = $('dia-edicion');
  ed.textContent = '';
  if (S.montana) ed.append(pieza('dia-lugar', `Desde «${S.montana}»\u00a0·`), ' '); // el «·» va pegado al nombre (espacio que no se parte)
  ed.append(pieza('dia-fecha', `${d.edicion} ·`), ' ', pieza('dia-fecha', `edición n.º ${d.numero}`));
  ultimo = d;
  pintarPliegue();
  $('t-diario').textContent = d.titular;
  pegado($('dia-sub'), d.sub); // la cifra y su unidad, en un renglón (campamento 20)
  pintarLaminas(d);
  $('dia-grabado').setAttribute('aria-label', `Grabado de la montaña: ${vozLibro() ? 'el libro va' : 'vas'} al ${Math.round(d.altitud * 100)} % de la altura de la cima.`);
  $('dia-hace-b').hidden = !d.haceUnAnio && !d.notaAnio && !d.talDia;
  // Tal día como hoy (campamento 23): el campamento o la etapa a la que el libro llegó un día como hoy, encabeza «Hace un año».
  $('dia-tal').hidden = !d.talDia;
  pegado($('dia-tal'), d.talDia?.texto ?? '');
  pegado($('dia-hace'), d.haceUnAnio?.texto ?? '');
  // La semana en una línea (campamento 18): lo que se anotó con la compra de esa semana, hace un año. Siempre con `textContent`.
  $('dia-nota').hidden = !d.notaAnio;
  $('dia-nota-k').textContent = d.notaAnio ? `El ${fechaLarga(d.notaAnio.fecha)} quedó anotado:` : '';
  $('dia-nota-q').textContent = d.notaAnio ? `«${d.notaAnio.nota}»` : '';
  const lista = $('dia-clasif');
  lista.textContent = '';
  for (const t of d.clasificados) {
    const li = document.createElement('li');
    const m = /^(SE [A-ZÁÉÍÓÚÑ]+)(.*)$/.exec(t); // «SE BUSCAN», «SE OFRECE»…: el encabezado del aviso va aparte (para darle su estilo)
    if (m) { const b = document.createElement('b'); b.textContent = m[1]; const r = document.createElement('span'); pegado(r, m[2]); li.append(b, r); } else pegado(li, t); // la cifra con su unidad (campamento 20)
    lista.append(li);
  }
  $('dia-pron').textContent = d.pronostico;
  caja.setAttribute('aria-description', textoDiario(d));
  pintarOir();
}
