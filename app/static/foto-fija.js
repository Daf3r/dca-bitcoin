// (656) Un mapa que no es el de siempre, donde no hay valle en 3D («Esenciales», «Ninguno», ahorro de datos o sin tarjeta gráfica): su foto a la hora que es, que es la misma con
// la que se espera al 3D, y encima lo que es de cada libro: «Tú» en su sitio del camino, el camino encendido hasta él, las cifras y los botones. El valle de
// siempre se queda con su dibujo. Se enciende con `html[data-fija]` (efectos.js y tresd.js); las medidas de la foto, en foto-camino.js, que cada mapa tiene la suya.
import { $, R, S } from './estado.js';
import { altitud, escalaMontana } from './lib.js';
import { osito } from './ositos.js';
import { CAMINO } from './foto-camino.js';
import { MAPA } from './mapa.js';
import { colocaLetrero } from './letrero.js';
import { margen, rotulero } from './rotulos-3d.js';

const raiz = document.documentElement, ANCHA = matchMedia('(min-aspect-ratio: 107/100)'), PASO = 4;
/** De dónde a dónde va la cara de quien atiende el puesto y de quien está a su lado, en la foto de pie, donde el letrero se la taparía. (692) */
const CARAS = { reino: [0.796, 0.82], remiendo: [0.8, 0.822], tortuga: [0.792, 0.825], islas: [0.79, 0.822] };
/** El punto que queda entre dos, según `k`. */
const entre = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k);

/**
 * Pone la foto en `host` y devuelve cómo mover lo de encima. La foto cubre el hueco como `cover`; si le sobra alto, se corre para que la cima quede bajo los textos.
 * @param {HTMLElement} host @param {{ techo: () => number }} op `techo`: hasta dónde llegan los textos de arriba, en px
 */
