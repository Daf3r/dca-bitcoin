// (766) El día de Puppy y del más chico con los tres hermanos: van con ellos a sus ratos y juegan en el prado. Es un archivo aparte: se pide de día, con el del cachorrito (peluche.js), y si no llega los tres siguen en lo suyo y ellos dos como antes.
// Quién va a qué hora, en juntos-plan.js; los juegos, en juegos.js; dónde se ponen, en juntos-lugares.js. Aquí está lo que hacen parados junto a ellos, y la pelota.
import * as T from 'three';
import { JUNTOS } from './con-ellos.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { enJuego, hace, L, pelota, RADIO, va } from './juegos.js';
import { R, SITIO } from './juntos-lugares.js';
import { diaDe, tramoDe } from './juntos-plan.js';
import { capas, entre, pisoAbajo, RATOS } from './tres-lugares.js';
import { Modelo, paso } from './util.js';
import { sombras } from './vida.js';

const { max, min, sin } = Math, esJuego = (r) => r === 'lleva' || r === 'pelota';
/** Cuánto después que sus hermanos hace las cosas el más chico. */
const COMPAS = 1.3, NUMEROS = ['gira', 'baja', 'cielo', 'ladea', 'mece', 'saluda', 'brinca', 'prepara'];
const brinquitos = (a, n, w) => (w > a && w < a + 0.62 * n ? ((w - a) % 0.62) / 0.62 : 0);

/** El más chico, junto a uno de sus hermanos: lo mismo que él, un compás después. Lo que el otro lleva en las manos, no. */
function copia(r, c, dura) {
  const h = RATOS[r].hace[SITIO[r].como](max(0, c - COMPAS), dura), H = { mece: 0.2 * sin(c * 1.1) };
  for (const n of NUMEROS) if (h[n]) H[n] = h[n];
  if (h.sienta) H.brinca = 0;
  const lleva = (m) => m?.capas?.some(([p, k]) => k > 0.05 && (p === V.vara || p === V.caja || p === V.reposa));
  H.manos = [0, 1].map((i) => { const m = h.manos?.[i]; return !m || lleva(m) ? null : m.capas ? { capas: [...m.capas] } : { capas: [[m, 1]] }; });
  return H;
}
/** Puppy, junto a ellos: los mira a uno y a otro moviendo la cola, olfatea, y de contento brinca. */
function acompana(c) {
  const u = c % 26, mira = entre(1.5, 2.6, 7, 8.2, u), otro = entre(8, 9.2, 12, 13.2, u), huele = entre(14, 15, 18.6, 19.6, u), si = entre(20.4, 21, 23.6, 24.4, u);
  return { cola: 0.45 + 0.55 * max(mira, si), gira: 0.6 * mira - 0.55 * otro + 0.25 * huele * sin(u * 2.2), baja: 0.42 * huele + 0.06 * sin(u * 9) * huele, cielo: 0.14 * max(mira, si), ladea: 0.12 * otro + 0.05 * sin(c * 0.7), mece: 0.2 * sin(c * 0.9) + 0.45 * si * sin(c * 7), prepara: 0.5 * entre(20.6, 20.9, 21, 21.3, u), brinca: brinquitos(21.05, 3, u),
    manos: [capas([V.panza, 0.7 * otro], [V.sube, 0.85 * si]), capas([V.panza, 0.7 * otro], [V.sube, 0.85 * si])] };
}

/** Dónde está `q` y qué hace en el segundo `s`, si anda abajo: { p, L, H, piso }. Nada si no se le ve. */
function donde(d, s) {
  const g = tramoDe(d, s), { q } = d;
  if (g?.w) {
    const w = g.w.ve(s);
    if (!w) return null;
    const v = w.anda, feliz = 0.5 + 0.5 * sin(s * 0.9);
    return { p: [w.x, w.y, w.z, w.ry], L: L[q], piso: w.y, g, H: { anda: v, zanco: w.zanco, mece: 0.35 * sin(s * 2.6) * v, gira: 0.3 * sin(s * 0.55 + (q === 'peque' ? 1 : 3)) * v, cielo: 0.08 * v, cola: 1, manos: [null, null].map((_, i) => capas([V.sube, 0.35 * feliz * paso(0.75, 1, v) * (0.6 + 0.4 * sin(s * 5 + i * 2))])) } };
  }
  if (!g?.r) return null;
  const { r } = g, u = s - g.t0, k = min(paso(0, 1, u), paso(0, 0.9, g.t1 - s)), { c0, dura } = JUNTOS.hoy.plan.ratos[r], c = s - c0, [x, z, ry] = R[r].estan[q];
  if (esJuego(r)) { const e = va(r, q, c, dura, JUNTOS.hoy.llegan[r]), y = pisoAbajo(e.x, e.z), h = hace(r, q, c, dura, JUNTOS.hoy.llegan[r]); return { p: [e.x, y, e.z, e.ry], L: L[q], piso: y, g, H: { ...h, anda: e.anda, zanco: e.zanco } }; }
  const h = q === 'peque' ? copia(r, c, dura) : acompana(u), y = pisoAbajo(x, z), H = { cola: h.cola };
  for (const n of NUMEROS) if (h[n]) H[n] = h[n] * (n === 'brinca' && k < 1 ? 0 : k);
  H.manos = h.manos.map((m) => m && { capas: m.capas.map(([p, n]) => [p, n * k]) });
  return { p: [x, y, z, ry], L: L[q], piso: y, g, H };
}

/**
 * El plan de los dos: lo llama peque-dia.js al hacer el suyo (`p`), con lo que ya sabe hacer él: estarse en su tablado (`casa`), tirarse al hoyo (`baja`), volver (`vuelve`) y almorzar (`mesa`). `desde`: el segundo en que llegaron los archivos.
 */
