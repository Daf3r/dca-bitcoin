// (438) El valle en tres dimensiones, dentro de la app. Se pide solo si se elige, cuando la portada ya está lista, y se pinta encima del
// dibujo de siempre: si aquí no se puede (sin tarjeta gráfica, con ahorro de datos, sin efectos, en la tele), se queda el dibujo.
import { $, R, S, reducido, vozLibro } from './estado.js';
import { conAmbiente } from './movimiento.js';
import { altitud, escalaMontana, nombreHito } from './lib.js';

const raiz = document.documentElement, host = $('montana'), CAMPOS = 3;
const permitido = () => conAmbiente() && !navigator.connection?.saveData && !raiz.hasAttribute('data-tv') && !raiz.hasAttribute('data-sin');
const HORA = { noche: 'noche', amanecer: 'tarde', dia: 'dia', atardecer: 'tarde' };
let valle, capa, lienzo, puesto = null;

/** El sitio de «Tú» y los campamentos que se ven, con el saldo de ahora. */
function sitio() {
  const esc = escalaMontana(R.sats, CAMPOS);
  return { esc, alt: altitud(R.sats, esc), clave: esc.campos.join() };
}
function rotulos(esc) {
  const nombres = [['c100k', 'c1M', 'cima'].slice(3 - esc.campos.length), esc.campos];
  capa.replaceChildren(...nombres[0].map((k, i) => {
    const b = document.createElement('b');
    b.dataset.k = k;
    b.textContent = nombreHito(nombres[1][i]);
    if (k === 'cima') b.className = 'v3-cima';
    return b;
  }), Object.assign(document.createElement('b'), { className: 'v3-tu', textContent: vozLibro() ? 'Vamos aquí' : 'Tú' }));
  capa.lastChild.dataset.k = 'tu';
}
/** Los rótulos y los botones de siempre, cada uno en su sitio del 3D. */
function coloca() {
  if (!valle) return;
  capa.hidden = !valle.enPortada;
  for (const b of capa.children) {
    const [x, y] = valle.proyecta(b.dataset.k);
    b.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}
function margen() {
  const caja = host.getBoundingClientRect(), saldo = document.querySelector('.escena > .saldo').getBoundingClientRect();
  return [saldo.bottom - caja.top + 34, 26];
}

async function encender() {
  if (valle || !permitido() || !S.cargado) return;
  lienzo = Object.assign(document.createElement('canvas'), { className: 'valle-3d' });
  lienzo.setAttribute('aria-hidden', 'true');
  capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos', hidden: true });
  capa.setAttribute('aria-hidden', 'true');
  host.after(lienzo, capa);
  const url = new URL('./valle-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try {
    const { montar } = await import(url.href), { esc, alt, clave } = sitio();
    rotulos(esc);
    puesto = clave;
    const v = await montar(lienzo, {
      caja: () => [host.clientWidth, host.clientHeight], margen, hora: HORA[raiz.dataset.cielo], altitud: alt, campos: esc.campos.length, alPintar: coloca, alPerder: apagar,
    });
    valle = v;
    coloca();
    raiz.dataset.valle = '3d';
  } catch (e) {
    console.warn('Se conserva el valle dibujado.', e);
    apagar();
  }
}
function apagar() {
  delete raiz.dataset.valle;
  valle?.destruye();
  lienzo?.remove();
  capa?.remove();
  valle = lienzo = capa = null;
}
function alDia() {
  if (!valle) return;
  if (!permitido()) { apagar(); return; }
  valle.cambiaHora(HORA[raiz.dataset.cielo]);
  valle.pausa(raiz.hasAttribute('data-escena-fuera') || raiz.hasAttribute('data-reposo'));
}
new MutationObserver(alDia).observe(raiz, { attributeFilter: ['data-cielo', 'data-efectos', 'data-escena-fuera', 'data-reposo', 'data-tv'] });
new ResizeObserver(() => valle?.mide()).observe(host);
document.addEventListener('pointermove', (e) => {
  if (valle && e.pointerType === 'mouse') valle.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: true });
// `pintar.js` acaba de dibujar la montaña: el saldo pudo cambiar.
document.addEventListener('libro:montana', ({ detail: desde }) => {
  if (!valle) { encender(); return; }
  const { esc, alt, clave } = sitio();
  if (clave !== puesto) { apagar(); encender(); return; }
  if (desde !== R.sats && !reducido()) valle.sube(altitud(desde, esc));
  valle.sube(alt, desde === R.sats ? 0 : 2600);
});
encender();