export function fotoFija(host, { techo }) {
  const luz = Object.assign(document.createElement('i'), { className: 'ff-luz' }), yo = Object.assign(document.createElement('i'), { className: 'ff-yo', innerHTML: osito('mochila', { tam: 100 }) });
  for (const n of [luz, yo]) n.setAttribute('aria-hidden', 'true');
  host.after(luz, yo);
  let caja = [0, 0, 1, 1], cual = CAMINO.ancha, campos = 3, alt = 0, prendio = 0, bajaCima = 0;
  const px = ([x, y]) => [caja[0] + (x / 1000) * caja[2], caja[1] + (y / 1000) * caja[3]], ancho = (k) => (k / 1000) * caja[2];
  /** A qué metro del camino va una altitud. Al cruzar una puerta el camino da un brinco: ahí se queda a un lado o al otro. */
  const metro = (a) => {
    const l = cual.metros[3 - campos], v = Math.min(1, Math.max(0, a)) * 60, i = Math.min(59, Math.floor(v)), brinco = l[i + 1] - l[i] > 9;
    return brinco ? l[Math.round(v)] : l[i] + (l[i + 1] - l[i]) * (v - i);
  };
  const enMetro = (s) => { const v = Math.min(cual.camino.length - 1.001, s / PASO), i = Math.floor(v); return entre(cual.camino[i], cual.camino[i + 1], v - i); };
  /** La caja de la foto y su recorte. */
  function mide() {
    const W = host.clientWidth, H = host.clientHeight;
    cual = ANCHA.matches ? CAMINO.ancha : CAMINO.alta;
    const cara = W < 600 && cual === CAMINO.alta ? CARAS[MAPA.id] : null;
    // En «Todo junto» la tabla deja libre el botón de Anotar. Su alto cambia con la letra y el nombre del lugar.
    // Si al subir la foto hasta el borde aún tapa una cara, ampliarla lo mínimo para dejar esa franja debajo.
    const tabla = cara && host.id === 'montana' && !raiz.hasAttribute('data-pestanas') ? colocaLetrero(W, H) : null;
    // (903) En las islas «Tú» anda casi arriba: subir la foto lo metería en el saldo. Allí la cara queda debajo de la tabla, no encima.
    const debajo = MAPA.id === 'islas', al = tabla && !debajo && tabla.bajoTabla == null ? Math.max(H, (H - tabla.caja[1]) / (1 - cara[1])) : H;
    let k = Math.max(W / cual.an, al / cual.al), w = cual.an * k, h = cual.al * k;
    // La cima, justo debajo de los textos; y nunca se ve el borde de la foto, ni arriba ni abajo. En lo más angosto, algo más pegada: abajo, el letrero le tapaba la cara a un vecino. (698)
    const cima = (cual.puntos.bcima[1] / 1000) * h, tope = techo();
    let y = Math.max(H - h, Math.min(0, tope - cima) - (W < 360 && MAPA.id === 'reino' ? 18 : 0));
    /** Amplía lo justo para que la cara baje hasta ahí con la foto pegada arriba. */
    const amplia = (hasta) => { k *= hasta / (cara[0] * h); w = cual.an * k; h = cual.al * k; y = 0; };
    if (tabla) {
      const [, centro, , alto] = tabla.forma.tablas[0], pie = tabla.y - centro + alto / 2;
      // Al ensanchar la ventana la plaza sale por abajo. Si la cara ya queda fuera, conservar la vista de la cima.
      if (debajo) {
        if (y + cara[1] * h > tabla.caja[1] && y + cara[0] * h < pie + 2) { y = pie + 2 - cara[0] * h; if (y > 0) amplia(pie + 2); }
      } else if (tabla.bajoTabla != null) y = Math.min(0, tabla.bajoTabla - cara[1] * h);
      else if (W <= H * 0.54 || y + cara[0] * h < pie) y = Math.max(H - h, Math.min(y, tabla.caja[1] - cara[1] * h));
    } else if (cara && MAPA.id !== 'reino') {
      // Si su cara queda a la altura del letrero, la foto sube un poco; y si no basta, que es en un teléfono bajito, donde la plaza ya no se ve, baja hasta dejarlos detrás de la barra.
      const barra = H - (raiz.hasAttribute('data-pestanas') ? innerHeight - $('pestanas').getBoundingClientRect().top : W < 360 ? 70 : 80) - 3, sobra = y + cara[1] * h - (barra - 49);
      if (sobra > 0 && y + cara[0] * h < barra) y = sobra < 8 ? Math.max(H - h, y - sobra) : Math.min(0, barra - cara[0] * h);
      // (903) Ni bajándola del todo: se amplía lo justo, un 3 % en las islas a 320×640.
      if (sobra >= 8 && y === 0 && cara[0] * h < barra) amplia(barra);
    }
    caja = [(W - w) / 2, y, w, h];
    // (782) Si el saldo gana un renglón, bajar la foto taparía al globero. Bajan juntos la cifra y su botón.
    // `margen` deja 34 px tras el saldo. Con 18 hasta el centro de la cifra aún quedan 4 por encima de la letra más grande.
    // (903) Y el botón, que mide 48, entero por debajo: en las islas va a la misma altura que su cifra.
    bajaCima = cual === CAMINO.alta ? Math.max(0, tope - 16 - px(cual.puntos.cima)[1], tope - 9 - px(cual.puntos.bcima)[1]) : 0;
    const pos = `${caja[0].toFixed(1)}px ${caja[1].toFixed(1)}px`, talla = `${w.toFixed(1)}px ${h.toFixed(1)}px`;
    Object.assign(host.style, { backgroundPosition: pos, backgroundSize: talla });
    Object.assign(luz.style, { left: `${caja[0].toFixed(1)}px`, top: `${caja[1].toFixed(1)}px`, width: `${w.toFixed(1)}px`, height: `${h.toFixed(1)}px` });
    pon();
  }
  /** «Tú» (8.2 metros de la punta del sombrero al suelo, como en 3D) y el camino encendido hasta sus pies; `enciende`, ya mismo. Una pieza por tramo, todas giradas hacia el mismo lado: donde se solapan, suman (como en arte-ruta.js). */
  function pon(enciende = true) {
    const s = metro(alt), [x, y, k] = enMetro(s), [a, b] = px([x, y]), alto = ancho(k) * 8.2, piezas = [], P = ([u, v]) => `${(u / 10).toFixed(1)}% ${(v / 10).toFixed(1)}%`, al = cual.an / cual.al;
    yo.style.transform = `translate(${(a - alto / 2).toFixed(1)}px, ${(b - alto * 0.97).toFixed(1)}px) scale(${(alto / 100).toFixed(3)})`;
    // Andando, las luces se van encendiendo a su paso: unas pocas veces por segundo.
    if (!enciende && performance.now() - prendio < 240) return;
    prendio = performance.now();
    const ida = [...cual.camino.slice(0, Math.ceil(s / PASO)), [x, y, k]];
    for (let i = 1; i < ida.length; i++) {
      const [x0, y0, k0] = ida[i - 1], [x1, y1] = ida[i], dx = x1 - x0, dy = (y1 - y0) / al, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, r = k0 * 4.2, e = i < ida.length - 1 ? r * 0.7 : 0;
      const q = (u, v, lado) => P([u - uy * r * lado, v + ux * r * lado * al]), c = [x0 - ux * r * 0.7, y0 - uy * r * 0.7 * al], d = [x1 + ux * e, y1 + uy * e * al];
      piezas.push(`M${[q(...c, 1), q(...d, 1), q(...d, -1), q(...c, -1)].join('L')}Z`);
    }
    // Las banderas de los campamentos a los que ya se llegó.
    ['b100k', 'b1M'].forEach((b1, i) => {
      if (alt < (i + 1 - (3 - campos)) / campos - 1e-6 || i < 3 - campos) return;
      const [u, v] = cual.puntos[b1], r = k * 9;
      piezas.push(`M${[[u - r, v - r * al], [u + r, v - r * al], [u + r, v + r * al], [u - r, v + r * al]].map(P).join('L')}Z`);
    });
    luz.style.clipPath = piezas.length ? recorte(piezas) : 'inset(100%)';
  }
  /** `clip-path` no tiene varios polígonos a la vez: se unen en uno, volviendo siempre a la primera esquina. */
  const recorte = (piezas) => { const l = piezas.map((p) => p.slice(1, -1).split('L')), [o] = l[0]; return `polygon(nonzero, ${l.flatMap((q) => [o, ...q, q[0], o]).join(', ')})`; };
  /** Lo mismo que sabe decir el valle en 3D, para rotulos-3d.js. */
  const valle = {
    enPortada: true, suelto: true, plantaPoste() {},
    proyecta: (q) => {
      if (q !== 'tu' && q !== 'punto') {
        const c = cual.puntos[q], [x, y] = px(c);
        return [x, y + (q === 'cima' || q === 'bcima' ? bajaCima : 0), ...c.slice(2)]; // el tercero, de qué lado va la cifra (662)
      }
      const [x, y, k] = enMetro(metro(alt)), [a, b] = px([x, y]);
      return q === 'tu' ? [a + ancho(k) * 3.7, b - ancho(k) * 3.1] : [a, b];
    },
    enAltitud: (q, dx = 0, dy = 0) => { const [x, y, k] = enMetro(metro(q)), [a, b] = px([x, y]); return [a + ancho(k) * dx, b - ancho(k) * dy]; },
    caja: (q) => { const c = q === 'osos' ? cual.osos[0] : cual[q]; return [...px(c.slice(0, 2)), ...px(c.slice(2))]; },
    cajasOsos: () => cual.osos.map((c) => [...px(c.slice(0, 2)), ...px(c.slice(2))]),
  };
  mide();
  return {
    valle, mide,
    /** @param {number} a la altitud, de 0 a 1 @param {number} [n] cuántos campamentos se ven */
    pon: (a, n = campos, enciende = true) => { alt = a; campos = n; pon(enciende); },
    quita: () => { luz.remove(); yo.remove(); host.style.backgroundPosition = host.style.backgroundSize = ''; },
  };
}