function dia(p, plan, desde, { casa, baja, vuelve, mesa, visitas, CAMINO }) {
  const { l, abre } = p, dura = (f) => { const n = f(0); l.length = abre.length = 0; return n; }, almuerzo = mesa.length ? [mesa[0].t0, max(mesa.at(-1).t1, p.acaba)] : [0, 0];
  const pup = diaDe('peluche', plan, desde, null, { baja: CAMINO, sube: CAMINO, mesa: almuerzo }), chico = diaDe('peque', plan, desde, pup, { baja: dura(baja), sube: dura(vuelve), mesa: almuerzo });
  plan.visitas = visitas.filter((t) => !pup.some((g) => g.en === 'casa' && g.t0 < t + 40 && g.t1 > t - 5)); // con Puppy en el tablado se queda junto a él
  for (const g of chico) {
    if (g.en === 'casa') casa(g.t0, g.t1); else if (g.en === 'baja') baja(g.t0); else if (g.en === 'sube') vuelve(g.t0); else if (g.en === 'mesa') l.push(...mesa); else l.push({ t0: g.t0, t1: g.t1, pone: (s) => donde(chico, s) });
  }
  const llegan = {}, portones = [];
  for (const d of [pup, chico]) for (const g of d) { if (g.r) llegan[g.r] = max(llegan[g.r] ?? 0, g.t0 + 0.6 - plan.ratos[g.r].c0); if (g.w) portones.push(...g.w.portones); }
  Object.assign(p, { plan, llegan, portones, suelto: pup.suelto, dias: [pup, chico], pasos: pup.filter((g) => g.en === 'baja' || g.en === 'sube').map((g) => [g.t0, g.en === 'baja']), puppy: (s) => donde(pup, s) });
}

/** La pelota: de trapo, de seis gajos cosidos. */
function bola(m) {
  const TONOS = ['#e0483e', '#fff1dc', '#2f9aa6', '#f4b53f', '#e0483e', '#fff1dc'];
  TONOS.forEach((c, i) => { m.pon(new T.SphereGeometry(10, 8, 18, (i * Math.PI) / 3, Math.PI / 3), c); });
  for (const y of [-1, 1]) m.pon(new T.SphereGeometry(2.6, 10, 8), '#2f6fb0', { y: 9 * y, sy: 0.6 });
}
/** Lo que se suma a los tres (tres.js: `suma`): la pelota y la puerta que se abre para ellos dos. Desde aquí el más chico y Puppy tienen su día entero. */
export function juegos() {
  JUNTOS.dia = dia;
  JUNTOS.va = (r, q, c, dura) => { const e = JUNTOS.hoy?.llegan && va(r, q, c, dura, JUNTOS.hoy.llegan[r] ?? 1e9); return e && { x: e.x, z: e.z, ry: e.ry, anda: e.anda, dist: e.zanco * 0.577 * L[q] }; };
  JUNTOS.hace = (r, q, c, dura) => (JUNTOS.hoy?.llegan ? hace(r, q, c, dura, JUNTOS.hoy.llegan[r] ?? 1e9) : undefined);
  const G = new T.Group(), m = new Modelo(), S = sombras(1), M = new T.Matrix4();
  bola(m);
  const B = arma(m), eje = new T.Vector3(), antes = new T.Vector3(), giro = new T.Quaternion();
  B.scale.setScalar(RADIO / 10);
  G.name = 'juegos'; G.add(B, S);
  B.traverse((o) => o.layers.set(1));
  return {
    grupo: G, todos: [],
    abre: (_plan, s, cual) => (JUNTOS.hoy?.portones ?? []).reduce((k, [q, a, b]) => (q === cual ? max(k, entre(a, a + 0.7, b, b + 0.7, s)) : k), 0),
    mueve(_t, { plan, seg, salta }) {
      const r = plan?.ratos.pelota, c = r ? seg - r.c0 : -1;
      G.visible = Boolean(r && JUNTOS.hoy?.llegan && c > -1 && c < r.dura + 1.5);
      if (!G.visible) return;
      // Mientras no empieza, y cuando ya acabó, está en el pasto, delante de quien la va a tomar.
      const { u } = enJuego('pelota', c, r.dura, JUNTOS.hoy.llegan.pelota ?? 1e9), b = pelota(u), en = b.p, y = pisoAbajo(en[0], en[2]);
      B.position.set(en[0], en[1] + y, en[2]);
      // Rueda hacia donde va: gira sobre el eje que cruza su camino.
      eje.set(B.position.z - antes.z, 0, antes.x - B.position.x);
      const d = eje.length();
      if (!salta && d > 1e-4 && d < 1 && !b.de) B.quaternion.premultiply(giro.setFromAxisAngle(eje.multiplyScalar(1 / d), d / RADIO));
      antes.copy(B.position);
      const alto = max(0, en[1] - RADIO), n = RADIO * 2.6 * (1 + 0.25 * alto);
      S.setMatrixAt(0, M.makeScale(n * paso(6, 2, alto), 1, n * paso(6, 2, alto)).setPosition(en[0], y + 0.03, en[2]));
      S.instanceMatrix.needsUpdate = true;
    },
    /** A qué hora anda Puppy suelto por la plaza: cuando ya no va con ellos. */
    suelto: (s) => { const h = JUNTOS.hoy?.suelto; return Boolean(h && s >= h[0] && s < h[1]); },
    /** Para movimiento.mjs. */
    revisa: () => (G.visible ? [{ que: 'la pelota', p: B.position }] : []),
  };
}
