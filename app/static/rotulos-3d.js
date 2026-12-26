// (438, 656) Lo que va encima del valle en la portada: las cifras de los campamentos, «Tú», la etapa que sigue, y dónde quedan los botones (las banderas,
// la plaza y el letrero del prado). Con el valle en 3D los coloca paisaje-3d.js en cada cuadro; con la foto del reino, foto-fija.js, una vez.
import { $, R, rutaCercana, vozLibro } from './estado.js';
import { enDock } from './pestanas.js';
import { ponerLetrero } from './arte-paradas.js';
import { altitud, nombreHito } from './lib.js';
import { CORTO, MEDIO, sinMovimiento } from './movimiento.js';

const raiz = document.documentElement, host = $('montana'), escena = host.parentElement;
/** Las etapas grandes del camino. */
export const marcas = (esc) => esc.campos.flatMap((m) => [m / 4, m / 2]).filter((m) => m > esc.base);
export const lleva = (n, [x, y], ax) => { n.style.transform = `translate(${ax}, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
const rotulo = (k, texto, clase = '') => {
  const b = Object.assign(document.createElement('b'), { className: clase, textContent: texto });
  b.dataset.k = k;
  return b;
};
const caja = (n, [a, b, c, d], minimo = 48) => {
  const w = Math.max(minimo, c - a), h = Math.max(minimo, d - b), x = (a + c - w) / 2, y = (b + d - h) / 2;
  Object.assign(n.style, { left: `${x.toFixed(0)}px`, top: `${y.toFixed(0)}px`, width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
};
/** Lo que queda de la zona de la plaza sin la del letrero: a la izquierda del poste y por encima de las letras, o por encima de los dos. */
function sinElLetrero([x0, y0, x1, y1], l) {
  if (!l) return [x0, y0, x1, y1];
  const abajo = Math.min(y1, l.letras), lado = Math.min(x1, l.poste[0] - 2), encima = Math.min(y1, l.alto - 2);
  const [a, b] = (lado - x0) * (abajo - y0) >= (x1 - x0) * (encima - y0) ? [lado, abajo] : [x1, encima];
  return [x0, Math.min(y0, b - 48), a, b];
}
/** Vuelve a ser el del paisaje dibujado, que lo coloca montana.js. */
export function sueltaLetrero() {
  const b = $('m-parada');
  for (const n of [b, ...b.children]) n.removeAttribute('style');
  b.removeAttribute('data-al-pie');
}
const ALTA = matchMedia('(min-height: 560px)'); // lo mismo que pide el CSS para que la escena llegue abajo
/** Con la barra flotando sobre el prado, lo que ella tapa no cuenta para encuadrar. También mientras se espera (499): la escena ya mide lo mismo
 * y nadie volvería a medir al llegar el valle. En «Todo junto», en vertical, no hay barra: ahí flota «Anotar» y la escena se desvanece en la página. */
export const pie = () => (!(raiz.hasAttribute('data-tresd') || raiz.hasAttribute('data-espera3d')) || !ALTA.matches ? 0 : enDock() ? $('pestanas').offsetHeight + 22 : juntoDePie() ? 94 : 0);
const juntoDePie = () => !raiz.hasAttribute('data-pestanas') && !raiz.hasAttribute('data-tv') && host.clientWidth < host.clientHeight * 1.07;
/** Lo que dejan libre los textos de arriba y de abajo. */
export function margen() {
  const suelo = host.getBoundingClientRect(), n = escena.querySelector(':scope > .saldo'), saldo = n.getBoundingClientRect();
  // En la orilla el saldo está más arriba (519): aquí cuenta el sitio que tiene en la portada.
  return [saldo.bottom - new DOMMatrixReadOnly(getComputedStyle(n).transform).m42 - suelo.top + 34, 26];
}

/**
 * @param {HTMLElement} capa donde van las cifras
 * @param {() => any} elValle quien sabe dónde queda cada cosa en la pantalla: el valle en 3D o su foto (`proyecta`, `enAltitud`, `caja`, `cajasOsos`)
 * @param {Element[]} mas lo que también vive en la capa y no se toca
 */
export function rotulero(capa, elValle, mas = []) {
  let valle, cuadro = 0;
  /** Los campamentos que se ven, de abajo arriba: el valor y su refugio. @type {{ m: number, k: string }[]} */
  let campos = [];
  /** Los pone de nuevo: la escala de la montaña cambió, o el saldo. @param {{ campos: number[], base: number, cima: number }} esc */
  function rotulos(esc) {
    const k = ['c100k', 'c1M', 'cima'].slice(-esc.campos.length);
    campos = esc.campos.map((m, i) => ({ m, k: k[i] }));
    // De las etapas grandes del camino se nombra la próxima, si no es un campamento.
    const etapa = marcas(esc).find((m) => m > R.sats);
    capa.replaceChildren(...campos.map((c) => rotulo(c.k, nombreHito(c.m), c.k === 'cima' ? 'v3-cima' : '')), rotulo('tu', vozLibro() ? 'Vamos aquí' : 'Tú', 'v3-tu'));
    if (etapa && altitud(etapa, esc) - altitud(R.sats, esc) > 0.035) capa.append(Object.assign(rotulo('etapa', nombreHito(etapa), 'v3-etapa'), { value: altitud(etapa, esc) }));
    capa.append(...mas);
  }
  /** El letrero de «Tú»: a su derecha (0), a su izquierda (1), bajo sus pies (2), ahí mismo, más a la derecha (3), (663) abajo y aparte (4), o (669) encima de su cabeza (5). Cerca de la cumbre, a la
   * derecha taparía a los osos; en el reino, a los vecinos. */
  function sitioTu(i) {
    const [x, y] = valle.proyecta('tu'), [ox, oy] = valle.proyecta('punto');
    if (i > 4) return [[ox, oy - (oy - y) * 2.5 - 12], '-35%'];
    if (i > 3) return [[ox + 32, oy + 32], '0%'];
    return i ? i > 1 ? [[ox, oy + 17], i > 2 ? '-20%' : '-50%'] : [[2 * ox - x, y], '-100%'] : [[x, y], '0%'];
  }
  /** Dónde va una cifra, `[x, y, corrida]`: en casi todos los mapas acaba en `x`; el que la quiera centrada o que empiece ahí lo dice (662). Y de qué a qué píxel llega. */
  const deLado = (q) => q[2] ?? '-100%', tramo = (q, n) => { const x = q[0] + (n.offsetWidth * Number.parseInt(deLado(q), 10)) / 100; return [x, x + n.offsetWidth]; };
  /** (673) Se cambia de lado sin brincar: se va, y aparece en el otro. */
  function alLado(b, lado) {
    const va = lado !== undefined, estaba = b.lado !== undefined && !b.hidden, pon = () => { b.lado = lado; b.hidden = !va; };
    if (lado === b.lado || !estaba || sinMovimiento()) { pon(); return; }
    if (b.sale) return;
    b.sale = b.animate({ opacity: [1, 0] }, { duration: CORTO, fill: 'forwards' });
    b.sale.onfinish = () => { pon(); b.sale.cancel(); b.sale = null; if (va) b.animate({ opacity: [0, 1] }, { duration: MEDIO }); };
  }
  function ladoTu() {
    const b = capa.querySelector('.v3-tu'), w = b.offsetWidth, h = b.offsetHeight / 2, W = host.clientWidth, tapan = valle.cajasOsos();
    for (const c of campos) { const q = valle.proyecta(c.k), n = capa.querySelector(`[data-k="${c.k}"]`), [x0, x1] = tramo(q, n); tapan.push([x0 - 4, q[1] - n.offsetHeight / 2, x1 + 4, q[1] + n.offsetHeight / 2]); }
    // El primer sitio libre; si no hay ninguno, el que menos tape de una cara o de una cifra (669).
    const pisa = [0, 1, 2, 3, 4, 5].map((i) => {
      const [[x, y], ax] = sitioTu(i), x0 = x + (w * Number.parseInt(ax, 10)) / 100;
      if (x0 <= 6 || x0 + w >= W - 6) return Infinity;
      return tapan.reduce((n, [a, c, d, e]) => n + (Math.max(0, Math.min(x0 + w, d) - Math.max(x0, a)) * Math.max(0, Math.min(y + h, e) - Math.max(y - h, c))) / Math.max(1, (d - a) * (e - c)), 0);
    });
    alLado(b, pisa.indexOf(Math.min(...pisa)));
  }
  /** La cifra de la próxima etapa va a la derecha del camino, o a la izquierda, donde no pise a «Tú», su letrero ni otra cifra; si no cabe, no se escribe. */
  function ladoEtapa() {
    const b = capa.querySelector('.v3-etapa');
    if (!b) return;
    const oculta = b.hidden;
    b.hidden = false;
    const w = b.offsetWidth, h = b.offsetHeight, [ox, oy] = valle.proyecta('punto'), k = valle.proyecta('tu')[0] - ox, aqui = host.getBoundingClientRect(), t = capa.querySelector('.v3-tu').getBoundingClientRect();
    const tapan = [[ox - k * 1.2, oy - k * 3.1, ox + k * 1.2, oy + 4], [t.left - aqui.left - 4, t.top - aqui.top - 3, t.right - aqui.left + 4, t.bottom - aqui.top + 3]];
    for (const c of campos) { const q = valle.proyecta(c.k), n = capa.querySelector(`[data-k="${c.k}"]`), [x0, x1] = tramo(q, n); tapan.push([x0 - 6, q[1] - n.offsetHeight / 2 - 3, (q[2] ? x1 : q[0]) + k * (q[2] ? 0.3 : 1.8), q[1] + n.offsetHeight / 2 + 3]); }
    tapan.push(...valle.cajasOsos());
    b.hidden = oculta;
    alLado(b, [1, -1].find((s) => {
      const [x, y] = valle.enAltitud(b.value, s * 2.1, 0.6), x0 = s > 0 ? x : x - w;
      return x0 > 8 && x0 + w < host.clientWidth - 8 && !tapan.some(([a, c, d, e]) => x0 < d && x0 + w > a && y - h / 2 < e && y + h / 2 > c);
    }));
  }
  function botones() {
    if (!valle.enPortada) return;
    const W = host.clientWidth, H = host.clientHeight;
    for (const b of escena.querySelectorAll('.m-bandera')) {
      const c = campos.find((x) => String(x.m) === b.dataset.m);
      b.hidden = !c;
      if (!c) continue;
      const [x, y] = valle.proyecta(c.k.replace('c', 'b').replace('bima', 'bcima'));
      b.style.left = `${Math.min(Math.max(x - 24, 0), W - 48).toFixed(0)}px`;
      b.style.top = `${Math.min(Math.max(y - 24, 0), H - 48).toFixed(0)}px`;
    }
    const plaza = $('m-pueblo'), [x0, y0, x1, y1] = valle.caja('plaza');
    plaza.hidden = x1 < 60 || y0 > H - pie();
    alPie = letrero(W, H);
    caja(plaza, sinElLetrero([Math.max(0, x0), y0, Math.min(W, x1), Math.min(H, y1)], alPie));
    valle.plantaPoste();
    ladoEtapa();
  }
  /** Lo que ocupa el letrero en vertical (`letreroAlPie`), o nada. @type {{ poste: number[], alto: number, letras: number } | null} */
  let alPie = null;
  /** (520) El letrero del prado: abajo a la derecha. El poste está plantado en el valle (`plantaPoste`), en el hueco que le deja el botón; el nombre y
   * lo que falta van a su izquierda. Al lado de la barra si cabe, que ahí no tapa el claro donde está el animal que visita; si no, encima de ella. En
   * vertical, lo de `letreroAlPie`. */
  function letrero(W, H) {
    const b = $('m-parada'), parada = rutaCercana().paradas[0];
    ponerLetrero(b, parada, R.sats);
    b.removeAttribute('data-corto');
    b.toggleAttribute('data-al-pie', W < H * 1.07);
    if (W < H * 1.07) return b.hidden ? null : letreroAlPie(b, W);
    for (const n of b.children) n.removeAttribute('style');
    const ancho = W >= 1100 && ALTA.matches, alto = ancho ? Math.round(Math.min(112, H * 0.105)) : W >= 700 ? 78 : 60, barra = $('barra').getBoundingClientRect(), dock = $('pestanas').getBoundingClientRect(), arriba = host.getBoundingClientRect().top;
    Object.assign(b.style, { left: '', width: '', right: '18px', top: '', height: `${alto}px` });
    const libre = W - barra.right - 22, alLado = ancho && pie() && libre >= b.offsetWidth;
    if (alLado) b.style.right = `${Math.round(libre - b.offsetWidth + 6)}px`;
    else if (ancho && pie()) b.style.right = `${Math.round(W - barra.right + 6)}px`;
    b.style.top = `${Math.round((alLado ? dock.bottom - arriba : pie() ? dock.top - arriba - (ancho ? 10 : 15) : H - 10) - alto)}px`;
    return null;
  }
  /** (520) En vertical, el poste va en uno de sus dos sitios del prado (`paseo.js: POSTES`), que los animales rodean, y las letras debajo, entre el
   * poste y la barra: ahí no tapan la fuente ni a nadie. Devuelve lo que ocupan el poste y las letras. */
  function letreroAlPie(b, W) {
    const [texto, poste] = b.children, [x0, y] = valle.caja('letrero'), arriba = host.getBoundingClientRect().top, mas = $('anotar').getBoundingClientRect();
    let techo = juntoDePie() ? Math.min(host.clientHeight - 80, mas.width ? mas.top - arriba - 4 : 1e4) : $('pestanas').getBoundingClientRect().top - arriba - 2;
    const alto = W >= 700 ? 78 : W < 360 ? 48 : 60, medio = alto * 0.385;
    // En la foto (656) el poste no está plantado: si el prado queda bajo la barra, sube hasta que quepan las letras, y ellas no pisan al globero.
    const cara = valle.suelto ? valle.caja('globero') : null;
    if (cara && techo > cara[1] && techo - texto.offsetHeight < cara[3]) techo = cara[1] - 3;
    const hasta = () => Math.min(y + 3, valle.suelto ? techo - texto.offsetHeight - 3 : techo);
    Object.assign(b.style, { left: '0', right: '', width: '', height: '' });
    // El nombre, en un renglón a la derecha de «Anotar». Si se pasa por poco, ese renglón le va por encima al círculo; si no, en dos.
    const orilla = W - 12, desde = mas.top - arriba < techo && mas.width ? mas.right + 4 : 12, cabe = Math.floor(orilla - desde);
    texto.style.maxWidth = '';
    const largo = texto.offsetWidth, encima = largo > cabe && largo < cabe + 46 && Math.min(hasta() + texto.offsetHeight, techo) - texto.lastElementChild.offsetHeight <= mas.top - arriba + 1;
    if (largo > cabe && !encima) texto.style.maxWidth = `${cabe}px`;
    const pie = hasta(), plaza = valle.caja('plaza');
    // Si en la foto el poste sube hasta la plaza, va al claro de la derecha: en su sitio de siempre le tapaba la cara al globero.
    const x = x0 + (valle.suelto && pie < y && pie > plaza[1] ? (plaza[2] - plaza[0]) * 0.128 : 0);
    const w = Math.min(cabe, Math.max(48, texto.offsetWidth)), h = Math.max(48, texto.offsetHeight), izq = Math.round(Math.max(desde, Math.min(x - w / 2, orilla - w))), sube = Math.round(Math.min(pie + texto.offsetHeight, techo) - h);
    b.style.width = `${w}px`;
    Object.assign(b.style, { left: `${izq}px`, top: `${sube}px` });
    Object.assign(poste.style, { left: `${Math.round(x - medio - izq)}px`, top: `${Math.round(pie - alto - sube)}px`, width: `${Math.round(2 * medio)}px`, height: `${alto}px` });
    return { poste: [x - medio, x + medio], alto: pie - alto, letras: sube };
  }
  /** Los pone en su sitio; `llego` dice si la cámara está quieta. Los botones, que no se ven moverse, de vez en cuando. Devuelve si tocó medirlos. */
  function coloca(llego = true) {
    valle = elValle();
    // Con la cámara en camino se quedan donde estaban, y se colocan al llegar: medidos a medio vuelo, el de la plaza se escondía, y si justo
    // entonces se iba a otra pestaña, ahí no había manera de llegar a él con el teclado.
    if (!llego) cuadro = 0;
    const toca = llego && cuadro++ % 45 === 0;
    if (toca) ladoTu();
    for (const b of capa.children) {
      if (mas.includes(b) || b.dataset.k === 'etapa') continue;
      if (b.dataset.k === 'tu') lleva(b, ...sitioTu(b.lado ?? 0));
      else { const q = valle.proyecta(b.dataset.k); lleva(b, q, deLado(q)); }
    }
    if (toca) botones();
    const etapa = capa.querySelector('.v3-etapa');
    if (etapa?.lado) lleva(etapa, valle.enAltitud(etapa.value, etapa.lado * 2.1, 0.6), etapa.lado > 0 ? '0%' : '-100%');
    return toca;
  }
  return { rotulos, coloca, otraVez: () => { cuadro = 0; }, alPie: () => alPie };
}

// ── La tele ──
/** Lo que las tarjetas no pueden tapar, en píxeles de la escena: el camino, «Tú», los osos y los refugios, los letreros, la plaza, la estación y lo que luce en cada mapa.
 * `sobre` dice si un rectángulo pisa la montaña; `ancha`, si arriba es tan ancha que bajo el precio no cabe nada (652). Lejos de la portada no hay nada que esquivar.
 * `valle`, el de 3D o su foto (foto-fija.js). */
export function estorbos(valle, base) {
  const aqui = $('montana').getBoundingClientRect(), dx = aqui.left - base.left, dy = aqui.top - base.top, duros = [];
  const pon = ([a, b, c, d]) => { duros.push({ x: a + dx, y: b + dy, w: c - a, h: d - b }); return duros.at(-1); };
  for (let a = 0; a <= 1; a += 0.008) { const [x, y] = valle.enAltitud(a); pon([x - 12, y - 12, x + 12, y + 12]); }
  const [ox, oy] = valle.proyecta('punto'), k = Math.abs(valle.proyecta('tu')[0] - ox);
  pon([ox - k * 0.8, oy - k * 1.9, ox + k * 0.8, oy]);
  for (const c of ['b100k', 'b1M', 'bcima']) { const [x, y] = valle.proyecta(c); pon([x - k * 0.9, y - k * 1.3, x + k * 0.9, y + k]); }
  for (const q of [...['osos', 'estacion'].map((c) => valle.caja(c)), ...valle.luce()]) pon(q);
  for (let u = 0; u <= 1; u += 0.06) { const [x, y] = valle.enCable(u); pon(u ? [x - 10, y - 10, x + 10, y + k * 0.9] : [x - k * 1.5, y - k, x + k * 1.5, y + k * 2.2]); }
  for (const b of document.querySelectorAll('.v3-rotulos > b')) { const r = b.getBoundingClientRect(); if (r.width) duros.push({ x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height }); }
  const plaza = valle.caja('plaza'), lago = pon(valle.caja('laguna')), pueblo = pon([Math.max(0, plaza[0]), plaza[1], plaza[2], aqui.height]);
  // El perfil de la montaña: de la cumbre al pie del camino por un lado, y a la estación por el otro.
  const [cx, cy] = valle.proyecta('bcima'), [px, py] = valle.enAltitud(0), [ex, , ex2, ey] = valle.caja('estacion'), der = Math.max(ex, ex2);
  const sobre = (r) => [0, 0.5, 1].some((f) => [0, 0.5, 1].some((g) => {
    const x = r.x - dx + r.w * f, y = r.y - dy + r.h * g, q = (y - cy) / Math.max(1, (x < cx ? py : ey) - cy);
    return q > 0 && x > cx + (Math.min(px, cx) - cx) * q && x < cx + (der - cx) * q;
  }));
  return { duros, suaves: [], pueblo, lago, sobre, ancha: valle.luce().length > 0 };
}
