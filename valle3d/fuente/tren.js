// El viaducto y el tren: la vía viene del oeste sobre el lago, gira y entra en el espolón de roca junto al pueblo.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { baranda } from './aldea.js';
import { anden } from './anden.js';
import { brillo } from './camino.js';
import { humareda, luzDeVia } from './humareda.js';
import { mate, U } from './materiales.js';
import { conMenos, oso, pielEntibiada, pielYLinea } from './osos.js';
import { viste } from './tinta.js';
import { boca, HUECA, luzDeBoca } from './tunel.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

export const VIA = 6.5; // altura del riel
const eje = new T.CatmullRomCurve3([[-176, 30.6], [-150, 30.6], [-120, 30.8], [-95, 31.2], [-75, 31.3], [-60, 30.7], [-50.5, 28.6], [-43.5, 25.4], [-39.1, 22.5], [-33.4, 17.6], [-26, 11], [-16, 2]].map(([x, z]) => new T.Vector3(x, VIA, z)), false, 'centripetal');
eje.arcLengthDivisions = 600;
const LARGO = eje.getLength();
// La boca del túnel: el punto de la vía más cercano a (-39.1, 22.5).
const BOCA = (() => {
  let m = 1e9, r = 0;
  for (let i = 0; i <= 600; i++) {
    const p = eje.getPointAt(i / 600), d = Math.hypot(p.x + 39.4, p.z - 22.75);
    if (d < m) [m, r] = [d, (i / 600) * LARGO];
  }
  return r - 1.25;
})();
const en = (s) => eje.getPointAt(Math.min(1, Math.max(0, s / LARGO)));
/** Un punto de la parte de la vía que se ve, de 0 a 1. */
export const enVia = (t) => en(60 + (BOCA - 60) * t);
const rumbo = (s) => {
  const t = eje.getTangentAt(Math.min(1, Math.max(0, s / LARGO)));
  return Math.atan2(-t.z, t.x);
};

