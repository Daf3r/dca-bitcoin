// (697) El letrero del prado, en la portada: un poste con sus tablas. En el monitor, dos: el precio y la próxima parada; en los demás, la parada, y el precio va arriba a la derecha. Cada
// tabla se toca: la del precio abre su ventana (precio.js); la de la parada, el lago (orilla-viva.js). Aquí se decide dónde va y cuánto mide, a partir de lo que ocupan las letras, y es lo
// mismo con el valle en 3D (valle3d/fuente/letrero-prado.js lo planta), con su foto y en el dibujo: al pasar de uno a otro no se mueve nada.
import { $, R, rutaCercana } from './estado.js';
import { ponerLetrero } from './arte-paradas.js';

const raiz = document.documentElement, ALTA = matchMedia('(min-height: 560px)'), { ceil, floor, max, min, round } = Math;
const acota = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c) => min(max(a, b), c);
/** Lo que miden las cosas del poste en píxeles, para la escala 1: `k`, lo que ocupa un metro de su piel; `pie`, el poste que se ve por debajo; `letras`, el nombre, lo que falta y el precio. */
const MONITOR = { k: 28, pie: 17, hueco: 6, tabla: 51, precio: 40, aire: 28, letras: [18, 15, 20] };
const TELEFONO = { k: 15, pie: 3, hueco: 0, tabla: 44, precio: 0, aire: 22, letras: [15, 13, 0] };
const ACOSTADO = { ...TELEFONO, k: 12, pie: 11, tabla: 40, aire: 18, letras: [14, 13, 0] };

/** @typedef {{ x: number, y: number, caja: number[], bajoTabla: number | null, forma: { k: number, tablas: number[][], alto: number, farol: number[], dice: any[][] } }} Sitio */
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
  return l.map(({ t, b }) => [t, round(b.left + b.width / 2 - x0), round(y0 - b.top - b.height / 2), round(Number.parseFloat(letra.fontSize) * 10) / 10, letra.fontFamily, b.width]);
}
/** Lo que ocupa el texto de `n`, sin lo que le sobra a su caja. */
const ancho1 = (/** @type {HTMLElement} */ n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().width; };

