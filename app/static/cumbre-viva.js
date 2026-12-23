// Los cuatro osos de la montaña con el motor gráfico (campamento 436). Aquí no se decide nada nuevo: el SVG de siempre sigue siendo
// quien sabe dónde están, qué llevan y qué hacen (sus clases y las marcas de `cielo.js`), y este módulo lo lee y lo pinta con el dibujo
// de los vecinos del valle. Son dos lienzos pequeños encima del frente, uno para los tres de la cumbre y otro para «Tú», pintados con
// Canvas 2D: un segundo contexto de WebGL costaría más que ellos. El compás lo pone el motor de la sierra (`motor.js: acompanar`), así
// que se paran cuando él se para. Al quitarlos, el SVG vuelve a verse.
import { armar, enlazar, pintarMuneco } from './muneco.js';
import { figura, TALLAS } from './arte-cumbre.js';
import { postura } from './postura-oso.js';
import { dentroDe } from './arte-osos.js';
import { atender, escuchar } from './puntero-osos.js';

const raiz = globalThis.document?.documentElement, { sin, max, min, abs, round, ceil, floor, hypot } = Math;
const ROL = { grande: 1, mameluco: 2, chico: 5, tu: 8 };
/** Los brazos en alto: por fuera de la cabeza, para que se vean. */
const ARRIBA = { i: [118, 24], d: [-118, -24] }, DETRAS = { i: true, d: true };
const luzDe = ({ cielo, lluvia, tarde }) => (cielo === 'noche' ? 'noche' : lluvia !== undefined && tarde !== undefined ? 'lluvia' : cielo === 'dia' ? 'dia' : 'tarde');

// ------------------------------------------------------------------------------------------------ el sitio
/** Lo que mide una unidad del dibujo del guía, en píxeles, con la escala de la escena a 1. */
const UNIDAD = 0.2238;
/** Hasta dónde llega cada uno, en sus unidades: quieto, con los brazos en alto y con lo que lleva. */
const lados = (a, b, c, alto) => [[-33, 1], [33, 1], [-a, -45], [a, -45], [-b, -75], [b, -75], [-c, -92], [c, -92], [-14, -alto], [16, -alto]];
const BORDES = { grande: lados(37, 37, 34, 107), mameluco: lados(38, 40, 37, 112), chico: [...lados(39, 42, 40, 112), [8, -128]], tu: lados(43, 48, 42, 117) };
const BRAZOS = [[-48, -45], [47, -45], [-47, -75], [47, -75]], FIESTA = [[7, -141]], PALMA = [[-47, -92], [51, -92], [0, -119]], EN_MANO = [[70, -68], [70, -100]];
const enSitio = (pts, x, y, u, dir = 1) => pts.map(([a, b]) => [x + a * u * dir, y + b * u]);
const cajaDe = (pts) => [min(...pts.map((p) => p[0])), min(...pts.map((p) => p[1])), max(...pts.map((p) => p[0])), max(...pts.map((p) => p[1]))];
const pisa = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/**
 * Los asientos son los de siempre (`arte-osos.js: sitioOsos`). La talla, la mayor con la que siguen dentro de la montaña y sin tapar un
 * rótulo ni la meta; la última es la de los osos del SVG. Cuanto mayores, más separados del guía.
 */