/** (876) El hueco que el túnel abre en el suelo (horada.js). */
export const HUECO = HUECA && { x: en(BOCA).x, z: en(BOCA).z, ry: rumbo(BOCA) - Math.PI / 2, w: 1.9, h: VIA + 3, piso: VIA - 0.7, hondo: 5 };
export function viaducto() {
  const m = new Modelo('viaducto'), P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0', vano = 5.4, n = Math.floor((BOCA + 1) / vano), az = semilla(3);
  // (876) Las dovelas: trece cuñas que se tocan y siguen la curva del arco, apenas salidas del muro, con la junta fina; la clave, un poco más alta.
  const DOVELAS = Array.from({ length: 13 }, (_, k) => {
    const r = vano / 2 - 0.62, a0 = (k / 13) * Math.PI + 0.007, a1 = ((k + 1) / 13) * Math.PI - 0.007, r0 = r - 0.012, r1 = r + (k === 6 ? 0.68 : 0.5), h = k === 6 ? 0.075 : 0.045, P = [], I = [], C = 3, pt = (q, i, z) => { const a = a0 + ((a1 - a0) * i) / C; return [Math.cos(a) * q, Math.sin(a) * q, z]; };
    const cara = (A, B, D, E) => { const b = P.length / 3; P.push(...A, ...B, ...D, ...E); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (let i = 0; i < C; i++) { cara(pt(r0, i, h), pt(r1, i, h), pt(r1, i + 1, h), pt(r0, i + 1, h)); cara(pt(r1, i, h), pt(r1, i, 0), pt(r1, i + 1, 0), pt(r1, i + 1, h)); cara(pt(r0, i, 0), pt(r0, i, h), pt(r0, i + 1, h), pt(r0, i + 1, 0)); }
    cara(pt(r0, 0, 0), pt(r1, 0, 0), pt(r1, 0, h), pt(r0, 0, h)); cara(pt(r0, C, h), pt(r1, C, h), pt(r1, C, 0), pt(r0, C, 0));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  });
  for (let i = 0; i < n; i++) {
    const s = BOCA - (i + 0.5) * vano + 0.4, p = en(s), ry = rumbo(s), L = vano + 0.16, r = vano / 2 - 0.62;
    m.en({ x: p.x, y: 0, z: p.z, ry }, () => {
      // Un arco: el muro con su hueco, el anillo de dovelas y el pilar de la derecha.
      const f = new T.Shape(), alto = VIA - 0.55, base = alto - 0.55 - r;
      f.moveTo(-L / 2, -5).lineTo(-L / 2, alto).lineTo(L / 2, alto).lineTo(L / 2, -5).lineTo(r, -5).lineTo(r, base).absarc(0, base, r, 0, Math.PI, false).lineTo(-r, -5).lineTo(-L / 2, -5);
      m.placa(f, 1.9, P, { z: -0.95, curva: 14 });
      m.raso = true; // (874) lo pegado al muro y al tablero: su sombra ya la hacen ellos
      for (let k = 0; k < DOVELAS.length; k++) m.pon(DOVELAS[k], ['#e6d7b4', '#ddcca6', '#e2d2ae', '#d9c8a2'][(k * 3 + i) % 4], { y: base, z: 0.95, de: 'piedra' });
      for (const l of [-1, 1]) {
        m.bloque(1.36, 0.3, 0.3, PC, { x: L / 2 - 0.05, y: base - 0.05, z: 1.0 * l, r: 0.05 });
        if (l > 0) for (let k = 0; k < 4; k++) m.caja(0.34 + az() * 0.22, 0.26, 0.05, az() < 0.5 ? PO : PC, { x: L / 2 - 0.08 + (az() - 0.5) * 0.44, y: base - 0.6 - k * 0.55, z: 0.955 * l });
      }
      m.raso = false;
      m.bloque(1.55, 1.0, 2.5, PO, { x: L / 2 - 0.05, y: -0.45, r: 0.12 });
      // El tablero, con su cornisa y la baranda.
      m.bloque(L, 0.34, 2.75, PC, { y: VIA - 0.42, r: 0.06 }).caja(L, 0.12, 2.0, '#8f7c68', { y: VIA - 0.2 });
      for (const l of [-1, 1]) {
        baranda(m, L, 1.28 * l, VIA, P, PC);
        m.pegado(() => m.caja(L, 0.09, 0.09, '#5b6570', { y: VIA - 0.05, z: 0.5 * l }));
      }
      m.pegado(() => { for (let k = 0; k < 8; k++) m.caja(0.26, 0.08, 1.5, '#6b4630', { x: -L / 2 + (k + 0.5) * (L / 8), y: VIA - 0.12 }); });
    });
  }
  // (876) La vía sigue hacia adentro y se pierde en lo oscuro.
  for (let k = 0; k < 7; k++) {
    const p = en(BOCA + 0.5 + k * 0.62), g = (a) => `#${new T.Color(a).multiplyScalar(0.62 ** (k + 0.4)).getHexString()}`;
    m.en({ x: p.x, y: VIA, z: p.z, ry: rumbo(BOCA + 0.5 + k * 0.62) }, () => { m.raso = true; m.caja(0.26, 0.08, 1.5, g('#6b4630'), { y: -0.12 }).caja(0.68, 0.1, 2, g('#8f7c68'), { y: -0.2 }); for (const l of [-1, 1]) m.caja(0.68, 0.09, 0.09, g('#5b6570'), { y: -0.05, z: 0.5 * l, de: 'metal' }); m.raso = false; });
  }
  // La boca del túnel, de sillares, con su farol.
  const b = en(BOCA), rb = rumbo(BOCA), v = new Modelo();
  m.en({ x: b.x, y: 0, z: b.z, ry: rb - Math.PI / 2 }, () => {
    boca(m, v, { x: b.x, y: 0, z: b.z, ry: rb - Math.PI / 2 }, { VIA, P, PO, PC });
  });
  const focos = viste('anden', [m], () => anden(m, v)); // (543)
  const g = new T.Mesh(m.geometria(), mate()), w = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), G = new T.Group();
  g.castShadow = g.receiveShadow = true;
  G.add(g, w);
  const luz = luzDeBoca([b.x, VIA + 1.75, b.z, rb - Math.PI / 2]);
  if (luz) G.add(luz);
  G.userData.farol = [b.x, VIA + 5.6, b.z, 4.2];
  G.userData.focos = focos;
  return G;
}