// ── (698) Sin 3D, y mientras llega: el mismo letrero, armado con sus fotos ──
/** La lámina `letrero-prado-<luz>.webp` y sus piezas: [x, y, ancho, alto] en ella y, desde el pie del poste, su orilla izquierda y la de abajo. La hace valle3d/letrero-prado.py. */
const LAMINA = { an: 432, al: 398, pie: [0, 352, 184, 46, -92, -8], palo: [188, 352, 52, 18, -26, 42], remate: [188, 374, 52, 16, -26, 269], cuelga: [316, 115, 76, 92, 95, 188], encima: [376, 207, 48, 85, -24, 336] };
/** Las tablas: su sitio en la lámina, lo que les sobra alrededor (abajo y arriba; a los lados, 6), y de dónde a dónde se estiran sin que se note. */
const TABLAS = { parada: [0, 0, 432, 111, 3, 6, 44, 150], precio: [0, 115, 312, 88, 3, 5, 44, 120], sola: [0, 207, 372, 141, 3, 6, 44, 140] };
function arma(/** @type {Sitio} */ { x, y, forma: { k, tablas, farol } }, /** @type {boolean} */ dos) {
  const caja = $('letrero'), G = k / 56, C = k / 45, /** @type {number[][]} */ l = []; // las del monitor se retrataron a 56 px por metro; las del teléfono, a 45
  const pon = (/** @type {number[]} */ [sx, sy, sw, sh], /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ w, /** @type {number} */ h) => l.push([a, -b - h, w, h, (LAMINA.an * w) / sw, (LAMINA.al * h) / sh, (-sx * w) / sw, (-sy * h) / sh]);
  const suelta = (/** @type {number[]} */ q, /** @type {number} */ e, dx = 0, dy = 0) => pon(q, q[4] * e + dx, q[5] * e + dy, q[2] * e, q[3] * e);
  const tope = max(...tablas.map(([, b, , h]) => b + h / 2)), cuelga = farol.length > 2;
  pon(LAMINA.palo, -26 * G, 34 * G, 52 * G, tope - 38 * G);
  suelta(LAMINA.pie, G);
  if (dos) suelta(LAMINA.remate, G, 0, tope - 268 * G);
  tablas.forEach(([a, b, w, h], i) => {
    const [sx, sy, sw, sh, baja, sube, punta, hasta] = !dos ? TABLAS.sola : i || !cuelga && $('m-parada').hidden ? TABLAS.precio : TABLAS.parada, e = dos ? G : C, v = h / (sh - baja - sube), izq = a - w / 2 - 6 * e, c = round(punta * e), al = sh * v, de = b - h / 2 - baja * v, medio = w + 12 * e - 2 * c;
    pon([sx, sy, punta, sh], izq, de, c, al);
    pon([sx + punta, sy, hasta - punta, sh], izq + c, de, medio, al);
    pon([sx + sw - punta, sy, punta, sh], izq + c + medio, de, c, al);
  });
  if (cuelga) suelta(LAMINA.cuelga, G, farol[0] - 140 * G, farol[1] - 200 * G); else suelta(LAMINA.encima, C, farol[0], farol[1] - 351 * C);
  while (caja.children.length < l.length) caja.append(document.createElement('i'));
  [...caja.children].forEach((n, i) => {
    const q = l[i], [a, b, w, h, an, al, u, v] = (q ?? []).map((m) => `${m.toFixed(2)}px`);
    /** @type {HTMLElement} */ (n).hidden = !q;
    if (q) Object.assign(/** @type {HTMLElement} */ (n).style, { left: a, top: b, width: w, height: h, backgroundSize: `${an} ${al}`, backgroundPosition: `${u} ${v}` });
  });
  Object.assign(caja.style, { left: `${x}px`, top: `${y}px`, display: 'block' });
  for (const [q, v] of [['--fx', farol[0]], ['--fy', -farol[1] - 0.42 * k], ['--fr', 1.7 * k]]) caja.style.setProperty(String(q), `${Number(v).toFixed(1)}px`);
}

/** Lo quita: la tele, o un libro que aún no tiene parada en un teléfono. */
export function sueltaLetrero() {
  for (const n of [$('m-parada'), $('cotizacion')]) for (const q of ['left', 'top', 'width', 'height', 'transform', '--lt-n', '--lt-s', '--lt-p', '--lt-a', '--lt-m']) n.style.removeProperty(q);
  $('cotizacion').removeAttribute('data-tabla');
  $('letrero').style.display = '';
  for (const n of [$('m-parada'), $('cotizacion')]) n.removeAttribute('data-lejos');
  puesto = { clave: '', sitio: null };
}

/**
 * Lo pone en su sitio, si algo cambió. `W` y `H`, lo que mide la escena. En el paisaje dibujado: `prado`, hasta dónde llega por la derecha, y `lago`, la laguna, con lo que se toca.
 * @param {number} W @param {number} H @param {{ x: number } | null} [prado] @param {{ x0: number, x1: number, y0: number, y1: number } | null} [lago] @returns {Sitio | null}
 */
