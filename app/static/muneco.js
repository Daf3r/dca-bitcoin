// Un muñeco: el SVG de un oso (`arte-oso.js`) pasado a piezas de mapa de bits que solo se pintan una vez. Después cada fotograma
// mueve las articulaciones: no se vuelve a dibujar ninguna curva. La CSP no deja usar un SVG como imagen (`data:` o `blob:`), así
// que aquí se recorre el dibujo y se pinta con Canvas 2D. Solo entiende lo que usa `arte-oso.js`: g, path, ellipse y circle.
import { RECORTES } from './arte-oso.js';

const LINEA = '#43241a', GROSOR = 3.2, AIRE = 2;
const ARTICULA = ['faz', 'bz', 'co', 'cosa', 'hueco', 'pi', 'pie', 'cab', 'ojo', 'oreja', 'cola', 'ramo', 'tela', 'gira', 'pez', 'bolsa', 'ojos', 'boca'];
/** Lo que va dentro de la cara no asoma: no lleva contorno. */
const SIN_CONTORNO = new Set(['ojo', 'ojos', 'boca']);
const numeros = (s) => (s?.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) ?? []).map(Number);
const num = (el, a, si = 0) => (el.hasAttribute(a) ? Number(el.getAttribute(a)) : si);
const articulacion = (el) => ARTICULA.find((c) => el.classList.contains(c));

// ------------------------------------------------------------------------------------------------ matrices [a, b, c, d, e, f]
const por = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const gira = (g) => { const r = g * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
export function matriz(texto) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, orden, dentro] of (texto ?? '').matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)) {
    const [a = 0, b, c] = numeros(dentro);
    if (orden === 'translate') m = por(m, [1, 0, 0, 1, a, b ?? 0]);
    else if (orden === 'scale') m = por(m, [a, 0, 0, b ?? a, 0, 0]);
    else if (b === undefined) m = por(m, gira(a));
    else m = por(por(por(m, [1, 0, 0, 1, b, c]), gira(a)), [1, 0, 0, 1, -b, -c]);
  }
  return m;
}