// ── La portada ──
const host = $('montana');
let foto = null, capa, rot, camina = 0;
const fija = () => raiz.hasAttribute('data-fija');
function pinta({ detail: desde } = { detail: R.sats }) {
  if (!fija() || !S.cargado) { if (foto) quita(); return; }
  const esc = escalaMontana(R.sats, 3), va = altitud(R.sats, esc);
  if (!foto) {
    foto = fotoFija(host, { techo: () => margen()[0] });
    capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos' });
    capa.setAttribute('aria-hidden', 'true');
    host.after(capa);
    rot = rotulero(capa, () => foto.valle);
  }
  rot.rotulos(esc);
  cancelAnimationFrame(camina);
  camina = 0;
  // El rótulo de «Tú» busca su lado una vez, donde va a llegar, y sube con él ya puesto ahí: buscándolo en cada cuadro del camino, parpadeaba hasta arriba.
  const coloca = (a, llego = true) => { foto.pon(a, esc.campos.length, llego); if (llego) rot.otraVez(); rot.coloca(llego); };
  const de = altitud(desde ?? R.sats, esc);
  if (de === va || raiz.dataset.efectos === 'ninguno' || document.hidden) { coloca(va); return; }
  coloca(va);
  foto.pon(de, esc.campos.length);
  rot.coloca(false);
  let t0 = 0;
  const paso = (t) => { t0 ||= t; const k = Math.min(1, (t - t0) / 1600); coloca(k === 1 ? va : de + (va - de) * (k * k * (3 - 2 * k)), k === 1); camina = k < 1 ? requestAnimationFrame(paso) : 0; };
  camina = requestAnimationFrame(paso);
}
function quita() {
  cancelAnimationFrame(camina);
  camina = 0;
  foto.quita();
  capa.remove();
  foto = capa = rot = null;
}
document.addEventListener('libro:montana', pinta);
new MutationObserver(() => pinta()).observe(raiz, { attributeFilter: ['data-fija'] });
// La barra, el saldo y sus letras terminan de acomodarse después: lo que se mide con ellos, otra vez.
const acomoda = () => { if (foto) { foto.mide(); rot.otraVez(); rot.coloca(!camina); } }, mira = new ResizeObserver(acomoda);
for (const n of [host, $('pestanas'), $('m-parada'), host.parentElement.querySelector(':scope > .saldo')]) mira.observe(n);
document.fonts.ready.then(acomoda);
pinta();