const VEL = 5.6, CICLO = 64, INI = 20;
/** (876) Hasta dónde se dibuja cada pieza una vez dentro: detrás de lo oscuro del túnel ya no hace falta. */
const DENTRO = 5.6;
/** (543) El tren que se para en el andén: entra como cualquiera, frena, espera y sigue. Los segundos, desde que asoma. */
const PARA = 113.72, FRENA = 26, ARRANCA = 40, QUIETO = (PARA - FRENA - INI) / VEL;
export const ALTO = { llega: QUIETO + (2 * FRENA) / VEL, sale: 780, libre: 780 + (2 * ARRANCA) / VEL + 3 };
/** Por dónde va la máquina a los `y` segundos de asomar. */
const viene = (y) => {
  if (y < QUIETO) return INI + y * VEL;
  if (y < ALTO.llega) return PARA - ((ALTO.llega - y) ** 2 * VEL * VEL) / (4 * FRENA);
  if (y < ALTO.sale) return PARA;
  const w = y - ALTO.sale, ta = (2 * ARRANCA) / VEL;
  return PARA + (w < ta ? (w * w * VEL * VEL) / (4 * ARRANCA) : ARRANCA + (w - ta) * VEL);
};
/** (876) Cómo cabecea la máquina a los `w` segundos de un tirón: se va hacia adelante y vuelve, cada vez menos. */
const cabeceo = (w) => (w > 0 && w < 3 ? Math.exp(-w * 1.9) * Math.sin(w * 5.2) : 0);
/** (876) Desde cuántos puntos de pantalla por metro se arma con todo, y con cuántos vuelve a lo sencillo: en la portada son diez. */
const CERCA = 18, LEJOS = 15;
/** (876) El tren y su humo. `forma`: la de cada mapa, que llega en su archivo (`tren-vestido.js`, por aparte.js); mientras no está, el tren no sale. Se la da quien lo llama: si la pidiera aquí, en las pruebas este archivo y los de los hermanos se esperarían uno al otro. `mueve(t)` lo lleva por la vía. */
export function tren(forma = null) {
  const G = new T.Group(), mv = brillo({ vertexColors: true }), D = [0, 4.725, 9.475, 14.225], piezas = D.map((d) => [new T.Group(), d]);
  let mm = null, F = null, giran = [], bielas = [], asoman = [], luz = null;
  // Cada pieza lleva su caja y sus luces de cerca, lo demás de cerca, y la versión de lejos, que es la única que se ve en la portada.
  piezas.forEach(([g]) => { const a = new T.Mesh(), b = new T.Mesh(undefined, mv), fino = new T.Group(), lejos = new T.Group(); a.castShadow = a.receiveShadow = true; a.visible = b.visible = fino.visible = false; g.add(a, b, fino, lejos); g.userData.hecha = 0; g.visible = false; G.add(g); });
  /** Uno de verdad, que se mueve: el maquinista, y quien saluda desde el último. */
  const asoma = (g, i, [quien, x, y, z, ry, alto, con]) => { const s = conMenos(0.5, moldes, () => oso(quien, { alto, fase: 0.1 + i * 0.4, con })); s.obj.position.set(x, y, z); s.obj.rotation.y = ry; s.obj.traverse((o) => { o.castShadow = false; if (o.material === pielYLinea()[0]) o.material = pielEntibiada(); }); g.add(s.obj); asoman[i] = s; };
  const eje1 = (g, x, r, op, lejos) => {
    const k = JSON.stringify([r, op, lejos]);
    if (!hechas.has(k)) hechas.set(k, F.alumbra(F.eje(r, op).geometria()));
    const o = new T.Mesh(hechas.get(k), mm);
    o.position.set(x, r, 0); o.castShadow = o.receiveShadow = true; g.add(o); giran.push([o, r]);
  }, hechas = new Map(), moldes = new Map(), forma1 = (m) => F.alumbra(m.geometria(), m.focos);
  /** Hace la pieza `i`: la de lejos o la de cerca. */
  function haz(i, lejos) {
    const [g] = piezas[i], { MAQUINA: Q } = F, [cuerpo, luces, fino, van] = g.children, ejes = lejos ? van : fino, C = i ? F.COCHES[i - 1] : null;
    F.nivel.lejos = lejos;
    const { m, v } = C ? C.arma() : (([m, v]) => ({ m, v }))(F.maquina());
    if (lejos) {
      F.bultos(m, [...(C?.gente ?? []), ...[C ? C.saluda : Q.va].filter(Boolean).map(([, x, y, z, ry, alto]) => ({ x, y, z, ry, alto, como: C ? 'saluda' : 'mira', ...(C ? { ropa: [['bufanda', '#2f8f5b']] } : { ropa: [['capita', '#2f5f8a']], gorra: '#1f5673' }) }))]);
      for (const [q, mat] of [[m, mm], [v, mv]]) { const o = new T.Mesh(q === m ? forma1(q) : q.geometria(), mat); o.castShadow = o.receiveShadow = q === m; van.add(o); }
    } else {
      cuerpo.geometry = forma1(m); luces.geometry = v.geometria(); cuerpo.material = mm;
      if (C?.gente?.length) { const { K, partes } = F.pasajeros(C.gente, mergeGeometries); [pielEntibiada(), pielYLinea()[1]].forEach((mat, j) => { if (!partes[j]) return; const o = new T.Mesh(partes[j], mat); o.scale.setScalar(K); fino.add(o); }); }
      if (C?.saluda) asoma(fino, 1, C.saluda);
      if (!C) asoma(fino, 0, Q.va);
    }
    for (const [x, r, op] of (C ?? Q).ejes) eje1(ejes, x, r, op, lejos);
    if (!C && Q.motriz) {
      const { r, xs, brazo, op } = Q.motriz, { junta, larga, embolo } = F.bielas();
      for (const x of xs) eje1(ejes, x, r, { brazo, ...op }, lejos);
      if (!lejos) for (const l of [-1, 1]) bielas.push([l, ...[junta?.(l) ?? new Modelo().caja(0.01, 0.01, 0.01, '#000000'), larga(l), embolo(l)].map((x) => { const o = new T.Mesh(forma1(x), mm); o.castShadow = o.receiveShadow = true; fino.add(o); return o; })]);
    }
    F.nivel.lejos = false;
    g.traverse((o) => { if (o.isMesh) { o.layers.mask = hg.layers.mask; o.userData.tanda = lejos && ejes.getObjectById(o.id) ? 'lejos' : 'cerca'; } }); // (869) fuera del espejo del agua, como todo el tren; y cada versión, en su propio montón (una-pieza.js)
    for (const o of van.children) o.traverse((q) => { q.userData.tanda = 'lejos'; });
    if (!lejos) g.userData.hecha = 1;
  }
  /** Le pone lo suyo a cada pieza: de una vez, lo de lejos; lo de cerca, cuando haga falta o a ratos (`mira`). */
  function vestir(forma) {
    F = forma;
    mm = mate({}, F.TROZOS);
    piezas.forEach((_, i) => haz(i, true));
    piezas[0][0].add(luz = luzDeVia(F.MAQUINA.farol)); luz.layers.mask = hg.layers.mask;
    Object.assign(G.userData.vagon.userData, { abierto: F.abierto, hoja: F.hoja, alumbra: forma1, hazla: () => deCerca(1) });
  }
  const ult = { s: 0, t: 0, corre: 0 };
  const deCerca = (i) => { if (!piezas[i][0].userData.hecha) haz(i, false); };
  let falta = 40;
  /**
   * Cuál de las dos se dibuja. `ojo`, desde dónde se mira; `px`, los puntos de pantalla que ocupa un metro a un metro de distancia; `vivo`: la de cerca se va haciendo a ratos, antes de que alguien
   * se acerque. La que tiene la puerta abierta o la chimenea suelta va siempre con todo. Devuelve si alguna cambió.
   */
  G.userData.mira = (ojo, px, vivo) => {
    if (!F) return false;
    let otra = false;
    if (vivo && --falta < 0) { const i = piezas.findIndex(([g]) => !g.userData.hecha); if (i >= 0) { haz(i, false); falta = 14; otra = i === piezas.length - 1; } else falta = 1e9; }
    for (const [i, [g]] of piezas.entries()) {
      if (!g.visible) continue;
      const k = px / Math.max(1, ojo.distanceTo(g.position)), [cuerpo, luces, fino, van] = g.children, si = Boolean(k > (fino.visible ? LEJOS : CERCA) || (i === 1 && G.userData.vagon.userData.abre) || (!i && chimenea));
      if (si === fino.visible) continue;
      if (si) deCerca(i);
      cuerpo.visible = luces.visible = fino.visible = si; van.visible = !si; otra = true;
    }
    // La que acaba de aparecer, como iba: si no, salía un cuadro con las bielas en el suelo y el maquinista sin saludar.
    if (otra) { rueda(ult.s); viva(ult.t, ult.corre); }
    return otra;
  };
  // (876) El humo: cada bocanada nace chica y densa, se abre, se rompe por los bordes y se deshace. Es un cuadro que mira a quien mira, con el bulto y la sombra de abajo calculados en el sombreador.
  const N = 18, hg = humareda(N);
  G.add(hg);
  const PASO = 0.1;
  /** Por dónde va: de 0, cuando asoma por la izquierda de la portada, a 1, en la boca del túnel; null, si no se ve. `falta`, los segundos hasta que asome. */
  const ASOMA = 74;
  /** Lo que hace a esa hora: `s`, por dónde va la máquina; `antes(e)`, por dónde iba hace `e` segundos; `desde`, cuántos lleva de camino. */
  let hoy = null, alto = null, mal = null;
  const va = (t) => {
    // (666) La vuelta en que llega con la chimenea torcida: por dónde va, cuánto se tuerce y qué humo echa lo dice quien la endereza (oficios-diez.js).
    if (mal !== null && G.userData.averia && t >= mal && t < mal + CICLO) { const f = G.userData.averia; return { s: f(t - mal)[0], antes: (e) => f(t - mal - e)[0], desde: t - mal, y: -1, f: (e) => f(t - mal - e) }; }
    const tt = (t + 14) % CICLO, y = alto ? t - alto.R : -1;
    if (y >= 0 && y < ALTO.libre) return { s: viene(y), antes: (e) => viene(y - e), desde: y, y };
    // Mientras hay uno en el andén, el siguiente espera a que la vía quede libre.
    return alto && t >= alto.R && t - tt < alto.R + ALTO.libre ? { s: -99, antes: () => -99, desde: 0, y } : { s: INI + tt * VEL, antes: (e) => INI + (tt - e) * VEL, desde: tt, y };
  };
  G.userData.averiaEn = (t) => { mal = t; };
  /** (666) La chimenea en su propia pieza, y el humo que cambia de color, solo mientras dura la avería; `false` la devuelve a su sitio. */
  let chimenea = null, entera = null;
  G.userData.sueltaChimenea = (si = true) => {
    const cuerpo = G.children[0].children[0];
    if (si && !chimenea) {
      const [m, , c] = F.maquina(true), [cx, cy] = F.MAQUINA.chimenea;
      deCerca(0);
      entera = cuerpo.geometry; cuerpo.geometry = forma1(m);
      chimenea = new T.Mesh(forma1(c), mm); chimenea.userData.tanda = 'cerca'; chimenea.position.set(cx, cy - 0.96, 0); chimenea.castShadow = chimenea.receiveShadow = true; chimenea.layers.mask = cuerpo.layers.mask;
      G.children[0].add(chimenea);
    } else if (!si && chimenea) { G.children[0].remove(chimenea); chimenea.geometry.dispose(); cuerpo.geometry.dispose(); cuerpo.geometry = entera; chimenea = entera = null; }
    return chimenea;
  };
  /** Las ruedas dan lo que el tren avanza, y las bielas van con ellas. */
  const rueda = (s) => {
    ult.s = s;
    for (const [o, r] of giran) o.rotation.z = -s / r;
    if (!bielas.length) return;
    const { r, xs, brazo, larga: L = 1.22 } = F.MAQUINA.motriz, a = -s / r;
    for (const [l, junta, larga, emb] of bielas) {
      const w = a + (l > 0 ? 0 : -Math.PI / 2), px = Math.cos(w) * brazo, py = Math.sin(w) * brazo, x = xs[0] + px;
      junta.position.set(x, r + py, 0);
      larga.position.set(x, r + py, 0); larga.rotation.z = Math.asin(-py / L);
      emb.position.set(x + Math.sqrt(L * L - py * py), r, 0);
    }
  };
  /** Lo que hace la gente que va asomada. */
  const viva = (t, corre) => { Object.assign(ult, { t, corre }); asoman.forEach((o, i) => { if (o.obj.parent.visible && o.obj.parent.parent.visible) o.anima(t, F.gestos[i](t, corre)); }); };
  G.userData.taller = { piezas, humo: hg, /** Todo el tren con su forma fina, para retratarlo. */ fino() { piezas.forEach(([g], i) => { deCerca(i); g.children.slice(0, 4).forEach((o, j) => { o.visible = j < 3; }); }); }, tt: (t) => (t + 14) % CICLO, rueda, viva, chimenea: () => F?.MAQUINA.chimenea }; // (554) para el ramal de la playa
  G.userData.va = (t) => {
    const tt = (t + 14) % CICLO, asoma = (ASOMA - INI) / VEL, { s, y } = va(t), k = (s - ASOMA) / (BOCA - ASOMA);
    return { tren: k >= 0 && k <= 1 && !(y > ALTO.llega && y < ALTO.sale) ? k : null, falta: s < 0 ? CICLO : y >= 0 && y < ALTO.libre ? (y < asoma ? asoma - y : CICLO) : (asoma - tt + CICLO) % CICLO };
  };
  /** (543) Hoy se para: `x`, los segundos que lleva ese rato (nada, si no toca). El que se para es el primero que asome, para que nadie vea
   * desaparecer a otro; si se abre la app a medias, ya está ahí. Devuelve cuántos lleva desde que asomó. @param {number} t @param {number | null} x @param {boolean} deUna */
  G.userData.para = (t, x, deUna) => {
    if (x === null) { hoy = null; return null; }
    if (hoy === null) hoy = deUna || x > 30 ? 0 : Math.ceil((t - x + 14) / CICLO) * CICLO - 14 - (t - x);
    alto = { R: t - x + hoy };
    return x - hoy;
  };
  G.userData.vagon = Object.assign(piezas[1][0], { userData: {} }); // de donde se bajan
  G.userData.listo = () => Boolean(F);
  let tarde = false; // llegó con el valle ya a la vista: espera a que le toque entrar, para no aparecer a media vía
  if (forma) vestir(forma); else G.userData.vestir = (f) => { if (!F) { vestir(f); tarde = true; } };
  G.userData.mueve = (t) => {
    if (!F) return;
    const { s, antes, desde, f } = va(t);
    if (tarde && s > ASOMA - 8 && s < BOCA + DENTRO + 15) return;
    tarde = false;
    const v = (s - antes(0.4)) / 0.4, corre = paso(0, 3, v), [cx, cy] = F.MAQUINA.chimenea;
    // Lo que se inclina al frenar y al arrancar: el tirón de ahora y los de hace un momento.
    let tiron = 0;
    for (let e = 0; e < 2.6; e += 0.2) tiron += (antes(e) - 2 * antes(e + 0.2) + antes(e + 0.4)) * 25 * cabeceo(e + 0.1) * 0.2;
    if (f && chimenea) chimenea.rotation.z = -f(0)[1];
    piezas.forEach(([g, d], i) => {
      const q = s - d, p = en(q);
      g.visible = q < BOCA + DENTRO && q > 6;
      if (!g.visible) return;
      g.position.set(p.x, VIA, p.z);
      g.rotation.y = rumbo(q);
      for (const o of [g.children[0], g.children[1]]) { o.position.y = Math.sin(t * 9 + d) * 0.01 * corre; o.rotation.z = tope(tiron * (i ? 0.012 : 0.017), -0.03, 0.03); }
    });
    rueda(s);
    luz.visible = piezas[0][0].visible && U.uFaroles.value > 0.01;
    viva(t, corre);
    for (let i = 0; i < N; i++) {
      const k = Math.floor(desde / PASO) - i, edad = desde - k * PASO, vida = edad / (N * PASO), [, tu, da, gris] = f ? f(edad) : [0, 0, 0, 1], sale = antes(edad), sc = sale + cx + 0.95 * Math.sin(tu), a = Math.sin(k * 12.9) * 0.5 + 0.5, b = Math.sin(k * 7.7 + 1.3) * 0.5 + 0.5;
      const brio = f ? da : paso(0, 2.2, sale - antes(edad + 0.4)), tanda = k % 4, golpe = f || brio < 0.3 ? 0.8 : [1, 0.94, 0.74, 0][tanda];
      if (k < 0 || sc < 10 || !golpe || sc > BOCA + 10) { hg.userData.pon(i, 0, 0, 0, 0); continue; }
      const nace = 0.16 + 0.06 * a, r = (nace + (0.62 + 0.36 * a) * vida ** 0.62) * golpe * (f ? 0.32 + 0.68 * brio : 0.45 + 0.55 * brio), alza = 0.7 * (1 - Math.exp(-vida * 6)) + 1.15 * vida;
      if (sc > BOCA - 0.7) { // lo que echa ya adentro sale por la boca, cada vez menos
        const p = en(BOCA - 0.3), g = rumbo(BOCA - 0.3), u = vida * (1.6 + a), lejos = (sc - BOCA) / 10;
        hg.userData.pon(i, p.x - Math.cos(g) * u + (b - 0.5) * 1.1, VIA + 2.35 + 1.9 * vida + 0.3 * a, p.z + Math.sin(g) * u + (a - 0.5) * 0.8, r * 0.62 * paso(0.04, 0.2, vida), vida, a, 0.7 * (1 - lejos), gris);
        continue;
      }
      const p = en(sc);
      hg.userData.pon(i, p.x - vida * (f ? 3.4 : 1.3) - (f ? 0.95 * Math.sqrt(vida) : 0) + (a - 0.5) * 0.8 * vida, VIA + cy + 0.05 - 0.95 * (1 - Math.cos(tu)) + alza + (b - 0.5) * 0.5 * vida, p.z + (b - 0.5) * 0.9 * vida, r, vida, a, mezcla(0.96, 0.8, vida) * (f ? 0.3 + 0.7 * brio : 1), gris);
    }
    hg.instanceMatrix.needsUpdate = true;
  };
  return G;
}
