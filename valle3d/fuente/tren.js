// El viaducto y el tren: la vía viene del oeste sobre el lago, gira y entra en el espolón de roca junto al pueblo.
import * as T from 'three';
import { baranda } from './aldea.js';
import { anden } from './anden.js';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { tela, viste } from './tinta.js';
import { boca, luzDeBoca } from './tunel.js';
import { Modelo, paso, semilla } from './util.js';
import { VIA_SUYA } from './via-suya.js';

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

export function viaducto() {
  const m = new Modelo('viaducto'), { P, PO, PC } = VIA_SUYA?.tonos ?? { P: '#d8c7a2', PO: '#b7a37f', PC: '#ecdfc0' }, vano = 5.4, n = Math.floor((BOCA + 1) / vano), az = semilla(3);
  for (let i = 0; i < n; i++) {
    const s = BOCA - (i + 0.5) * vano + 0.4, p = en(s), ry = rumbo(s), L = vano + 0.16, r = vano / 2 - 0.62;
    m.en({ x: p.x, y: 0, z: p.z, ry }, () => {
      if (VIA_SUYA) return VIA_SUYA.claro(m, L, VIA, i, az);
      // Un arco: el muro con su hueco, el anillo de dovelas y el pilar de la derecha.
      const f = new T.Shape(), alto = VIA - 0.55, base = alto - 0.55 - r;
      f.moveTo(-L / 2, -5).lineTo(-L / 2, alto).lineTo(L / 2, alto).lineTo(L / 2, -5).lineTo(r, -5).lineTo(r, base).absarc(0, base, r, 0, Math.PI, false).lineTo(-r, -5).lineTo(-L / 2, -5);
      m.placa(f, 1.9, P, { z: -0.95, curva: 14 });
      m.raso = true; // (874) lo pegado al muro y al tablero: su sombra ya la hacen ellos
      for (let k = 0; k < 13; k++) {
        const a = ((k + 0.5) / 13) * Math.PI;
        m.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16, k % 2 ? PC : '#cdb98f', { x: Math.cos(a) * (r + 0.24), y: base + Math.sin(a) * (r + 0.24), z: 0.98, rz: a - Math.PI / 2 });
      }
      for (const l of [-1, 1]) {
        m.bloque(1.36, 0.3, 0.3, PC, { x: L / 2 - 0.05, y: base - 0.05, z: 1.0 * l, r: 0.05 });
        if (l > 0) for (let k = 0; k < 4; k++) m.bloque(0.42 + az() * 0.3, 0.26, 0.05, az() < 0.5 ? PO : PC, { x: L / 2 - 0.05 + (az() - 0.5) * 0.5, y: base - 0.6 - k * 0.55, z: 0.97 * l, r: 0.02 });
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
  // La boca del túnel, de sillares, con su farol.
  const b = en(BOCA), rb = rumbo(BOCA), v = new Modelo();
  m.en({ x: b.x, y: 0, z: b.z, ry: rb - Math.PI / 2 }, () => {
    boca(m, v, { x: b.x, y: 0, z: b.z, ry: rb - Math.PI / 2 }, { VIA, P, PO, PC });
  });
  const focos = viste('anden', [m], () => anden(m, v)); // (543)
  const g = new T.Mesh(m.geometria(VIA_SUYA?.chica), mate()), w = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), G = new T.Group();
  g.castShadow = g.receiveShadow = true;
  G.add(g, w);
  const luz = luzDeBoca([b.x, VIA + 1.75, b.z, rb - Math.PI / 2]);
  if (luz) G.add(luz);
  G.userData.farol = [b.x, VIA + 5.6, b.z, 4.2];
  G.userData.focos = focos;
  return G;
}

function ruedas(m, xs, r, c = '#2a2f3a') {
  for (const x of xs) for (const l of [-1, 1]) m.cil(r, r, 0.12, c, { x, y: r, z: 0.56 * l, rx: Math.PI / 2, n: 18 }).cil(r * 0.62, r * 0.62, 0.05, '#e0452f', { x, y: r, z: 0.64 * l, rx: Math.PI / 2, n: 16 }).cil(r * 0.2, r * 0.2, 0.06, '#ffce5a', { x, y: r, z: 0.67 * l, rx: Math.PI / 2, n: 10 });
}
/** `suelta`: con la chimenea en su propia pieza, para que un día llegue torcida (666). */
export function maquina(suelta = false) {
  const m = new Modelo('tren'), c = suelta ? new Modelo('tren') : m, v = new Modelo(), A = '#1d5f6e', AO = '#17303d', R = '#e0452f', O = '#ffce5a';
  ruedas(m, [-1.35, -0.45], 0.44);
  ruedas(m, [0.55, 1.2], 0.3);
  m.bloque(4.1, 0.26, 1.15, AO, { y: 0.66, r: 0.05 });
  m.cil(0.6, 0.6, 2.45, A, { x: 0.55, y: 1.35, rz: Math.PI / 2, n: 24 }).cil(0.66, 0.66, 0.2, AO, { x: 1.78, y: 1.35, rz: Math.PI / 2, n: 24 }).cil(0.5, 0.42, 0.1, O, { x: 1.92, y: 1.35, rz: -Math.PI / 2, n: 20 });
  for (const x of [-0.15, 0.5, 1.15]) m.cil(0.625, 0.625, 0.09, O, { x, y: 1.35, rz: Math.PI / 2, n: 24 });
  c.torno([[0.2, 0], [0.17, 0.5], [0.24, 0.62], [0.36, 0.82], [0.36, 0.92], [0.27, 0.92], [0.22, 0.7]], AO, suelta ? { y: -0.04, n: 18 } : { x: 1.35, y: 1.86, n: 18 });
  m.torno([[0.28, 0], [0.26, 0.22], [0.13, 0.38], [0, 0.42]], O, { x: 0.55, y: 1.88, n: 16 });
  m.torno([[0.19, 0], [0.18, 0.16], [0.09, 0.26], [0, 0.28]], R, { x: -0.05, y: 1.9, n: 14 });
  m.bloque(1.35, 1.5, 1.35, R, { x: -1.3, y: 1.5, r: 0.07 }).bloque(1.75, 0.14, 1.65, AO, { x: -1.3, y: 2.36, r: 0.06 }).bloque(1.42, 0.12, 1.42, O, { x: -1.3, y: 1.02, r: 0.03 });
  for (const l of [-1, 1]) v.caja(0.7, 0.55, 0.05, '#4c7f8a', { x: -1.3, y: 1.8, z: 0.68 * l });
  v.caja(0.05, 0.5, 0.85, '#4c7f8a', { x: -0.62, y: 1.85 });
  m.pon(new T.CylinderGeometry(0.1, 0.62, 0.7, 4, 1).rotateY(Math.PI / 4).rotateZ(-0.5), R, { x: 2.05, y: 0.4, sz: 1.05, sy: 0.7 });
  m.cil(0.2, 0.2, 0.2, O, { x: 1.95, y: 2.02, rz: Math.PI / 2, n: 14 });
  v.cil(0.15, 0.15, 0.05, '#fff6d8', { x: 2.06, y: 2.02, rz: Math.PI / 2, n: 12 });
  VIA_SUYA?.maquina(m);
  return [m, v, 4.9, c];
}
/** Lo ancho de la puerta: que quepa quien baja con todo y sombrero. */
export const PUERTA_VAGON = 1.28;
/** Un vagón. Con `abierto`, sin la puerta de este lado y con su hueco de verdad adentro: es el que se usa mientras alguien sube o baja (forasteros.js). */
export function vagon(color, oscuro, abierto = false) {
  const m = new Modelo('tren'), v = new Modelo(), C = '#fff0d2';
  ruedas(m, [-1.35, -0.85, 0.85, 1.35], 0.27);
  const W = PUERTA_VAGON, h = W / 2;
  /** Una pieza de lado a lado; si está abierto, en dos mitades y con el fondo detrás. */
  const tramo = (an, al, f, c, y, r) => {
    if (!abierto) return m.bloque(an, al, f, c, { y, r });
    for (const s of [-1, 1]) m.bloque(an / 2 - h, al, f, c, { x: s * (an / 4 + h / 2), y, r });
    return m.bloque(W + 0.1, al, 0.12, c, { y, z: 0.06 - f / 2, r: 0.02 });
  };
  m.bloque(4.2, 0.2, 1.2, '#2a2f3a', { y: 0.6, r: 0.04 });
  tramo(4.0, 0.82, 1.35, color, 1.12, 0.06);
  tramo(4.04, 0.1, 1.4, '#ffce5a', 1.5, 0.03);
  tramo(3.9, 0.72, 1.28, C, 1.88, 0.05);
  if (abierto) { // por dentro: madera oscura, el piso y la ventana del otro lado
    m.caja(W, 1.5, 0.03, '#5a3d33', { y: 1.46, z: -0.52 }).caja(W, 0.05, 1.18, '#453029', { y: 0.72, z: 0.06 }).caja(W, 0.04, 1.18, '#2c1f22', { y: 2.21, z: 0.06 });
    for (const s of [-1, 1]) m.caja(0.03, 1.5, 1.16, '#3a282a', { x: s * (h - 0.005), y: 1.46, z: 0.05 });
    v.caja(0.62, 0.46, 0.03, '#4c7f8a', { y: 1.86, z: -0.49 });
  }
  m.torno([[0.0, 0.36], [0.4, 0.31], [0.72, 0.13], [0.8, 0]], oscuro, { y: 2.22, sx: 2.72, n: 24 }).bloque(4.3, 0.1, 1.56, oscuro, { y: 2.24, r: 0.04 });
  for (const l of [-1, 1]) {
    for (const x of [-1.6, -1.01, 1.01, 1.6]) v.caja(0.5, 0.46, 0.05, '#4c7f8a', { x, y: 1.9, z: 0.65 * l });
    // La puerta, al medio, con su ventanita y su estribo.
    m.caja(W, 0.07, 0.24, '#2a2f3a', { y: 0.62, z: 0.74 * l });
    if (abierto && l > 0) { // solo el marco: la hoja la mueve forasteros.js
      for (const s of [-1, 1]) m.bloque(0.08, 1.52, 0.06, oscuro, { x: s * (h + 0.04), y: 1.47, z: 0.67, r: 0.02 });
      m.bloque(W + 0.16, 0.08, 0.06, oscuro, { y: 2.19, z: 0.67, r: 0.02 }).caja(W, 0.04, 0.04, '#ffce5a', { y: 0.73, z: 0.66 });
      continue;
    }
    m.bloque(W + 0.16, 1.52, 0.06, oscuro, { y: 1.47, z: 0.67 * l, r: 0.03 }).bloque(W, 1.42, 0.06, color, { y: 1.45, z: 0.69 * l, r: 0.03 }).esfera(0.04, '#ffce5a', { x: 0.5, y: 1.4, z: 0.73 * l, n: 8 });
    v.caja(0.56, 0.46, 0.04, '#4c7f8a', { y: 1.84, z: 0.72 * l });
  }
  m.bloque(0.5, 0.12, 0.2, '#2a2f3a', { x: 2.25, y: 0.6, r: 0.03 });
  VIA_SUYA?.vagon(m);
  return [m, v, 4.75];
}
const VEL = 5.6, CICLO = 64, INI = 20;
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
/** El tren y su humo. `mueve(t)` lo lleva por la vía; al entrar en el túnel cada pieza se esconde. */
export function tren() {
  const G = new T.Group(), mm = mate(), mv = brillo({ vertexColors: true }), piezas = [];
  let atras = 0;
  for (const [m, v, largo] of [maquina(), vagon('#e0563a', '#8f2f2a'), vagon('#1f8f8c', '#155f66'), vagon(tela('ultimoCoche', '#e0563a'), tela('ultimoCoche', '#8f2f2a'))]) {
    const a = new T.Mesh(m.geometria(), mm), b = new T.Mesh(v.geometria(), mv), g = new T.Group();
    a.castShadow = a.receiveShadow = true;
    g.add(a, b);
    G.add(g);
    piezas.push([g, atras + (piezas.length ? largo / 2 : 0)]);
    atras += piezas.length === 1 ? 2.35 : largo;
  }
  // El humo: copos que se montan unos sobre otros, crecen, se quedan atrás y se deshacen. Su sitio sale del tiempo: no guarda nada.
  const N = 42, hg = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mate({ vertexColors: false, color: '#ffffff' }, { brillo: 'vec3 hu = mix(vec3(.90,.91,.93), vec3(.30,.36,.56), smoothstep(.5, 1., uNoche))*mix(vec3(1.), vec3(1.,.80,.76), 4.*uNoche*(1. - uNoche)); \n#ifdef USE_COLOR\n hu *= vec3(vColor);\n#endif\n outgoingLight = mix(outgoingLight*.9, hu, .5 + .25*normal.y);' }), N), M = new T.Matrix4(), GRIS = new T.Color();
  hg.frustumCulled = false;
  G.add(hg);
  const PASO = 0.11;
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
      const [m, , , c] = maquina(true);
      entera = cuerpo.geometry; cuerpo.geometry = m.geometria();
      chimenea = new T.Mesh(c.geometria(), mm); chimenea.position.set(1.35, 1.9, 0); chimenea.castShadow = chimenea.receiveShadow = true; chimenea.layers.mask = cuerpo.layers.mask;
      G.children[0].add(chimenea);
      for (let i = 0; i < N; i++) hg.setColorAt(i, GRIS.setScalar(1)); // desde antes, para que el material ya esté listo
    } else if (!si && chimenea) { G.children[0].remove(chimenea); chimenea.geometry.dispose(); cuerpo.geometry.dispose(); cuerpo.geometry = entera; chimenea = entera = null; }
    return chimenea;
  };
  G.userData.taller = { piezas, humo: hg, tt: (t) => (t + 14) % CICLO }; // (554) para el ramal de la playa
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
  G.userData.vagon = Object.assign(piezas[1][0], { userData: { color: '#e0563a', oscuro: '#8f2f2a' } }); // de donde se bajan
  G.userData.mueve = (t) => {
    const { s, antes, desde, f } = va(t), corre = paso(0, 1.2, s - antes(0.4));
    if (f && chimenea) chimenea.rotation.z = -f(0)[1];
    piezas.forEach(([g, d]) => {
      const q = s - d, p = en(q);
      g.visible = q < BOCA + 2.5 && q > 6;
      if (!g.visible) return;
      g.position.set(p.x, VIA + Math.sin(t * 9 + d) * 0.012 * corre, p.z);
      g.rotation.y = rumbo(q);
    });
    for (let i = 0; i < N; i++) {
      const k = Math.floor(desde / PASO) - i, edad = desde - k * PASO, vida = edad / (N * PASO), [, tu, da, gris] = f ? f(edad) : [0, 0, 0, 1], sc = antes(edad) + 1.35 + 0.95 * Math.sin(tu), brio = f ? da : paso(0, 2.2, sc - antes(edad + 0.4) - 1.35);
      if (f || hg.instanceColor) hg.setColorAt(i, GRIS.setScalar(gris));
      if (sc > BOCA - 0.8 || k < 0 || sc < 10) {
        hg.setMatrixAt(i, M.makeScale(0, 0, 0));
        continue;
      }
      const p = en(sc), a = Math.sin(k * 12.9) * 0.5 + 0.5, r = (0.34 + Math.sqrt(vida) * (0.6 + a * 0.42)) * (1 - paso(0.72, 1, vida)) * (f ? 0.08 + 0.92 * brio : 0.42 + 0.58 * brio); // parado, apenas resopla
      M.makeScale(r, r * 0.92, r).setPosition(p.x - vida * (f ? 3.4 : 1.1) - (f ? 0.95 * Math.sqrt(vida) : 0) + (a - 0.5) * 0.7 * vida, VIA + 2.85 - 0.95 * (1 - Math.cos(tu)) + Math.sqrt(vida) * 2.3 + Math.sin(k * 5.1) * 0.35 * vida, p.z + Math.sin(k * 7.7) * 0.5 * vida);
      hg.setMatrixAt(i, M);
    }
    hg.instanceMatrix.needsUpdate = true;
    if (hg.instanceColor) hg.instanceColor.needsUpdate = true;
  };
  return G;
}