export function sentar({ lista, conAire, evitar, ec, cumple, palma }) {
  const guia = lista.find((o) => o.quien === 'grande') ?? lista[0];
  let sitio;
  for (const talla of [1, 0.92, 0.84, 0.77]) {
    const lejos = 1 + (talla - 0.77) * 0.9;
    sitio = lista.map((o) => {
      const u = UNIDAD * TALLAS[o.quien] * ec * talla, x = guia.x + (o.x - guia.x) * lejos;
      const pts = [...BORDES[o.quien], ...(o === guia && cumple ? FIESTA : o === guia && palma ? PALMA : [])], cabe = (q, dir) => enSitio(q, x, o.y, u, dir).every(([a, b]) => conAire(a, b));
      return { quien: o.quien, x, y: o.y, u, dir: 1, bien: cabe(pts) && !evitar.some((c) => pisa(cajaDe(enSitio(pts, x, o.y, u)), c)), alza: cabe(BRAZOS), lado: cabe(EN_MANO, 1) ? 1 : cabe(EN_MANO, -1) ? -1 : 0 };
    });
    if (sitio.every((o) => o.bien)) break;
  }
  return sitio;
}
/** Dónde suben las zetas: junto a la cabeza del guía o de otro, sin tapar a nadie y dentro de la montaña. */
function sitioZetas(sitio, conAire, evitar) {
  for (const talla of [7, 5.5, 4.5]) for (const o of sitio) for (const [a, b] of [[34, -92], [-14, -118], [-60, -92], [8, -118]]) {
    const e = talla * sitio[0].u, x = o.x + a * o.u, y = o.y + b * o.u, c = [x - e, y - 9.5 * e, x + 9 * e, y + 4 * e];
    if ([[c[0], c[1]], [c[2], c[1]], [c[0], c[3]], [c[2], c[3]]].every(([u, v]) => conAire(u, v)) && !evitar.some((q) => pisa(c, q)) && !sitio.some((q) => q !== o && pisa(c, cajaDe(enSitio(BORDES[q.quien].slice(4), q.x, q.y, q.u))))) return { x, y, e };
  }
  return null;
}
/** La talla de «Tú» donde acaba su subida, con la misma regla. */
function tallaTu({ ec, llegada: { x, y }, silueta, evitar }) {
  for (const talla of [1, 0.92, 0.84]) {
    const u = UNIDAD * TALLAS.tu * ec * talla, pts = enSitio(BORDES.tu, x, y, u);
    if (!evitar.some((c) => pisa(cajaDe(pts), c)) && pts.slice(4).every(([a, b]) => dentroDe(silueta, a, b))) return u;
  }
  return UNIDAD * TALLAS.tu * ec * 0.84;
}

/** Los ángulos de los brazos tal como están dibujados: { i: [hombro, codo], d: [hombro, codo] }. */
function naturales(raizOso) {
  const n = { i: [0, 0], d: [0, 0] };
  (function ir(x) {
    if (!x.hueco && x.art === 'bz') n[x.l][0] = x.r;
    if (!x.hueco && x.art === 'co') n[x.l][1] = x.r;
    for (const h of x.hijos) if (!h.pieza) ir(h);
  })(raizOso);
  return n;
}
/** Los muñecos ya armados, por lo que los hace distintos. Al cambiar la luz o la talla se sueltan los que no se usan. */
function ropero() {
  const hechos = new Map();
  let uso = 0;
  return {
    de(quien, o, u, d) {
      const clave = JSON.stringify([quien, o]);
      let m = hechos.get(clave);
      if (!m) {
        // De lejos el contorno se engorda para que se siga leyendo: nunca menos de 1.15 px.
        m = enlazar(armar(figura(quien, o), min(3, max(0.4, u * d * 1.35)), { mas: max(0, 1.15 / u - 3.2) }));
        m.natural = naturales(m.raiz);
        hechos.set(clave, m);
      }
      m.uso = ++uso;
      if (hechos.size > 14) {
        const [vieja, v] = [...hechos].reduce((a, b) => (b[1].uso < a[1].uso ? b : a));
        v.lamina.width = v.lamina.height = 1;
        hechos.delete(vieja);
      }
      return m;
    },
    soltar() { for (const m of hechos.values()) m.lamina.width = m.lamina.height = 1; hechos.clear(); },
  };
}

/** Los brazos y la cabeza llegan a la postura nueva; no saltan. `s` recuerda por dónde iban. */
function suavizar(s, q, m, dt) {
  const f = s.bz && dt < 0.4 ? 1 - Math.exp(-dt * 11) : 1, va = (a, b) => (a ?? b) + (b - (a ?? b)) * f;
  const meta = {};
  for (const l of ['i', 'd']) { const n = m.natural[l], v = q.vaiven?.[l] ?? 0; meta[l] = q.bz?.[l] ?? [n[0] + v, n[1]]; }
  s.bz = { i: meta.i.map((b, k) => va(s.bz?.i[k], b)), d: meta.d.map((b, k) => va(s.bz?.d[k], b)) };
  s.cab = va(s.cab, q.cab ?? 0); s.y = va(s.y, q.y ?? 0); s.lean = va(s.lean, q.lean ?? 0);
  s.faz = (q.faz ?? [0, 0]).map((v, i) => va(s.faz?.[i], v));
  return { ...q, bz: s.bz, faz: s.faz, cab: s.cab, y: s.y, lean: s.lean, detras: { i: q.detras?.i && s.bz.i[0] > 60, d: q.detras?.d && s.bz.d[0] < -60 } };
}
/** El salto al guardar: se encoge, sube y cae. `t`: segundos desde que empezó. */
function salto(q, t, alto) {
  const p = t / 0.62;
  if (p < 0 || p >= 3) return;
  const u = p % 1, k = 1 - floor(p) * 0.3;
  q.y -= alto * k * 4 * u * (1 - u);
  q.sy *= 1 - 0.07 * k * max(0, 1 - 6 * min(u, 1 - u));
}