// ------------------------------------------------------------------------------------------------ cajas y trazos
/** Los puntos de un trazo (con los de control: la caja sale algo mayor, nunca menor). */
export function puntosDe(d) {
  const pts = [];
  let x = 0, y = 0, x0 = 0, y0 = 0;
  for (const [, letra, resto] of d.matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    const rel = letra !== letra.toUpperCase(), L = letra.toUpperCase();
    if (L === 'Z') { x = x0; y = y0; continue; }
    const paso = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 }[L];
    // Los indicadores de un arco pueden ir pegados («0 0 1»): en este dibujo siempre van separados.
    const n = numeros(resto);
    for (let i = 0; i + paso <= n.length; i += paso) {
      const bx = rel ? x : 0, by = rel ? y : 0;
      if (L === 'H') x = bx + n[i];
      else if (L === 'V') y = by + n[i];
      else if (L === 'A') {
        const [rx, ry] = [n[i], n[i + 1]], fx = bx + n[i + 5], fy = by + n[i + 6];
        pts.push([x - rx, y - ry], [x + rx, y + ry], [fx - rx, fy - ry], [fx + rx, fy + ry]);
        x = fx; y = fy;
      } else {
        for (let j = 0; j < paso; j += 2) pts.push([bx + n[i + j], by + n[i + j + 1]]);
        x = bx + n[i + paso - 2]; y = by + n[i + paso - 1];
        if (L === 'M' && i === 0) { x0 = x; y0 = y; }
      }
      pts.push([x, y]);
    }
  }
  return pts;
}
function crecer(caja, m, pts, margen) {
  const e = margen * Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
  for (const [px, py] of pts) {
    const x = m[0] * px + m[2] * py + m[4], y = m[1] * px + m[3] * py + m[5];
    caja[0] = Math.min(caja[0], x - e); caja[1] = Math.min(caja[1], y - e);
    caja[2] = Math.max(caja[2], x + e); caja[3] = Math.max(caja[3], y + e);
  }
}
function medir(el, m, caja, mas = 0) {
  const mm = por(m, matriz(el.getAttribute('transform')));
  if (el.tagName === 'g') { for (const h of el.children) medir(h, mm, caja, mas); return; }
  const margen = (Math.max(num(el, 'data-w'), num(el, 'stroke-width') + 3) + mas) / 2;
  if (el.tagName === 'path') crecer(caja, mm, puntosDe(el.getAttribute('d')), margen);
  else {
    const cx = num(el, 'cx'), cy = num(el, 'cy'), rx = num(el, 'rx', num(el, 'r')), ry = num(el, 'ry', num(el, 'r'));
    crecer(caja, mm, [[cx - rx, cy - ry], [cx + rx, cy - ry], [cx - rx, cy + ry], [cx + rx, cy + ry]], margen);
  }
}
const caminos = new Map();
function camino(d) {
  if (!caminos.has(d)) caminos.set(d, new Path2D(d));
  return caminos.get(d);
}
/** Pinta un elemento. Con `contorno` (lo que se le suma al grosor de siempre), todo del color de la línea y un poco más ancho. */
function trazar(ctx, el, contorno, mas = 0) {
  const recorte = el.getAttribute('clip-path');
  if (contorno && recorte) return;
  ctx.save();
  ctx.transform(...matriz(el.getAttribute('transform')));
  if (!contorno) ctx.globalAlpha *= num(el, 'opacity', 1);
  if (el.tagName === 'g') {
    if (recorte) ctx.clip(camino(RECORTES[recorte.slice(5, -1)]));
    for (const h of el.children) trazar(ctx, h, contorno, mas);
    ctx.restore();
    return;
  }
  let forma;
  if (el.tagName === 'path') forma = camino(el.getAttribute('d'));
  else {
    forma = new Path2D();
    forma.ellipse(num(el, 'cx'), num(el, 'cy'), num(el, 'rx', num(el, 'r')), num(el, 'ry', num(el, 'r')), 0, 0, Math.PI * 2);
  }
  const relleno = el.getAttribute('fill'), linea = el.getAttribute('stroke'), lleno = relleno && relleno !== 'none';
  if (lleno) {
    const a = ctx.globalAlpha;
    ctx.globalAlpha = contorno ? a : a * num(el, 'fill-opacity', 1);
    ctx.fillStyle = contorno ? LINEA : relleno;
    ctx.fill(forma, el.getAttribute('fill-rule') ?? 'nonzero');
    ctx.globalAlpha = a;
  }
  if (contorno || linea) {
    ctx.strokeStyle = contorno ? LINEA : linea;
    ctx.lineWidth = !contorno ? num(el, 'stroke-width', 1) : mas + (lleno ? GROSOR : num(el, 'data-w', num(el, 'stroke-width', 1) + 3));
    ctx.lineJoin = 'round';
    ctx.lineCap = contorno || el.getAttribute('stroke-linecap') === 'round' ? 'round' : 'butt';
    if (!contorno) ctx.setLineDash(numeros(el.getAttribute('stroke-dasharray')));
    ctx.stroke(forma);
  }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ el muñeco
/**
 * Convierte el SVG en { raiz, lamina }: un árbol de articulaciones con sus piezas y una sola lámina con todas ellas.
 * `escala`: píxeles de la lámina por unidad del dibujo. `mas`: lo que se le suma al contorno (de lejos, para que se siga leyendo);
 * `linea`: false para lo que va sin él.
 */
export function armar(svg, escala, { mas = 0, linea = true } = {}) {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const piezas = [];
  function pieza(nodos, contorno) {
    const caja = [Infinity, Infinity, -Infinity, -Infinity];
    for (const n of nodos) medir(n, [1, 0, 0, 1, 0, 0], caja, mas);
    if (!(caja[2] > caja[0])) return null;
    const p = { nodos, x: caja[0] - 1, y: caja[1] - 1, ancho: Math.ceil((caja[2] - caja[0] + 2) * escala), alto: Math.ceil((caja[3] - caja[1] + 2) * escala), color: null, linea: null };
    for (const [clave, si] of [['color', true], ['linea', contorno]]) if (si) { p[clave] = { p, contorno: clave === 'linea', sx: 0, sy: 0 }; piezas.push(p[clave]); }
    return p;
  }
  function nodo(el, contorno) {
    const art = articulacion(el), lleva = contorno && !SIN_CONTORNO.has(art), hijos = [];
    let quieto = [];
    const echar = () => { if (quieto.length) { const p = pieza(quieto, lleva); if (p) hijos.push({ pieza: p }); quieto = []; } };
    for (const h of el.children) {
      if (h.tagName === 'g' && (articulacion(h) || h.querySelector(ARTICULA.map((c) => `.${c}`).join()))) { echar(); hijos.push(nodo(h, lleva)); } else quieto.push(h);
    }
    echar();
    const [px = 0, py = 0] = numeros(el.getAttribute('data-p'));
    return { art, l: el.dataset.l, v: el.dataset.v, natural: el.hasAttribute('data-natural'), det: el.hasAttribute('data-det'), r: num(el, 'data-r'), k: num(el, 'data-k', 1), m: matriz(el.getAttribute('transform')), px, py, hijos };
  }
  const raiz = nodo(doc, linea);
  // La lámina: de la pieza más alta a la más baja, por renglones.
  const area = piezas.reduce((s, { p }) => s + (p.ancho + AIRE) * (p.alto + AIRE), 0);
  const W = Math.max(64, ...piezas.map(({ p }) => p.ancho + AIRE), Math.ceil(Math.sqrt(area) * 1.1));
  let x = 0, y = 0, renglon = 0;
  for (const c of [...piezas].sort((a, b) => b.p.alto - a.p.alto)) {
    if (x + c.p.ancho + AIRE > W) { x = 0; y += renglon; renglon = 0; }
    c.sx = x; c.sy = y;
    x += c.p.ancho + AIRE;
    renglon = Math.max(renglon, c.p.alto + AIRE);
  }
  const lamina = document.createElement('canvas');
  lamina.width = W; lamina.height = Math.max(1, y + renglon);
  const ctx = lamina.getContext('2d');
  for (const { p, contorno, sx, sy } of piezas) {
    ctx.save();
    ctx.beginPath(); ctx.rect(sx, sy, p.ancho, p.alto); ctx.clip();
    ctx.setTransform(escala, 0, 0, escala, sx - p.x * escala, sy - p.y * escala);
    for (const n of p.nodos) trazar(ctx, n, contorno, mas);
    ctx.restore();
  }
  for (const { p } of piezas) p.nodos = null; // el documento ya no hace falta
  return { raiz, lamina, escala };
}

// ------------------------------------------------------------------------------------------------ colocar
/**
 * Lo que hace una articulación con una postura `q` (`postura-oso.js`): { r, sx, sy, y } en grados y unidades, o `null` si no se ve.
 * Un brazo se pinta en su `hueco` (detrás) o en su sitio (delante): `pasa` dice en cuál de los dos toca.
 */
export function gesto(n, q, detras = false) {
  const l = n.l;
  switch (n.art) {
    case 'ojos': return (q.ojos ? n.v === q.ojos : n.natural) ? NADA : null;
    case 'boca': return (q.boca ? n.v === q.boca : n.natural) ? NADA : null;
    case 'bz': return brazoDetras(n, q) === detras ? { r: q.bz?.[l]?.[0] ?? n.r + (q.vaiven?.[l] ?? 0) } : null;
    case 'co': return { r: q.bz?.[l]?.[1] ?? n.r };
    // La cosa queda derecha aunque el brazo gire.
    case 'cosa': return { r: (q.cosa ?? 0) - (q.bz?.[l]?.[0] ?? n.padre.r + (q.vaiven?.[l] ?? 0)) - (q.bz?.[l]?.[1] ?? n.codo.r) };
    case 'pi': return { r: q.pi?.[l] ?? 0 };
    case 'pie': return { r: q.pie?.[l] ?? 0 };
    case 'cab': return { r: n.r + (q.cab ?? 0), sx: n.k, sy: n.k };
    case 'ojo': return { sy: q.parpado ?? 1 };
    // (437) La cara se corre dentro de la cabeza y las orejas un poco al revés: la cabeza parece redonda y se gira.
    case 'faz': { const [x, y] = q.faz ?? [0, 0]; return { x: x * (x > 0 ? 2.3 : 4.4), y: y * 2.2 }; } // (ya mira algo a la derecha: hacia ese lado queda menos sitio)
    case 'oreja': return { r: q.oreja ?? 0, x: (q.faz?.[0] ?? 0) * -1.1 };
    case 'cola': return { r: q.cola ?? 0 };
    case 'bolsa': return { r: (q.cola ?? 0) * 0.5 };
    case 'ramo': return { r: q.ramo ?? 0 };
    case 'tela': return { r: (q.ramo ?? 0) * 0.8 };
    case 'pez': return { r: (q.ramo ?? 0) * 1.6 };
    case 'gira': return { r: q.gira ?? 0 };
    default: return NADA;
  }
}
const NADA = {};
const brazoDetras = (n, q) => q.detras?.[n.l] ?? n.det;
/** Pone a cada brazo su hueco, y a cada cosa su brazo y su codo. */
export function enlazar(muneco) {
  const huecos = {}, brazos = [], { raiz } = muneco;
  muneco.manos = {};
  (function ir(n, bz, co) {
    if (n.art === 'hueco') huecos[n.l] = n;
    if (n.art === 'bz') { brazos.push(n); bz = n; }
    if (n.art === 'co') co = n;
    if (n.art === 'cosa') { n.padre = bz; n.codo = co; muneco.manos[n.l] = true; }
    for (const h of n.hijos) if (!h.pieza) ir(h, bz, co);
  })(raiz);
  for (const b of brazos) huecos[b.l]?.hijos.push({ ...b, hueco: true, par: b }); // `par`: el mismo brazo, delante
  return muneco;
}
/** Dónde queda lo que lleva en esa mano, en las unidades del dibujo; `null` si va vacía. */
export function manoDeMuneco({ raiz }, q, l = 'd') {
  let sitio = null;
  (function ir(n, m) {
    const g = sitio ? null : gesto(n, q, n.hueco);
    if (!g) return;
    let a = por(m, n.m);
    if (g.r) a = por(por(por(a, [1, 0, 0, 1, n.px, n.py]), gira(g.r)), [1, 0, 0, 1, -n.px, -n.py]);
    if (n.art === 'cosa' && n.l === l) { sitio = [a[0] * n.px + a[2] * n.py + a[4], a[1] * n.px + a[3] * n.py + a[5]]; return; }
    for (const h of n.hijos) if (!h.pieza) ir(h, a);
  })(raiz, [1, 0, 0, 1, 0, 0]);
  return sitio;
}
/** Pinta el muñeco en un lienzo 2D, en las unidades del dibujo (los pies en 0,0). */
export function pintarMuneco(ctx, { raiz, lamina, escala }, q) {
  for (const capa of ['linea', 'color']) {
    (function ir(n) {
      const g = gesto(n, q, n.hueco);
      if (!g) return;
      ctx.save();
      ctx.transform(...n.m);
      if (g.x || g.y) ctx.translate(g.x ?? 0, g.y ?? 0);
      if (g.r || g.sx || g.sy) {
        ctx.translate(n.px, n.py);
        if (g.r) ctx.rotate(g.r * Math.PI / 180);
        if (g.sx || g.sy) ctx.scale(g.sx ?? 1, g.sy ?? 1);
        ctx.translate(-n.px, -n.py);
      }
      for (const h of n.hijos) {
        if (!h.pieza) { ir(h); continue; }
        const p = h.pieza, c = p[capa];
        if (c) ctx.drawImage(lamina, c.sx, c.sy, p.ancho, p.alto, p.x, p.y, p.ancho / escala, p.alto / escala);
      }
      ctx.restore();
    })(raiz);
  }
}
