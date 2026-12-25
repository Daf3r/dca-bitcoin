import { $, S } from './estado.js';
import { escribirCarta } from './capsulas.js';
import { fechaCorta, fechaHablada } from './lib.js';
import { diasDelValle, celebracionesDe } from './dias-del-valle.js';
import { foto } from './foto.js';
import { avisar } from './avisar.js';
import { alIrse } from './ventanas.js';

const cielo = window.libroCielo, ventana = $('d-almanaque'), hoja = $('ca-hoja'), lista = $('ca-lista');
let dias, actual, cerca, hoy, anio, modo;
const leer = (a) => diasDelValle(a, cielo.pascua(a), S.compras, S.cumples, S.red);
export function fiestaDePlaza() {
  const f = cielo.dia();
  return celebracionesDe(leer(Number(f.slice(0,4))), f)[0];
}

function fecha(e) {
  if (e.desde === e.hasta) return fechaHablada(e.desde);
  return `${fechaCorta(e.desde)} – ${fechaCorta(e.hasta)} ${anio}`;
}

function mostrar(i, enfocar = false) {
  actual = (i + dias.length) % dias.length;
  const e = dias[actual];
  $('ca-arte').innerHTML = foto(`fiesta-${e.id}`, [960, 600]);
  $('ca-arte').dataset.fiesta = e.id;
  $('ca-fecha').textContent = fecha(e);
  $('ca-titulo').textContent = e.titulo;
  $('ca-texto').textContent = e.relato;
  // (472) En el Modo ambiental el valle se muda a ese día, sin guardar nada.
  $('ca-ver').setAttribute('href', `/ambiente?dia=${e.desde}`);
  $('ca-carta').hidden = e.id !== 'amistad';
  for (const b of lista.children) b.setAttribute('aria-pressed', String(Number(b.dataset.acto) === actual));
  if (enfocar) $('ca-titulo').focus({ preventScroll: true });
  hoja.scrollTop = 0;
}

function preparar(conservar = false) {
  const enLista = conservar && lista.contains(document.activeElement);
  const foco = enLista ? dias[Number(document.activeElement.dataset.acto)] : null;
  const anterior = conservar ? dias[actual] : null;
  const desplazamiento = hoja.scrollTop;
  hoy = cielo.dia();
  anio = modo === 'album' ? Number($('dh-anio').textContent) || Number(hoy.slice(0,4)) : Number(hoy.slice(0,4));
  dias = leer(anio);
  const coinciden = celebracionesDe(dias, hoy);
  const elegido = coinciden[0] ?? dias.find((d) => d.desde >= hoy) ?? dias[0];
  cerca = dias.indexOf(elegido);
  $('ca-cerca').textContent = coinciden.length ? 'Hoy' : elegido.desde < hoy ? 'Al inicio' : 'Próxima fecha';
  $('ca-anio').textContent = `Fiestas de ${anio}`;
  $('ca-papel').textContent = `Calendario ${Number(hoy.slice(0, 4)) + (hoy.slice(5) >= '10-01' ? 1 : 0)} para imprimir`;
  lista.replaceChildren(...dias.map((e, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.acto = i;
    b.dataset.dia = e.id;
    b.title = e.titulo;
    const rotulo = fechaCorta(e.desde);
    const esHoy = coinciden.includes(e);
    if (esHoy) b.setAttribute('aria-current', 'date');
    b.setAttribute('aria-label', `${rotulo}, ${e.titulo}${esHoy ? ', hoy' : ''}`);
    b.innerHTML = '<svg viewBox="0 0 1 1" aria-hidden="true" focusable="false"></svg>'; // (498) su objeto en 3D: `dias.webp`, por `data-dia`
    b.append(rotulo);
    return b;
  }));
  const buscar = e => e ? dias.findIndex(d => d.id === e.id && d.desde === e.desde) : -1;
  const previa = buscar(anterior);
  mostrar(previa < 0 ? cerca : previa);
  if (previa >= 0) hoja.scrollTop = desplazamiento;
  if (enLista) (lista.children[buscar(foco)] ?? lista.children[actual]).focus({preventScroll:true});
}

function abrir(desde) {
  if (ventana.open) return;
  modo = desde;
  preparar();
  ventana.showModal();
  hoja.scrollTop = 0;
}
$('dh-fiestas').addEventListener('click', () => abrir('album'));
$('pu-fiestas').addEventListener('click', () => abrir('plaza'));
$('ca-cerrar').addEventListener('click', () => ventana.close());
$('ca-carta').addEventListener('click', () => escribirCarta());
$('ca-ant').addEventListener('click', () => mostrar(actual - 1));
$('ca-sig').addEventListener('click', () => mostrar(actual + 1));
$('ca-cerca').addEventListener('click', () => mostrar(cerca, true));
// (508) Las doce hojas para la cocina: se piden al abrirlas, con su hoja de estilos.
let calendario;
$('ca-papel').addEventListener('click', async () => {
  const b = $('ca-papel'), suya = (n) => { const u = new URL(n, import.meta.url); u.search = new URL(import.meta.url).search; return u.href; };
  b.setAttribute('aria-busy', 'true');
  calendario ??= Promise.all([import(suya('./calendario.js')), new Promise((ok, mal) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: suya('./calendario.css'), onload: ok, onerror: mal })))]);
  try { await (await calendario)[0].abrir(); } catch { calendario = undefined; avisar('No se pudo abrir el calendario. Vuelve a intentarlo.', null, true); } finally { b.removeAttribute('aria-busy'); }
});
lista.addEventListener('click', (e) => {
  const b = e.target.closest('[data-acto]');
  if (b) mostrar(Number(b.dataset.acto), true);
});
document.addEventListener('libro:fiesta-red', () => { if (ventana.open) preparar(true); });
window.addEventListener('libro:dia', () => { if (ventana.open) preparar(); });
ventana.addEventListener('close', () => {
  dias = null;
  alIrse(ventana, () => { lista.replaceChildren(); $('ca-arte').replaceChildren(); });
});