// ------------------------------------------------------------------------------------------------ los tres de la cumbre
/** Lo que hace cada uno ahora, leído del SVG y de las marcas del cielo. */
function leerFamilia(g) {
  const d = raiz.dataset, vig = g.querySelector('[data-vigia]')?.closest('.oso');
  return {
    cumbre: d.cumbre ?? '', luz: luzDe(d), frio: 'navidad' in d,
    cumple: Boolean(g.querySelector('.oso-gorro')), palma: d.cumbre === 'sol' && Boolean(g.querySelector('.oso-sombrero')), gala: Boolean(g.querySelector('.oso-gala')),
    papel: vig ? g.dataset.relevo : '', quien: ['grande', 'mameluco', 'chico'].find((q) => vig?.classList.contains(`oso-${q}`)),
    aurora: (d.cielo === 'noche' && g.classList.contains('con-aurora')) || d.cumbre === 'estrellas' && g.classList.contains('mira-cielo'),
    mira: g.classList.contains('mira') || d.mueve === 'cruza' || d.mueve === 'fiesta-hito' || d.foco === 'desfile' || Boolean(g.closest('[data-camina]')),
    asoma: ['grande', 'mameluco', 'chico'].find((q) => g.querySelector(`.oso-asoma.oso-${q}`)), haciaPueblo: g.dataset.mira === 'i' ? -1 : 1,
    acomoda: g.classList.contains('acomoda') && !('sinAcomodar' in g.dataset),
    salta: g.classList.contains('salta'), arriba: g.classList.contains('festeja-arriba'),
    hola: Boolean(g.querySelector('.oso-hola')),
    estira: [...g.querySelectorAll(':scope > .oso')].filter((_, i) => g.classList.contains(`estira-${i + 1}`)).map((o) => ['grande', 'mameluco', 'chico'].find((q) => o.classList.contains(`oso-${q}`))),
  };
}
/**
 * La postura de uno de la cumbre. Cuando no toca nada, por turnos: cada once segundos uno hace un gesto corto.
 * `e`: lo que dice el SVG · `t`: segundos · `dir`: hacia dónde mira en el dibujo (−1, a la izquierda).
 */
