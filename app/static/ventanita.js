// (478) El valle en una ventanita, encima de las demás ventanas de la computadora, con el precio y la hora. Es el mismo valle: el lienzo se muda
// allá y vuelve al cerrarla; mientras tanto, la página enseña el dibujo. Sin saldo ni nada del libro: cualquiera puede verla de paso.
import { REINO } from './mapa.js';
import { precioVigente } from './estado.js';
import { consultarPrecio } from './datos.js';
import { usd0 } from './lib.js';
import { mudar } from './paisaje-3d.js';

const LUGARES = [['plaza', 'La plaza'], ['escuela', 'La escuela'], ['tu', 'El camino'], ['cumbre', 'La cumbre'], ['tres', 'Los hermanos'], ['arriba', 'Desde la cumbre'], ['laguna', 'La laguna'], ['milpa', REINO ? 'El trigal' : 'La milpa'], ['playa', 'La playa'], ['tren', 'El tren'], ['portada', 'El valle']];
const HORA = new Intl.DateTimeFormat('es-SV', { timeZone: 'America/El_Salvador', hour: 'numeric', minute: '2-digit', hour12: true });
const ESTILO = `html, body { height: 100%; margin: 0; overflow: hidden; background: #7fb9bd; }
.vt-marco { position: fixed; inset: 0; color: #fffaf0; font: 600 15px/1.2 "Bricolage", system-ui, sans-serif; }
.vt-marco canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.vt-marco button { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
.vt-marco button:focus-visible { outline: 3px solid #ffd58c; outline-offset: -4px; }
.vt-dato, .vt-lugar { position: absolute; margin: 0; padding: 7px 13px; border-radius: 99px; background: #082c36e6; pointer-events: none; }
.vt-dato { left: 10px; bottom: 10px; display: flex; align-items: baseline; gap: 9px; }
.vt-dato b { font: 640 20px/1 "Fraunces", Georgia, serif; font-variant-numeric: tabular-nums; color: #ffe2a8; }
.vt-dato b:empty { display: none; }
.vt-lugar { left: 10px; top: 10px; opacity: 0; transition: opacity .3s; }
.vt-lugar[data-ver] { opacity: 1; }`;
/** Chrome y Edge de computadora. @type {any} */
const fabrica = /** @type {any} */ (window).documentPictureInPicture;
export const hayVentanita = () => Boolean(fabrica);

/** @param {string} [lugar] por dónde empieza @param {() => Promise<void>} [alAbrir] ya hay ventana: suelta el lienzo quien lo tenga */
export async function abrirVentanita(lugar = 'plaza', alAbrir) {
  if (fabrica.window) { fabrica.window.focus(); return true; }
  const w = await fabrica.requestWindow({ width: 440, height: 300 }), d = w.document, estilo = new w.CSSStyleSheet();
  d.documentElement.lang = 'es';
  d.title = 'El valle';
  // Las letras, de la hoja de siempre; lo demás son cuatro reglas.
  d.head.append(Object.assign(d.createElement('link'), { rel: 'stylesheet', href: /** @type {HTMLLinkElement} */ (document.querySelector('link[href*="tipos.css"]')).href }));
  estilo.replaceSync(ESTILO);
  d.adoptedStyleSheets = [estilo];
  const marco = d.createElement('div'), cambia = Object.assign(d.createElement('button'), { type: 'button', title: 'Toca para ir a otro lugar' });
  const donde = Object.assign(d.createElement('span'), { className: 'vt-lugar' }), dato = Object.assign(d.createElement('p'), { className: 'vt-dato' }), precio = d.createElement('b'), hora = d.createElement('span');
  marco.className = 'vt-marco';
  dato.append(precio, hora);
  marco.append(cambia, donde, dato);
  d.body.append(marco);

  await alAbrir?.();
  const valle = mudar({ marco, pie: () => 0, ventana: w, alApagar: () => w.close() });
  if (!valle) { w.close(); return false; }
  let i = Math.max(0, LUGARES.findIndex(([k]) => k === lugar)), tapa = 0;
  const ir = (n) => {
    i = n % LUGARES.length;
    const [k, nombre] = LUGARES[i];
    valle.ve(k, 1.6);
    donde.textContent = nombre;
    donde.dataset.ver = '';
    cambia.setAttribute('aria-label', `${nombre}. Ir a otro lugar`);
    w.clearTimeout(tapa);
    tapa = w.setTimeout(() => { delete donde.dataset.ver; }, 2600);
  };
  const dice = () => {
    const p = precioVigente();
    precio.textContent = p ? usd0(p) : '';
    hora.textContent = HORA.format(new Date());
  };
  cambia.addEventListener('click', () => ir(i + 1));
  marco.addEventListener('pointermove', (e) => valle.raton((e.clientX / w.innerWidth) * 2 - 1, 1 - (e.clientY / w.innerHeight) * 2), { passive: true });
  new w.ResizeObserver(() => valle.mide()).observe(marco);
  // Los relojes son de la ventanita: con la app tapada, los de la página van casi parados.
  let vueltas = 0;
  w.setInterval(() => {
    if (document.hidden && ++vueltas % 6 === 0 && navigator.onLine) consultarPrecio();
    dice();
  }, 5000);
  w.addEventListener('pagehide', () => { mudar(null)?.ve('portada', 0.01); }, { once: true });
  ir(i);
  dice();
  return true;
}
