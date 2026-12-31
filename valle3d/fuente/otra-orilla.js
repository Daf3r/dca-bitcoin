// (553) Lo que se ve desde la cumbre, mirando al sur: la otra orilla del lago con sus pinos y sus luces, los cerros, los volcanes del fondo y las
// lomas del poniente, donde el tren sale de su túnel. Desde ningún otro sitio se ve: se arma la primera vez que se sube y solo se dibuja allá arriba.
import * as T from 'three';
import { brillo, halos, ventana } from './camino.js';
import { nubes } from './cielo.js';
import { OJO } from './encuadre.js';
import { EPOCA } from './epoca.js';
import { mate, RUIDO } from './materiales.js';
import { ASIENTO } from './mundo.js';
import { PUERTAS } from './pueblo.js';
import { enLaVia, siguiente } from './siguiente.js';
import { materialSuelo } from './suelo.js';
import { AGUA, altura, LIMITE, rellanos } from './terreno.js';
import { VIA } from './tren.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tinta } from './util.js';
import { pino } from './vegetacion.js';

const { abs, cos, exp, hypot, log, max, PI, sin } = Math;
const C = rellanos.osos;
/** Hacia dónde se mira: grados desde el sur, hacia el poniente. */
const RUMBO = 0.6;
/** (866) Por qué lado se le da la vuelta a la cumbre: 1, el naciente; -1, el poniente. Por ahí se ven de camino las dos puntas de la otra orilla: empieza más allá, nace del agua y acaba antes. */
const LADO = ASIENTO[0] < 0 ? -1 : 1, [DESDE, HASTA] = LADO < 0 ? [-1.5, 1.75] : [-0.6, 2.5];
/** Un punto a `R` metros de la cumbre, en el rumbo `f`. */
const alli = (f, R) => [C.x - sin(f) * R, C.z + cos(f) * R];