export function posturaCumbre(quien, e, t, m, { dir = 1, desde = 0, alza: sube = true, lejos = true } = {}) {
  const rol = ROL[quien], q = postura({ rol, fase: t * 5 }, t, m);
  q.lean = 0;
  const alza = () => { if (sube) { q.bz = { ...ARRIBA }; q.detras = DETRAS; } };
  if (e.cumbre === 'duermen') {
    const r = sin(t * 1.1 + rol);
    return { ...q, faz: [0, 0.7], ojos: 'dormido', boca: 'calma', parpado: 1, oreja: (t + rol * 3) % 13 < 0.2 ? -10 : 0, cab: { grande: -5, mameluco: 11, chico: -10 }[quien] * dir + 1.4 * r, sx: 1 - 0.008 * r, sy: 1 + 0.014 * r };
  }
  if (e.cumbre === 'espaldas') return { ...q, cab: 1.6 * sin(t * 0.5 + rol) + (quien === 'chico' ? -4 : quien === 'mameluco' ? 4 : 0) };
  if (e.papel && e.quien === quien) {
    if (e.papel === 'saludo') { if (sube) { q.bz = { i: [118 + 9 * sin(t * 9), 24], d: [-118 + 9 * sin(t * 9), -24] }; q.detras = DETRAS; } q.ojos = 'feliz'; q.boca = 'risa'; q.cab += 3 * sin(t * 9); }
    else if (e.papel === 'catalejo') q.cab = -2 + 2.5 * sin(t * 1.6);
    else { q.cosa = 7 * sin(t * 6); q.boca = 'risa'; q.cab = -3 + 2 * sin(t * 6); }
    return q;
  }
  if (e.salta) {
    salto(q, desde - { grande: 0, chico: 0.1, mameluco: 0.18 }[quien], 13 / (TALLAS[quien] ** 0.5));
    if (e.arriba) { q.cab = -13; q.boca = 'oh'; } else { alza(); q.ojos = 'feliz'; q.boca = 'risa'; }
    return q;
  }
  if (e.estira.includes(quien)) { alza(); q.ojos = 'dormido'; q.boca = 'oh'; q.cab = -8; q.sy *= 1.035; return q; }
  if (e.aurora) return { ...q, faz: [0.3, -1], cab: -13 + 1.5 * sin(t * 0.6 + rol), boca: (t + rol * 2) % 9 < 5 ? 'oh' : 'son' };
  if (e.acomoda && quien !== 'grande') { q.lean = 6 * (quien === 'mameluco' ? 1 : -1); q.ojos = 'feliz'; q.boca = 'calma'; return q; }
  if (e.mira && e.asoma === quien) return { ...q, faz: [0.8, 0.8], cab: 9, lean: 3 * dir, boca: 'oh' };
  if (e.hola && quien === 'grande') { q.bz = { d: [-122 + 9 * sin(t * 5), -20 - 10 * sin(t * 5)] }; q.detras = { d: true }; q.boca = 'risa'; return q; }
  // Por turnos: el guía señala el valle, el de la camisita saluda y el chiquitín se ríe.
  const ronda = floor(t / 11), p = t % 11, toca = ['mameluco', 'grande', 'chico'][ronda % 3];
  if (toca !== quien || p > 2.8) return q;
  if (quien === 'grande') { if (lejos) q.bz = { d: [-84 - 3 * sin(p * 3), -8] }; q.cab = 5; q.boca = 'risa'; }
  else if (quien === 'mameluco') { if (sube) { q.bz = { i: [122 + 8 * sin(t * 8), 20 + 12 * sin(t * 8)] }; q.detras = { i: true }; } q.ojos = 'feliz'; }
  else { q.ojos = 'feliz'; q.y -= 2.4 * abs(sin(p * 6)); q.cab = 4 * sin(p * 6); }
  return q;
}

// ------------------------------------------------------------------------------------------------ «Tú»
function leerTu(yo) {
  const d = raiz.dataset, oso = yo.querySelector('.oso-tu'), c = yo.classList, tu = (d.tu ?? '').split(' ');
  const activo = c.contains('anda') || c.contains('festeja') || c.contains('estira');
  return {
    luz: tu.includes('capote') ? 'lluvia' : luzDe(d), frio: 'navidad' in d || d.abrigo === 'pascua', capote: tu.includes('capote') || d.abrigo === 'lluvia',
    traje: oso.dataset.traje ?? '', cumple: Boolean(oso.querySelector('.oso-gorro')), equipo: oso.querySelector('.oso-piolet') ? 2 : oso.querySelector('.oso-cuerda') ? 1 : 0,
    parches: (oso.querySelector('.oso-parches')?.getAttribute('d').match(/M/g) ?? []).length, florece: Boolean(oso.querySelector('.oso-flor')), tecomate: Boolean(oso.querySelector('.oso-tecomate')),
    carpa: !activo && tu.includes('carpa'), espaldas: !activo && tu.includes('espaldas'),
    anda: c.contains('anda') && !c.contains('para'), festeja: c.contains('festeja'), estira: c.contains('estira'), responde: oso.dataset.responde ?? '', pausa: oso.dataset.pausa ?? '',
  };
}
export function posturaTu(e, t, m, { paso = 0, desde = 0 } = {}) {
  const q = postura({ rol: ROL.tu, marcha: e.anda, fase: e.anda ? paso : t * 5 }, t, m);
  if (e.anda || e.espaldas) return q;
  if (e.festeja) {
    salto(q, desde, 14);
    return { ...q, bz: { i: [122, 22], d: [-112, -30] }, detras: { i: true }, ojos: 'feliz', boca: 'risa' };
  }
  if (e.estira) return { ...q, bz: { i: [122, 22], d: [-112, -30] }, detras: { i: true }, ojos: 'dormido', boca: 'oh', cab: -8 };
  if (e.responde) return { ...q, bz: { i: [128 + 9 * sin(t * 8), 20 + 12 * sin(t * 8)] }, detras: { i: true }, ojos: 'feliz', boca: 'risa', cab: 4 };
  if (e.pausa === 'mapa') return { ...q, faz: [0.4 * sin(t * 1.3), 1], cab: 9 + 2 * sin(t * 0.8) };
  if (e.pausa === 'chocolate') { const b = t % 5 < 1.6; return { ...q, cab: b ? -5 : 4, ojos: b ? 'dormido' : 'feliz', boca: 'calma', ...(b ? { bz: { i: [-6, -118] } } : {}) }; }
  if (e.pausa === 'siesta') return { ...q, cab: 12 + 1.5 * sin(t * 1.1), ojos: 'dormido', boca: 'calma', parpado: 1 };
  // De vez en cuando mira a la cumbre.
  if (t % 17 < 2.6) { q.faz = [0.4, -1]; q.cab = -11; q.boca = 'risa'; }
  return q;
}