export function colocaLetrero(W, H, prado = null, lago = null) {
  const b = $('m-parada'), z = $('cotizacion');
  ponerLetrero(b, rutaCercana().paradas[0], R.sats);
  if (raiz.hasAttribute('data-tv')) { sueltaLetrero(); return null; }
  // El precio baja al letrero donde cabe al lado de la barra; más angosto, o en «Todo junto», que no la lleva, taparía a quien pesca.
  const dos = W >= 1260 && ALTA.matches && raiz.hasAttribute('data-pestanas'), echado = !dos && H < 520 && W > H, arriba = $('montana').getBoundingClientRect().top, dock = $('pestanas').getBoundingClientRect(), barra = $('barra').getBoundingClientRect(), anotar = $('anotar').getBoundingClientRect(), letra = Number.parseFloat(getComputedStyle(raiz).fontSize) / 16;
  const precio = $('precio').textContent ?? '', meta = $('precio-meta').hidden ? '' : $('precio-meta').textContent;
  const banderas = lago ? [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#m-banderas > .m-bandera'))].map((n) => [Number.parseFloat(n.style.left), Number.parseFloat(n.style.top)]) : [];
  // En las fotos de pie más bajas, dejar pasar la cara del globero entre la tabla y Anotar.
  // Ocupa hasta un 2,4 % del alto de la foto, algo más del 5 % de su ancho.
  const foto = raiz.hasAttribute('data-fija') && !raiz.hasAttribute('data-pestanas') && W < 600;
  const hueco = foto && W > H * 0.54 && W < H * 0.65 ? ceil(W * 0.053) + 6 : 0;
  const clave = [W, H, prado?.x, lago?.x0, lago?.y0, banderas.join(), dos, arriba, dock.top, dock.right, barra.right, anotar.top, letra, foto, hueco, document.fonts.status, b.hidden, b.textContent, dos && `${precio.replace(/\d/g, '0')}${meta}`].join('|');
  if (clave === puesto.clave) return puesto.sitio;
  // (786) «Todo junto» se dibuja antes de conocer el rol. Reserva los 56 px
  // de «Anotar» y su margen de 16 incluso en 320, más lo que sobresale la
  // zona de toque de la tabla cuando el botón todavía no se ve.
  const M = dos ? MONITOR : echado ? ACOSTADO : TELEFONO, cabe = !b.hidden, techo = raiz.hasAttribute('data-pestanas') ? (dock.width ? dock.top - arriba : 1e4) : !dos && W < H * 1.07 ? min(H - 80, anotar.width ? anotar.top - arriba - (foto ? 8 : 0) : 1e4) : 1e4; // en «Todo junto», de pie, lo que flota es «Anotar»
  // La barra flota sobre el prado con el valle en 3D y en su foto; en el dibujo queda debajo de la escena.
  const flota = techo < H - 4, fin = barra.width ? barra.right : dock.right, derecha = W - fin, junto = flota && dock.width > 0 && derecha >= 185, borde = dos ? 26 : echado ? 20 : W < 360 ? 4 : 8, hasta = !dos && dock.width && flota ? anotar.right - 5 : 0, sitio = junto ? derecha - 28 : dos ? 300 : echado ? 148 : W < 700 ? min(W * 0.4, W - borde - hasta) : 230;
  const grande = min(letra, dos ? 1.25 : 1.2);
  let e = dos ? acota(1.3 * min(W / 1920, H / 925), 0.94, 2.2) : W >= 700 && !echado ? (junto ? 1.3 : W < 1100 ? 1.15 : 1) : W < 360 ? 0.94 : 1, wq = 0, wz = 0, hq = 0, hz = 0;
  z.toggleAttribute('data-tabla', dos);
  if (!dos) for (const q of ['left', 'top', 'width', 'height', 'transform']) z.style.removeProperty(q);
  const orla = () => ((W < 360 ? 14 : M.aire) + (dos ? 22 : 0)) * e; // lo que la tabla pone a los lados de las letras
  const letras = (/** @type {number} */ chica) => { const [n, q, p] = M.letras.map((v) => v * e * grande); for (const o of [b, z]) for (const [k, v] of [['--lt-n', n * chica], ['--lt-s', max(13, q)], ['--lt-p', p]]) o.style.setProperty(String(k), `${Number(v).toFixed(1)}px`); };
  const mide = () => {
    b.style.width = b.style.height = '';
    b.style.setProperty('--lt-a', 'none');
    letras(1);
    if (cabe) {
      // El nombre, en un renglón: si no cabe por poco, con la letra algo más chica; si no, en dos.
      const t = /** @type {HTMLElement} */ (b.children[0]), n = /** @type {HTMLElement} */ (t.querySelector('b')), falta = /** @type {HTMLElement} */ (t.querySelector('small')), libre = max(sitio - orla(), ancho1(falta)), k = libre / ancho1(n);
      if (k < 1) letras(max(0.88, min(1, 13.2 / (M.letras[0] * e * grande)), k));
      if (k < 0.88) {
        // En dos, la tabla se ciñe al renglón más largo: lo que sobra a los lados taparía el prado.
        b.style.setProperty('--lt-a', `${floor(libre)}px`);
        b.style.setProperty('--lt-a', `${ceil(max(ancho1(falta), ...renglones(n, 0, 0).map((l) => l[5]))) + 1}px`);
      }
      const r = t.getBoundingClientRect();
      wq = ceil(r.width + orla());
      hq = round(max(M.tabla * e, r.height + (dos ? 10 : W < 360 ? 3 : 5) * e));
    }
    if (dos) { z.style.setProperty('--lt-m', `${round(acota(sitio - (44 + M.letras[2] * 1.5) * e, 96, 132 * e * grande))}px`); z.style.width = 'max-content'; z.style.height = 'auto'; wz = ceil(z.getBoundingClientRect().width); hz = round(max(48, M.precio * e, meta ? z.getBoundingClientRect().height + 4 * e : 0)); }
    return max(wq, wz && wz + (cabe ? 44 : 0) * e);
  };
  let ancho = mide();
  // Al lado de la barra, con la letra grande, la tabla crece hasta donde hay sitio: las letras nunca quedan menores que las de siempre.
  if (junto && ancho > sitio && e > 0.94 / grande) { e = max(0.94 / grande, e * (sitio / ancho)); ancho = mide(); }
  if (!cabe && !dos) { sueltaLetrero(); puesto.clave = clave; return null; }
  // Al lado de la barra si cabe; si no, encima de ella, a la derecha.
  let medio = floor(junto ? fin + max(16, (derecha - ancho) * 0.3) + ancho / 2 : prado ? prado.x - ancho / 2 : W - ancho / 2 - borde); // hacia la izquierda: con un ancho impar se salía un píxel
  // A un lado de la tabla para no cruzarle la cara al globero o, en un monitor angosto, a quien pesca.
  const lado = hueco || (!dos && !junto && !prado && W >= 1100) ? round(ancho * 0.28) : 0;
  // De pie va por encima de la barra, y el poste baja por detrás de ella hasta el borde de la pantalla: así queda delante de todo y nadie se le cruza.
  // En «Todo junto», a lo ancho, el pie queda más abajo que la orilla de la escena: más cerca de la cámara, ninguna mata ni piedra le tapa la tabla.
  const hondo = !dos && !prado && W >= 1100 && !raiz.hasAttribute('data-pestanas') ? 56 : 0;
  let y = round(H + hondo - (dos ? 6 * e : 7)), pie = junto || !flota ? round((junto && !dos ? 14 : M.pie) * e) + hondo : round(y - (medio - ancho / 2 < hasta ? min(techo, anotar.top - arriba + 1) : techo) + 3); // si no cabe entre «Anotar» y el borde, más arriba
  pie += hueco;
  // En el dibujo, si taparía la laguna, o el comienzo del camino con el teléfono acostado, se planta en la otra orilla.
  let enfrente = false;
  if (lago && (echado || (medio + ancho / 2 > lago.x0 && medio - ancho / 2 < lago.x1 && y - pie > lago.y0 && y - pie - hq < lago.y1))) {
    const alla = round(lago.y0) - 1, orillas = [min(lago.x1, W - borde), W - borde];
    const pisa = (/** @type {number} */ d, /** @type {number} */ abajo) => banderas.filter(([a, b]) => a < d && a + 48 > floor(d - ancho / 2) - ancho / 2 && b < abajo && b + 48 > abajo - hq);
    // Sin pisar lo que se toca de un campamento: si ahí hay una bandera, pegado al borde; y con el teléfono acostado, donde abajo lo taparía la barra, por encima de ella con el poste más largo. Si no, se queda abajo.
    let abajo = alla - round(9 * e), hasta = orillas.find((d) => !pisa(d, abajo).length);
    if (!hasta && echado) {
      const alto = floor(min(...pisa(W - borde, abajo).map(([, b]) => b))) - 2;
      if (alla - alto < 60 * e && !pisa(W - 8, alto).length) { abajo = alto; hasta = W - 8; }
    }
    if (hasta) { enfrente = true; y = alla; pie = alla - abajo; medio = floor(hasta - ancho / 2); }
  }
  const x = medio + lado;
  /** @type {number[][]} */
  const tablas = [], dice = [];
  let alto = pie, /** @type {number[]} */ farol;
  const pon = (/** @type {HTMLElement} */ n, /** @type {number} */ cx, /** @type {number} */ w, /** @type {number} */ h) => {
    Object.assign(n.style, { left: `${round(x + cx - w / 2)}px`, top: `${y - alto - h}px`, width: `${w}px`, height: `${h}px`, transform: '' });
    tablas.push([cx, alto + h / 2, w, h]);
    alto += h;
  };
  if (cabe) pon(b, -lado, wq, hq);
  let tope = alto; // hasta dónde llegan las tablas: lo que se toca; el farolito, encima, no estorba a nadie
  farol = [0, alto + round((dos ? 9 : 7) * e)];
  if (dos) {
    // La del precio se corre a la izquierda, y del lado que deja cuelga el farolito.
    const cx = cabe ? round((wz - ancho) / 2 + 4 * e) : 0, orilla = cx + wz / 2;
    if (cabe) alto += round(M.hueco * e);
    const de = alto;
    pon(z, cx, wz, hz);
    tope = alto;
    farol = cabe ? [round(orilla + (ancho / 2 - orilla) / 2 + e), round(de + 3 * e), round(orilla)] : [0, alto + round(9 * e)];
  }
  const aqui = $('montana').getBoundingClientRect(), x0 = aqui.left + x, y0 = aqui.top + y;
  if (cabe) dice.push(...renglones(b.querySelector('b'), x0, y0));
  if (dos) {
    const m = z.querySelector('.cot-moneda').getBoundingClientRect();
    if (/\d/.test(precio)) dice.push(['moneda', round(m.left + m.width / 2 - x0), round(y0 - m.top - m.height / 2), round(m.width), getComputedStyle(z).fontFamily], ...renglones($('precio'), x0, y0));
  }
  const X = tablas.flatMap(([a, , w]) => [x + a - w / 2, x + a + w / 2]);
  // El agua se toca hasta donde comienza también la parte transparente de la tabla.
  const margen = lago && cabe && !raiz.hasAttribute('data-pestanas') && flota
    ? max(2, ceil((Number.parseFloat(getComputedStyle(raiz).getPropertyValue('--toque')) - hq) / 2)) : 2;
  puesto = { clave, sitio: { x, y, caja: [min(...X), y - tope - margen, max(...X), y], bajoTabla: hueco ? techo + 4 : null, forma: { k: M.k * e, tablas, alto: farol.length > 2 ? alto - 6 : farol[1], farol, dice } } };
  arma(puesto.sitio, dos);
  // Con el tabulador se va de arriba abajo: la laguna, detrás del letrero si él está en la otra orilla.
  const agua = $('m-agua'), antes = Boolean(agua.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (enfrente === antes && agua !== document.activeElement) { if (enfrente) b.after(agua); else $('m-salto').before(agua); }
  pide = [W, H, prado, lago];
  return puesto.sitio;
}
/** Con qué medidas se puso la última vez. @type {Parameters<typeof colocaLetrero> | null} */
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
