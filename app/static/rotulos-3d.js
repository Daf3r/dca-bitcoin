// (438, 656) Lo que va encima del valle en la portada: las cifras de los campamentos, «Tú», la etapa que sigue, y dónde quedan los botones (las banderas,
// la plaza y el letrero del prado). Con el valle en 3D los coloca paisaje-3d.js en cada cuadro; con la foto del reino, foto-fija.js, una vez.
import { $, R, vozLibro } from './estado.js';
import { enDock } from './pestanas.js';
import { colocaLetrero } from './letrero.js';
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
/** Lo que queda de la zona de la plaza sin la del letrero: a su izquierda o por encima, lo que deje más. */
function sinElLetrero([x0, y0, x1, y1], l) {
  if (!l || l[0] >= x1 || l[1] >= y1) return [x0, y0, x1, y1];
  const lado = l[0] - 2, encima = l[1] - 2;
  const [a, b] = (lado - x0) * (y1 - y0) >= (x1 - x0) * (encima - y0) ? [lado, y1] : [x1, encima];
  return [x0, Math.min(y0, b - 48), a, b];
}
/** Se apaga y, al acabar, sigue `luego`, una sola vez: el navegador puede avisar dos veces del mismo final, y la segunda ya no hay nada que quitar. */
export function seVa(b, luego) {
  const va = b.animate({ opacity: [1, 0] }, { duration: CORTO, fill: 'forwards' });
  b.sale = va;
  va.onfinish = () => {
    if (b.sale !== va) return;
    b.sale = null;
    luego();
    va.cancel();
  };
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
  /**
   * (691) Dónde va la cifra de un campamento. Si ahí caen la cara o el sombrero de «Tú», queda por encima de él, o por debajo si está más cerca. `mide`, lo que ocupa, se toma de vez en cuando (`coloca`).
   */
  function cifra(k, n) {
    n.mide ??= [n.offsetWidth, n.offsetHeight];
    const q = valle.proyecta(k), [w, h] = n.mide, x0 = q[0] + (w * Number.parseInt(deLado(q), 10)) / 100;
    const topa = (valle.cabezaTu?.() ?? []).filter(([a, , d]) => x0 < d + 4 && x0 + w > a - 4), arriba = Math.min(...topa.map((c) => c[1])) - 3 - h / 2, abajo = Math.max(...topa.map((c) => c[3])) + 3 + h / 2;
    return topa.length && q[1] > arriba && q[1] < abajo ? [q[0], q[1] - arriba < abajo - q[1] || k === 'cima' ? arriba : abajo, ...q.slice(2)] : q;
  }
  /** (673) Se cambia de lado sin brincar: se va, y aparece en el otro. */
  function alLado(b, lado) {
    b.va = lado;
    const va = lado !== undefined, estaba = b.lado !== undefined && !b.hidden, pon = () => { b.lado = lado; b.hidden = !va; };
    if (lado === b.lado || !estaba || sinMovimiento()) { pon(); return; }
    if (!b.sale) seVa(b, () => { pon(); if (va) b.animate({ opacity: [0, 1] }, { duration: MEDIO }); });
  }
  function ladoTu() {
    const b = capa.querySelector('.v3-tu'), w = b.offsetWidth, h = b.offsetHeight / 2, W = host.clientWidth, tapan = valle.cajasOsos();
    for (const c of campos) { const n = capa.querySelector(`[data-k="${c.k}"]`), q = cifra(c.k, n), [x0, x1] = tramo(q, n); tapan.push([x0 - 4, q[1] - n.offsetHeight / 2, x1 + 4, q[1] + n.offsetHeight / 2]); }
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
    const w = b.offsetWidth, h = b.offsetHeight, [ox, oy] = valle.proyecta('punto'), k = valle.proyecta('tu')[0] - ox, tu = capa.querySelector('.v3-tu'), [[tx, ty], corre] = sitioTu(tu.va ?? 0), ta = tx + (tu.offsetWidth * Number.parseInt(corre, 10)) / 100, th = tu.offsetHeight / 2; // donde va a quedar su letrero, aunque todavía se esté cambiando de lado
    const tapan = [[ox - k * 1.2, oy - k * 3.1, ox + k * 1.2, oy + 4], [ta - 4, ty - th - 3, ta + tu.offsetWidth + 4, ty + th + 3]];
    for (const c of campos) { const n = capa.querySelector(`[data-k="${c.k}"]`), q = cifra(c.k, n), [x0, x1] = tramo(q, n); tapan.push([x0 - 6, q[1] - n.offsetHeight / 2 - 3, (q[2] ? x1 : q[0]) + k * (q[2] ? 0.3 : 1.8), q[1] + n.offsetHeight / 2 + 3]); }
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
    caja(plaza, sinElLetrero([Math.max(0, x0), y0, Math.min(W, x1), Math.min(H, y1)], colocaLetrero(W, H)?.caja));
    if (valle.plantaPoste() === false) cuadro = 0; // en cuanto se pueda
    ladoEtapa();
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
      else {
        if (toca) b.mide = null;
        const q = cifra(b.dataset.k, b), falta = q[1] - valle.proyecta(b.dataset.k)[1];
        // Se aparta poco a poco, y vuelve igual.
        b.aparta = b.aparta === undefined || sinMovimiento() ? falta : b.aparta + (falta - b.aparta) * 0.14;
        lleva(b, [q[0], q[1] - falta + b.aparta], deLado(q));
      }
    }
    if (toca) botones();
    const etapa = capa.querySelector('.v3-etapa');
    if (etapa?.lado) lleva(etapa, valle.enAltitud(etapa.value, etapa.lado * 2.1, 0.6), etapa.lado > 0 ? '0%' : '-100%');
    return toca;
  }
  return { rotulos, coloca, otraVez: () => { cuadro = 0; } };
}