// ------------------------------------------------------------------------------------------------ los lienzos
function lienzo(clase) {
  const c = document.createElement('canvas');
  c.className = `osos-monte ${clase}`;
  c.setAttribute('aria-hidden', 'true');
  return { c, g: c.getContext('2d'), x: 0, y: 0, w: 0, h: 0, d: 1 };
}
function medir(l, x0, y0, x1, y1) {
  l.d = min(3, max(1, globalThis.devicePixelRatio || 1));
  l.x = floor(x0); l.y = floor(y0); l.w = ceil(x1) - l.x; l.h = ceil(y1) - l.y;
  l.c.width = ceil(l.w * l.d); l.c.height = ceil(l.h * l.d);
  Object.assign(l.c.style, { width: `${l.w}px`, height: `${l.h}px` });
}
function limpiar({ c, g, x, y, d }) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(d, 0, 0, d, -x * d, -y * d);
}
/** Uno: su sombra y él, con los pies en (x, y) y `u` píxeles por unidad. */
function poner(g, m, q, x, y, u, dir, sombra = true) {
  g.save();
  g.translate(x, y);
  if (sombra) { const k = 1 + (q.y ?? 0) / 60; g.fillStyle = '#18203255'; g.beginPath(); g.ellipse(-2 * u, 0.5 * u, 31 * u * k, 5.4 * u * k, 0, 0, Math.PI * 2); g.fill(); }
  g.scale(dir * u, u);
  g.translate(0, q.y ?? 0);
  if (q.lean) g.rotate(q.lean * Math.PI / 180);
  g.scale(q.sx ?? 1, q.sy ?? 1);
  pintarMuneco(g, m, q);
  g.restore();
}
/** Las zetas del sueño: suben, crecen y se apagan. */
function zetas(g, { x, y, e }, t) {
  g.save();
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const p = (t / 4.2 + i / 3) % 1, k = e * (0.55 + 0.6 * p), a = min(1, p * 5, (1 - p) * 3);
    g.save();
    g.translate(x + e * (1 + 6 * p + sin(p * 6) * 0.7), y - e * 9 * p);
    g.scale(k, k);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(4, 0); g.lineTo(0, 4.4); g.lineTo(4, 4.4);
    g.globalAlpha = a; g.strokeStyle = '#1d3350'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = '#f2f7ff'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }
  g.restore();
}

/**
 * Pone a los osos de esta escena. `familia`: los asientos que dio `montana.js: colocarOsos` ({ lista, conAire, evitar, zetas }), si hay;
 * `llegada`: dónde acaba «Tú»; `ec`: la escala de la escena. Devuelve { pintar(), mover(x, y), quitar(), sirve() }.
 */
