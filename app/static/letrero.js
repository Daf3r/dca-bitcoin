// (697) El letrero del prado, en la portada: un poste con sus tablas. En el monitor, dos: el precio y la próxima parada; en los demás, la parada, y el precio va arriba a la derecha. Cada
// tabla se toca: la del precio abre su ventana (precio.js); la de la parada, el lago (orilla-viva.js). Aquí se decide dónde va y cuánto mide, a partir de lo que ocupan las letras, y es lo
// mismo con el valle en 3D (valle3d/fuente/letrero-prado.js lo planta), con su foto y en el dibujo: al pasar de uno a otro no se mueve nada.
import { $, R, rutaCercana } from './estado.js';
import { ponerLetrero } from './arte-paradas.js';

const raiz = document.documentElement, ALTA = matchMedia('(min-height: 560px)'), { ceil, max, min, round } = Math;
const acota = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c) => min(max(a, b), c);
/** Lo que miden las cosas del poste en píxeles, para la escala 1: `k`, lo que ocupa un metro de su piel; `pie`, el poste que se ve por debajo; `letras`, el nombre, lo que falta y el precio. */
const MONITOR = { k: 28, pie: 17, hueco: 6, tabla: 51, precio: 40, aire: 28, letras: [18, 15, 20] };
const TELEFONO = { k: 15, pie: 3, hueco: 0, tabla: 44, precio: 0, aire: 22, letras: [15, 13, 0] };
const ACOSTADO = { ...TELEFONO, k: 12, pie: 11, tabla: 40, letras: [14, 13, 0] };

/** @typedef {{ x: number, y: number, caja: number[], forma: { k: number, tablas: number[][], alto: number, farol: number[], dice: any[][] } }} Sitio */
/** Lo último que se puso. @type {{ clave: string, sitio: Sitio | null }} */
let puesto = { clave: '', sitio: null };
/** A quién avisar si cambia sin que nadie lo haya pedido: llegó el precio, o la letra de verdad. */
export const alCambiar = { avisa: () => {} };
/** Dónde está y cómo es, para plantarlo; o nada. */
export const sitioLetrero = () => puesto.sitio;

/** Los renglones de un texto, tal como quedaron: [texto, x, y, tamaño, letra], desde el pie del poste. */
function renglones(/** @type {HTMLElement} */ n, /** @type {number} */ x0, /** @type {number} */ y0) {
  const nodo = n.firstChild, letra = getComputedStyle(n), r = document.createRange(), /** @type {{ t: string, b: DOMRect }[]} */ l = [];
  if (!nodo?.textContent) return [];
  for (const { index, 0: t } of nodo.textContent.matchAll(/\S+/g)) {
    r.setStart(nodo, index);
    r.setEnd(nodo, index + t.length);
    const b = r.getBoundingClientRect(), u = l.at(-1);
    if (u && Math.abs(u.b.top - b.top) < 4) { u.t += ` ${t}`; u.b = new DOMRect(u.b.left, u.b.top, b.right - u.b.left, u.b.height); } else l.push({ t, b });
  }
  return l.map(({ t, b }) => [t, round(b.left + b.width / 2 - x0), round(y0 - b.top - b.height / 2), round(Number.parseFloat(letra.fontSize) * 10) / 10, letra.fontFamily]);
}

/** Lo quita: la tele, o un libro que aún no tiene parada en un teléfono. */
export function sueltaLetrero() {
  for (const n of [$('m-parada'), $('cotizacion')]) for (const q of ['left', 'top', 'width', 'height', 'transform', '--lt-n', '--lt-s', '--lt-p', '--lt-a']) n.style.removeProperty(q);
  $('cotizacion').removeAttribute('data-tabla');
  for (const n of [$('m-parada'), $('cotizacion')]) n.removeAttribute('data-lejos');
  puesto = { clave: '', sitio: null };
}

/**
 * Lo pone en su sitio, si algo cambió. `W` y `H`, lo que mide la escena; `prado`, en el paisaje dibujado, hasta dónde llega por la derecha.
 * @param {number} W @param {number} H @param {{ x: number } | null} [prado] @returns {Sitio | null}
 */