/** Una cadena de cerros en arco, a `R` metros de la cumbre: por cada rumbo, `cresta(f)` metros de alto; hacia acá baja en laderas con barrancos. */
function cadena({ R, fondo, cresta, de = DESDE, a = HASTA, cols, filas = 8, abajo, arriba, barranco = 0, s = 0 }) {
  const pos = [], col = [], ix = [], ca = tinta(abajo), cb = tinta(arriba), c = new T.Color();
  for (let j = 0; j <= filas; j++) for (let i = 0; i <= cols; i++) {
    const u = j / filas, f = mezcla(de, a, i / cols) + (ruido(i * 0.7 + s, j) - 0.5) * 0.004, H = cresta(f) * paso(a, a - 0.35, f) * (LADO < 0 ? paso(de, de + 0.4, f) : 1), k = f * 46 + s;
    const surco = (1 - abs(2 * ruido(k * 0.9 + u * 0.7, u * 1.3 + s) - 1) - 0.5) * barranco * u * (1 - u) * 4, [x, z] = alli(f, R - fondo * (1 - u) + (ruido(k * 0.6, 4 + s) - 0.5) * fondo * 0.3 * (1 - u));
    pos.push(x, mezcla(-3, H, u ** 1.35) + surco * H * 0.4, z);
    c.copy(ca).lerp(cb, u * 0.8 + ruido(k * 0.5, u * 5) * 0.3).toArray(col, col.length);
    if (i < cols && j < filas) { const q = j * (cols + 1) + i; ix.push(q, q + 1, q + cols + 1, q + 1, q + cols + 2, q + cols + 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** La orilla de enfrente: baja y con bosque. */
const ORILLA = (f) => 17 + (fbm(f * 5 + 3, 2) - 0.5) * 26;

// ── El poniente ──
/** Donde el tren sale a cielo abierto: la loma del túnel, y su boca. */
const LOMA = [-175, 30], BOCA = -152.5;
/** La altura del suelo más allá de donde acaba el terreno del valle. */
function poniente(x, z) {
  const base = altura(LIMITE.x0, z), lejos = paso(-150, -176, x), costa = paso(160, 147, z + (ruido(x * 0.03, 2) - 0.5) * 30 * lejos) * paso(10, 46, z + (ruido(x * 0.04, 7) - 0.5) * 20 * lejos) * paso(-452, -395, x + (ruido(z * 0.05, 3) - 0.5) * 40);
  const sube = paso(-164, -300, x), cerro = 30 * sube * (0.45 + 1.1 * fbm(x * 0.013 + 4, z * 0.016)) * paso(152, 104, z) * paso(20, 66, z);
  const loma = 23 * paso(24, 8, hypot(x - LOMA[0], (z - LOMA[1]) * 1.05) + (ruido(x * 0.13, z * 0.13) - 0.5) * 5);
  return max(mezcla(base, mezcla(-4.6, 2.2 + cerro, costa), lejos), loma - 4.6);
}
function lomas() {
  const x0 = LIMITE.x0, n = 62, m = 44, pos = [], zona = [], ix = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const u = i / n, borde = i === 0 || i === n || j === 0 || j === m ? 0 : 1, x = x0 - 310 * u ** 1.35 + (ruido(i, j * 3) - 0.5) * 2.4 * borde, z = mezcla(-6, 190, j / m) + (ruido(i * 3, j) - 0.5) * 2.4 * borde, y = poniente(x, z);
    pos.push(x, y, z);
    zona.push(paso(AGUA + 0.8, AGUA + 0.35, y), 0, 0, 0);
    if (i < n && j < m) { const q = i * (m + 1) + j; ix.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('zona', new T.Float32BufferAttribute(zona, 4));
  g.setAttribute('sendero', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
  g.setIndex(ix);
  g.computeVertexNormals();
  return new T.Mesh(g, materialSuelo({ cen: new T.Vector3(LOMA[0], 24, LOMA[1]), nieve: 99, roca: 99 }));
}
/** La boca del túnel del poniente, de los mismos sillares que la de la montaña. En la maqueta (622) va en otro sitio y es menos honda. */
export function boca(enX = BOCA, enZ = 30.6, hondo = 11) {
  const m = new Modelo(), P = '#cdbb98', PC = '#e4d6b6', PO = '#b09c78', R = 1.6, H = 2.95, y0 = VIA - 0.25;
  m.en({ x: enX, y: 0, z: enZ, ry: PI / 2 }, () => {
    const f = new T.Shape();
    f.moveTo(-3.4, -5).lineTo(-3.4, y0 + H + 1.15).lineTo(3.4, y0 + H + 1.15).lineTo(3.4, -5).lineTo(R, -5).lineTo(R, y0 + H - R).absarc(0, y0 + H - R, R, 0, PI, false).lineTo(-R, -5).lineTo(-3.4, -5);
    m.placa(f, hondo, P, { z: -hondo, curva: 12 });
    m.bloque(7.6, 0.45, hondo + 0.3, PC, { y: y0 + H + 1.3, z: 0.1 - hondo / 2, r: 0.08 });
    for (let k = 0; k < 11; k++) { const a = ((k + 0.5) / 11) * PI; m.bloque(0.56, k === 5 ? 0.95 : 0.7, 0.24, k % 2 ? PC : PO, { x: cos(a) * (R + 0.3), y: y0 + H - R + sin(a) * (R + 0.3), z: 0.05, rz: a - PI / 2, r: 0.05 }); }
    m.caja(R * 2, y0 + H + 4, 0.1, '#0d0a14', { y: (y0 + H - 4) / 2 - 0.4, z: -1.6 });
  });
  return m.geometria();
}

/** Las casas por detrás: dos ventanas en cada una, que de noche se encienden como las de adelante. */
function espaldas() {
  const m = new Modelo(), v = new Modelo(), hal = [];
  PUERTAS.forEach(([x, y, z, ry], i) => {
    const d = [4.9, 4.6, 4.5][i] ?? 4.4, atras = (k, fuera) => [x - sin(ry) * (d + 0.2 + fuera) + cos(ry) * k, z - cos(ry) * (d + 0.2 + fuera) - sin(ry) * k];
    for (const k of [-1.35, 1.35]) {
      const [a, b] = atras(k, 0.01), [e, f] = atras(k, 0.5);
      ventana(m, v, a, y - 0.05, b, 1, 1, '#fff1d8', { ry: ry + PI });
      hal.push([e, y - 0.1, f, 3.6]);
    }
  });
  return [new T.Mesh(m.geometria(), mate()), new T.Mesh(v.geometria(), brillo({ vertexColors: true })), hal];
}

/** Los árboles: `lista` de [x, y, z, talla]. */
function plantados(geo, material, lista, az, tonos) {
  const im = new T.InstancedMesh(geo, material, lista.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
  lista.forEach(([x, y, z, s], i) => {
    im.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set((az() - 0.5) * 0.06, az() * 6.3, (az() - 0.5) * 0.06)), new T.Vector3(s, s * (0.9 + az() * 0.5), s)));
    im.setColorAt(i, c.set(tonos[Math.floor(az() * tonos.length)]).multiplyScalar(0.78 + az() * 0.4));
  });
  im.frustumCulled = false;
  return im;
}

function arma() {
  const G = new T.Group(), TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), smoothstep(0., .15, uNoche));', liso = mate({}, { color: TINTE });
  const b = (base, amp, k, s) => (f) => base + (fbm(f * k + s, s, 3) - 0.5) * amp;
  // Los volcanes: uno de dos picos, como el Chichontepec, y otro solo, más allá.
  const cono = (f, en, alto, an) => alto * exp(-(abs((f - en) / an) ** 1.25) * 1.5), lejano = b(82, 60, 6, 5);
  const volcanes = (f) => max(lejano(f), cono(f, 0.25, 226, 0.17), cono(f, 0.345, 196, 0.15), cono(f, -0.16, 170, 0.18));
  G.add(new T.Mesh(cadena({ R: 1300, fondo: 280, cresta: volcanes, cols: 230, filas: 11, abajo: '#6f9c86', arriba: '#87a7a4', barranco: 0.7, s: 3 }), liso));
  G.add(new T.Mesh(cadena({ R: 960, fondo: 150, cresta: b(74, 70, 7, 9), cols: 185, abajo: '#4f8a72', arriba: '#6aa286', barranco: 0.5, s: 11 }), liso));
  G.add(new T.Mesh(cadena({ R: 720, fondo: 130, cresta: b(46, 46, 8, 21), cols: 185, abajo: '#3d7a5c', arriba: '#5b9a70', barranco: 0.4, s: 23 }), liso));
  // La orilla de enfrente, que en la época seca también se dora (530).
  const R = 520, fondo = 110, seca = mate({}, { cabeza: `${RUIDO}\n${EPOCA}`, color: `if (uSeca > .004) diffuseColor.rgb = secado(diffuseColor.rgb, clamp(ruido(vMundo.xz*vec2(.030, .06) + 3.), 0., 1.), .72);\n${TINTE}` });
  G.add(new T.Mesh(cadena({ R, fondo, cresta: ORILLA, cols: 210, filas: 7, abajo: '#6ba65a', arriba: '#3f7f52', barranco: 0.25, s: 31 }), seca));
  const az = semilla(53), pinos = [], copas = [];
  for (let i = 0; i < 1100; i++) {
    const f = mezcla(DESDE, HASTA - 0.3, az()), u = 0.2 + 0.8 * az() ** 0.7, [x, z] = alli(f, R - fondo * (1 - u)), y = mezcla(-3, ORILLA(f), u ** 1.35);
    if (y > 0.2 && fbm(f * 17, 6) > 0.36 && !enLaVia(f, R - fondo * (1 - u))) pinos.push([x, y - 0.6, z, 1.7 + az() * 1.4]);
  }
  for (let i = 0; i < 560; i++) {
    const x = mezcla(-156, -400, az()), z = mezcla(16, 170, az()), y = poniente(x, z), junto = abs(z - 30.6) < 7 && x > -166;
    if (y < 0.5 || junto || ruido(x * 0.03 + 5, z * 0.035) < 0.4) continue;
    if (az() < 0.66) pinos.push([x, y - 0.3, z, 1.7 + az() * 1.3]); else copas.push([x, y + 1.6 + az() * 0.4, z, 2.2 + az() * 1.4]);
  }
  G.add(plantados(pino(6), mate({ side: T.DoubleSide }), pinos, az, ['#ffffff', '#dcefdc', '#c4dfcc']));
  const bola = new T.IcosahedronGeometry(1, 1).scale(1, 0.86, 1);
  G.add(plantados(bola, mate({ vertexColors: false, flatShading: true }, { cabeza: `${RUIDO}\n${EPOCA}`, color: `if (uSeca > .004) diffuseColor.rgb = secado(diffuseColor.rgb, .5, .5);` }), copas, az, ['#4f8f45', '#5e9a48', '#467f42', '#c98a35']));
  G.add(lomas(), new T.Mesh(boca(), mate()));
  // De noche, las ventanas de quien vive enfrente.
  const luces = [];
  for (const [f0, n, an] of [[0.18, 7, 0.09], [0.62, 12, 0.13], [0.95, 6, 0.08]]) for (let i = 0; i < n; i++) { const f = f0 + (az() - 0.5) * 2 * an, u = 0.22 + az() * 0.3, [x, z] = alli(f, R - fondo * (1 - u)); luces.push([x, mezcla(-3, ORILLA(f), u ** 1.35) + 3, z, 6 + az() * 4]); }
  const [marcos, vidrios, hal] = espaldas();
  G.add(marcos, vidrios, halos(luces, '#ffb45a', 0.8), halos(hal, '#ffa040', 0.55));
  const n = nubes();
  n.rotation.y = PI - RUMBO;
  n.position.set(C.x, 26, C.z).sub(OJO.clone().setY(0).applyEuler(n.rotation));
  const otra = siguiente(alli, /** @type {T.Mesh} */ (n.children[0]), TINTE);
  G.add(n, otra.grupo);
  return { G, otra };
}

/**
 * La otra orilla y el agua que llega hasta ella. `lago`: el espejo del valle (agua.js), que allá arriba se alarga.
 * @param {T.Object3D} lago
 */
export function otraOrilla(lago) {
  const G = new T.Group(), z = lago.position.z;
  let otra = /** @type {ReturnType<typeof siguiente> | null} */ (null);
  G.visible = false;
  return {
    grupo: G,
    /** La primera vez, la arma. `true`: hay algo nuevo que compilar. */
    prepara() { if (otra) return false; const q = arma(); otra = q.otra; G.add(q.G); return true; },
    /** (555) Las nubes que destapan la montaña que sigue, y el tren de enfrente. */
    mueve(t, dt, como) { if (G.visible) otra?.mueve(t, dt, como); },
    get abre() { return otra?.abre ?? 0; },
    /** `lejos`: que el agua se alargue también sin la otra orilla: desde el aire se veía dónde acababa. (562) */
    ve(si, lejos = si) {
      if (G.visible === si && lago.scale.y > 1 === lejos) return;
      G.visible = si;
      lago.scale.set(lejos && !si ? 2.4 : 1, lejos ? 2.5 : 1, 1);
      lago.position.z = lejos ? 500 : z;
      lago.updateMatrixWorld();
    },
  };
}

/** Dónde se sienta uno: detrás de los tres, que ya están en rueda (en-rueda.js), con el pueblo, el cafetal y el lago abajo. De pie se mira más abierto y
 * hacia el poniente, para que quepan ellos y la montaña que sigue. Cada mapa se sienta donde su montaña no lo tapa (mundo.js: `ASIENTO`). */
export function asiento(as) {
  const [x0, x1, y, z, r0, r1, r2, c0, c1, f0, f1] = ASIENTO, v = paso(0.46, 1.4, as), w = paso(1.78, 2.4, as), rumbo = mezcla(r0, r1, v) + r2 * w, cae = mezcla(c0, c1, v) + 0.03 * w, d = 90, p = new T.Vector3(C.x + mezcla(x0, x1, v), C.y + y, C.z + z);
  return { p, o: new T.Vector3(p.x - sin(rumbo) * cos(cae) * d, p.y - sin(cae) * d, p.z + cos(rumbo) * cos(cae) * d), fov: mezcla(f0, f1, v) + 4 * w, aire: 0.1 };
}

const POLAR = (p) => { const a = Math.atan2((p.x - C.x) * LADO, p.z - C.z); return [a < -PI * 0.55 ? a + 2 * PI : a, max(3, hypot(p.x - C.x, p.z - C.z))]; };
/**
 * El vuelo hasta allá arriba, o de vuelta: primero se acerca a la cumbre y después le da la vuelta por el lado de su asiento, sin dejar de mirar a los tres.
 * @param {{ p: T.Vector3, o: T.Vector3, fov: number, aire: number }} a @param {{ p: T.Vector3, o: T.Vector3, fov: number, aire: number }} b
 * @param {number} k @param {boolean} sube @param {boolean} [antes] si se acerca antes de dar la vuelta: así pasa por dentro de lo que hay detrás del asiento
 */
export function vuelo(a, b, k, sube, antes = LADO < 0) {
  if (!sube) [a, b, k] = [b, a, 1 - k];
  if (k <= 0) return { ...a, p: a.p.clone(), o: a.o.clone() };
  if (k >= 1) return { ...b, p: b.p.clone(), o: b.o.clone() };
  const [ga, ra] = POLAR(a.p), [gb, rb] = POLAR(b.p), r = exp(mezcla(log(ra), log(rb), antes ? k * (1.5 - 0.5 * k * k) : k)), g = mezcla(ga, gb, paso(0.3, 1, k)), ellos = new T.Vector3(C.x, C.y + 3, C.z);
  const y = mezcla(a.p.y, b.p.y, paso(0, 0.75, k)), o = a.o.clone().lerp(ellos, paso(0, 0.45, k)).lerp(b.o, paso(0.6, 1, k));
  return { p: new T.Vector3(C.x + sin(g) * r * LADO, y, C.z + cos(g) * r), o, fov: mezcla(a.fov, b.fov, k), aire: mezcla(a.aire, b.aire, k) };
}