export function montarOsos({ host, ec, silueta, familia: geo, llegada }) {
  const frente = host.querySelector(':scope > svg.frente'), g = host.querySelector('#m-osos'), yo = host.querySelector('#m-yo'), base = host.getBoundingClientRect();
  const enEscena = (sel) => [...(host.parentElement ?? host).querySelectorAll(sel)].map((el) => el.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left - base.left - 2, r.top - base.top - 2, r.right - base.left + 2, r.bottom - base.top + 2]);
  const poste = enEscena('#m-parada');
  const familia = geo && g?.classList.contains('osos') ? { g, lista: sentar({ ...geo, evitar: [...geo.evitar, ...poste], ec, cumple: Boolean(g.querySelector('.oso-gorro')), palma: Boolean(g.querySelector('.oso-sombrero')) }) } : null;
  if (familia) familia.sueno = sitioZetas(familia.lista, geo.conAire, [...geo.evitar, ...poste]) ?? geo.zetas;
  const uTu = tallaTu({ ec, llegada, silueta: silueta ?? [], evitar: [...enEscena('#m-etiquetas > text'), ...poste, ...(familia?.lista ?? []).map((o) => cajaDe(enSitio(BORDES[o.quien], o.x, o.y, o.u)))] });
  const ropa = ropero(), alto = familia && lienzo('m-familia'), bajo = yo && lienzo('m-viajero');
  const dpr = globalThis.devicePixelRatio || 1, estado = new Map(), marcas = {};
  let sitio = null, paso = 0, lado = 1;
  if (alto) {
    const cs = familia.lista.map(({ x, y, u }) => [x - 74 * u, y - 160 * u, x + 74 * u, y + 10 * u]), z = familia.sueno;
    if (z) cs.push([z.x - 2 * z.e, z.y - 13 * z.e, z.x + 14 * z.e, z.y + 6 * z.e]);
    medir(alto, min(...cs.map((c) => c[0])), min(...cs.map((c) => c[1])), max(...cs.map((c) => c[2])), max(...cs.map((c) => c[3])));
    alto.c.style.transform = `translate(${alto.x}px, ${alto.y}px)`;
  }
  // Tu eco de hace un año: el mismo dibujo, quieto y translúcido. Se pinta una vez, y otra si cambia la luz.
  const fantasma = host.querySelector('#m-eco .eco-fantasma'), asiento = fantasma?.getAttribute('transform')?.match(/-?[\d.]+/g)?.map(Number), eco = asiento && lienzo('m-ayer');
  let luzEco = '';
  if (eco) {
    const u = uTu * 0.74;
    medir(eco, asiento[0] - 46 * u, asiento[1] - 140 * u, asiento[0] + 46 * u, asiento[1] + 10 * u);
    eco.c.style.transform = `translate(${eco.x}px, ${eco.y}px)`;
  }
  function pintarEco() {
    const luz = luzDe(raiz.dataset), { traje = '' } = fantasma.querySelector('.oso-tu')?.dataset ?? {};
    if (luz === luzEco) return;
    luzEco = luz;
    limpiar(eco);
    poner(eco.g, ropa.de('tu', { v: 'tres', luz, traje }, uTu * 0.74, eco.d), {}, asiento[0], asiento[1], uTu * 0.74, 1, false);
  }
  if (bajo) medir(bajo, -62 * uTu, -160 * uTu, 62 * uTu, 12 * uTu);
  /** Hace cuánto dura algo que acaba de encenderse. */
  const desde = (que, si, t) => { if (!si) { delete marcas[que]; return 0; } marcas[que] ??= t; return t - marcas[que]; };
  const memoria = (id) => { if (!estado.has(id)) estado.set(id, {}); return estado.get(id); };

  // Respirar no pide los 30 cuadros por segundo de la sierra: sin nada que hacer, uno de cada dos.
  const espera = (l, calma) => { l.par = !l.par; return calma && l.par && l.antes !== undefined; };
  const pasaron = (l, t) => { const dt = l.antes === undefined ? 1 : t - l.antes; l.antes = t; return dt; };
  function pintarFamilia(t) {
    const { g, lista, sueno } = familia, tapados = g.getAttribute('visibility') === 'hidden' || g.classList.contains('sin-nieve');
    alto.c.hidden = tapados;
    if (tapados) return '';
    const e = leerFamilia(g), pasa = desde('salta', e.salta, t), hacen = [];
    if (espera(alto, !e.salta && !e.papel && !e.hola && !e.estira.length)) return alto.c.dataset.pose;
    const dt = pasaron(alto, t);
    limpiar(alto);
    for (const o of lista) {
      const { quien, x, y, u } = o, v = e.cumbre === 'espaldas' ? 'espalda' : 'tres';
      const mano = e.papel && e.quien === quien && e.papel !== 'saludo' ? e.papel : e.papel === 'saludo' && e.quien === quien && !o.alza ? 'saludo' : '';
      const m = ropa.de(quien, { v, luz: e.luz, frio: e.frio && quien !== 'grande' || e.frio && !e.cumple, cumple: e.cumple && quien === 'grande', palma: e.palma && quien === 'grande', gala: e.gala && !e.frio && quien === 'grande', mano }, u, alto.d);
      // Quien se asoma mira al pueblo; con el catalejo, el guía busca a «Tú».
      const dir = e.mira && e.asoma === quien && v === 'tres' ? e.haciaPueblo : mano === 'catalejo' && sitio ? (sitio[0] < x ? -1 : 1) : mano ? o.lado || 1 : 1;
      const s = memoria(quien);
      if (s.m !== m) { s.m = m; if (mano || s.mano) s.bz = null; s.mano = mano; }
      const q = posturaCumbre(quien, e, t, m, { dir, desde: pasa, alza: o.alza, lejos: o.lado === 1 });
      if (v === 'tres' && !e.salta && e.cumbre !== 'duermen') q.faz = atender(s, q.faz ?? [0, 0], x, y - 70 * u, dir, t);
      poner(alto.g, m, suavizar(s, q, m, dt), x, y, u, dir);
      hacen.push(`${quien}:${v}${mano && `:${mano}`}`);
    }
    if (e.cumbre === 'duermen' && sueno) zetas(alto.g, sueno, t);
    return hacen.join(' ');
  }
  function pintarTu(t) {
    const e = leerTu(yo);
    bajo.c.hidden = e.carpa;
    if (e.carpa) return 'carpa';
    const pasa = desde('festeja', e.festeja, t);
    if (espera(bajo, !e.anda && !e.festeja && !e.responde)) return bajo.c.dataset.pose;
    const dt = pasaron(bajo, t), v = e.espaldas ? 'espalda' : e.anda ? 'perfil' : 'tres', mano = v === 'tres' && !e.festeja && !e.estira && !e.responde ? (e.pausa !== 'siesta' && e.pausa) || (e.tecomate ? 'tecomate' : '') : '';
    const m = ropa.de('tu', { v, luz: e.luz, frio: e.frio, cumple: e.cumple, capote: e.capote, traje: e.traje, equipo: e.equipo, parches: e.parches, florece: e.florece, mano }, uTu, bajo.d);
    const s = memoria('tu');
    if (s.m !== m) { s.m = m; s.bz = null; }
    limpiar(bajo);
    const q = posturaTu(e, t, m, { paso, desde: pasa });
    if (v === 'tres' && sitio && e.pausa !== 'siesta') q.faz = atender(s, q.faz ?? [0, 0], sitio[0], sitio[1] - 70 * uTu, 1, t);
    poner(bajo.g, m, suavizar(s, q, m, dt), 0, 0, uTu, e.anda ? lado : 1, false);
    if (e.pausa === 'siesta') zetas(bajo.g, { x: 20 * uTu, y: -88 * uTu, e: 5 * uTu }, t);
    return [v, mano, e.traje].filter(Boolean).join(':');
  }
  /** «Tú» cambió de sitio: el lienzo va con su pisada, y el paso sale de lo andado. */
  function mover(x, y) {
    if (sitio) {
      const dx = x - sitio[0], lejos = hypot(dx, y - sitio[1]);
      paso += min(0.9, lejos / (9 * uTu));
      if (abs(dx) > 0.05) lado = dx < 0 ? -1 : 1;
    }
    sitio = [x, y];
    if (bajo) bajo.c.style.transform = `translate(${round((x + bajo.x) * dpr) / dpr}px, ${round((y + bajo.y) * dpr) / dpr}px)`;
  }
  escuchar(host);
  const donde = yo?.getAttribute('transform')?.match(/-?[\d.]+/g)?.map(Number);
  if (donde) mover(donde[0], donde[1]);

  return {
    mover,
    sirve: () => frente.isConnected && (globalThis.devicePixelRatio || 1) === dpr && (!familia || familia.g.isConnected),
    pintar() {
      const t = performance.now() / 1000;
      if (alto) alto.c.dataset.pose = pintarFamilia(t);
      if (bajo) bajo.c.dataset.pose = pintarTu(t);
      if (eco) pintarEco();
      if (host.hasAttribute('data-osos')) return;
      if (alto) frente.after(alto.c);
      if (bajo) frente.after(bajo.c);
      if (eco) frente.after(eco.c);
      host.setAttribute('data-osos', 'motor'); // el SVG se esconde cuando estos ya se ven
    },
    quitar() {
      host.removeAttribute('data-osos');
      for (const l of [alto, bajo, eco]) if (l) { l.c.remove(); l.c.width = l.c.height = 1; }
      ropa.soltar();
    },
  };
}