export function colocaLetrero(W, H, prado = null) {
  const b = $('m-parada'), z = $('cotizacion');
  ponerLetrero(b, rutaCercana().paradas[0], R.sats);
  if (raiz.hasAttribute('data-tv')) { sueltaLetrero(); return null; }
  const dos = W >= 1100 && ALTA.matches, echado = !dos && H < 520, arriba = $('montana').getBoundingClientRect().top, dock = $('pestanas').getBoundingClientRect(), barra = $('barra').getBoundingClientRect(), anotar = $('anotar').getBoundingClientRect(), letra = Number.parseFloat(getComputedStyle(raiz).fontSize) / 16;
  const precio = $('precio').textContent ?? '', meta = $('precio-meta').hidden ? '' : $('precio-meta').textContent;
  const clave = [W, H, prado?.x, dos, arriba, dock.top, dock.width, barra.right, anotar.top, letra, document.fonts.status, b.hidden, b.textContent, dos && `${precio.replace(/\d/g, '0')}${meta}`].join('|');
  if (clave === puesto.clave) return puesto.sitio;
  const M = dos ? MONITOR : echado ? ACOSTADO : TELEFONO, cabe = !b.hidden, techo = raiz.hasAttribute('data-pestanas') ? (dock.width ? dock.top - arriba : 1e4) : !dos && W < H * 1.07 ? min(H - 80, anotar.width ? anotar.top - arriba : 1e4) : 1e4; // en «Todo junto», de pie, lo que flota es «Anotar»
  // La barra flota sobre el prado con el valle en 3D y en su foto; en el dibujo queda debajo de la escena.
  const flota = techo < H - 4, derecha = W - barra.right, junto = dos && flota && derecha >= 200, sitio = junto ? derecha - 28 : dos ? 300 : min(W * (W < 700 && !echado ? 0.46 : 0.3), 230);
  const grande = min(letra, dos ? 1.25 : 1.2);
  let e = dos ? acota(1.3 * min(W / 1920, H / 925), 0.94, 2.2) : W >= 700 && !echado ? 1.3 : W < 360 ? 0.94 : 1, wq = 0, wz = 0, hq = 0, hz = 0;
  z.toggleAttribute('data-tabla', dos);
  if (!dos) for (const q of ['left', 'top', 'width', 'height', 'transform']) z.style.removeProperty(q);
  const orla = () => (M.aire + (dos ? 22 : 0)) * e; // lo que la tabla pone a los lados de las letras
  const letras = (/** @type {number} */ chica) => { const [n, q, p] = M.letras.map((v) => v * e * grande); for (const o of [b, z]) for (const [k, v] of [['--lt-n', n * chica], ['--lt-s', max(13, q)], ['--lt-p', p]]) o.style.setProperty(String(k), `${Number(v).toFixed(1)}px`); };
  const mide = () => {
    b.style.width = b.style.height = '';
    b.style.setProperty('--lt-a', 'none');
    letras(1);
    if (cabe) {
      // El nombre, en un renglón: si no cabe por poco, con la letra algo más chica; si no, en dos.
      const t = /** @type {HTMLElement} */ (b.children[0]), libre = sitio - orla(), k = libre / t.offsetWidth;
      if (k < 1) letras(max(0.88, k));
      if (k < 0.88) b.style.setProperty('--lt-a', `${Math.floor(libre)}px`);
      const r = t.getBoundingClientRect();
      wq = ceil(r.width + orla());
      hq = round(max(M.tabla * e, r.height + (dos ? 10 : 5) * e));
    }
    if (dos) { z.style.width = 'max-content'; z.style.height = 'auto'; wz = ceil(z.getBoundingClientRect().width); hz = round(max(48, M.precio * e, meta ? z.getBoundingClientRect().height : 0)); }
    return max(wq, wz && wz + (cabe ? 44 : 0) * e);
  };
  let ancho = mide();
  if (junto && ancho > sitio && e > 0.94) { e = max(0.94, e * (sitio / ancho)); ancho = mide(); }
  if (!cabe && !dos) { sueltaLetrero(); puesto.clave = clave; return null; }
  // Al lado de la barra si cabe; si no, encima de ella, a la derecha.
  const borde = dos || echado ? 26 : 8, x = round(junto ? barra.right + max(16, (derecha - ancho) * 0.3) + ancho / 2 : prado ? prado.x - ancho / 2 : W - ancho / 2 - borde);
  const y = round(junto || !flota ? H - (dos ? 6 * e : 7) : techo - (dos ? 4 : 2)), pie = round(M.pie * e);
  /** @type {number[][]} */
  const tablas = [], dice = [];
  let alto = pie, /** @type {number[]} */ farol;
  const pon = (/** @type {HTMLElement} */ n, /** @type {number} */ cx, /** @type {number} */ w, /** @type {number} */ h) => {
    Object.assign(n.style, { left: `${round(x + cx - w / 2)}px`, top: `${y - alto - h}px`, width: `${w}px`, height: `${h}px`, transform: '' });
    tablas.push([cx, alto + h / 2, w, h]);
    alto += h;
  };
  if (cabe) pon(b, 0, wq, hq);
  farol = [0, alto + round((dos ? 9 : 7) * e)];
  if (dos) {
    // La del precio se corre a la izquierda, y del lado que deja cuelga el farolito.
    const cx = cabe ? round((wz - ancho) / 2 + 4 * e) : 0, orilla = cx + wz / 2;
    if (cabe) alto += round(M.hueco * e);
    const de = alto;
    pon(z, cx, wz, hz);
    farol = cabe ? [round(orilla + (ancho / 2 - orilla) / 2 + e), round(de + 3 * e), round(orilla)] : [0, alto + round(9 * e)];
  }
  const aqui = $('montana').getBoundingClientRect(), x0 = aqui.left + x, y0 = aqui.top + y;
  if (cabe) dice.push(...renglones(b.querySelector('b'), x0, y0));
  if (dos) {
    const m = z.querySelector('.cot-moneda').getBoundingClientRect();
    if (/\d/.test(precio)) dice.push(['moneda', round(m.left + m.width / 2 - x0), round(y0 - m.top - m.height / 2), round(m.width), getComputedStyle(z).fontFamily], ...renglones($('precio'), x0, y0));
  }
  const X = tablas.flatMap(([a, , w]) => [x + a - w / 2, x + a + w / 2]);
  puesto = { clave, sitio: { x, y, caja: [min(...X), y - max(alto, farol[1]), max(...X), y], forma: { k: M.k * e, tablas, alto: farol.length > 2 ? alto - 6 : farol[1], farol, dice } } };
  pide = [W, H, prado];
  return puesto.sitio;
}
/** Con qué medidas se puso la última vez. @type {[number, number, { x: number } | null] | null} */
let pide = null;
/** Llegó el precio, o cambió de estado: si las tablas ya no miden lo mismo, se hacen otras. */
function repasa() {
  if (!pide || !puesto.clave) return;
  const antes = puesto.clave;
  colocaLetrero(...pide);
  if (puesto.clave !== antes) alCambiar.avisa();
}
document.fonts.ready.then(repasa);
const alPrecio = new MutationObserver(repasa);
for (const id of ['precio', 'precio-meta']) alPrecio.observe($(id), { childList: true, characterData: true, subtree: true, attributeFilter: ['hidden'] });
