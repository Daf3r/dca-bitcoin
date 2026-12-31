// (534) El verano en la laguna: el Sábado de Gloria y la Pascua se va el pueblo entero, y en la canícula (del 15 de julio al 15 de agosto) van los
// oseznos por la tarde. Hay clavados desde el muelle, un flotador de pato al que siguen los patitos de verdad, sandía en la arena y el pescador, que
// se queja del ruido. Todo queda de este lado del lago.
import * as T from 'three';
import { entre as funde } from './camina.js';
import { BRAZADA, enLaEscalera, PELDANO, impulso } from './clavado.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { enRonda, ESCALERA as PELDANOS, MUELLE, RONDA } from './laguna.js';
import { AGUA, altura } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, max, min, floor, atan2, abs } = Math, CUERPO = 1;
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** Lo que lleva andado el rato cuando se abre la app a media tarde: el primer clavado no se hace esperar. Quien viene a pie llega antes de eso. */
const CORRE = 24;

// ── El clavado ──
/** Un clavado completo, en segundos: toma carrera, vuela, se hunde, sale riéndose, nada a la escalera, sube, se sacude y vuelve a la fila. */
const VUELTA = 18, VUELA = 4.1, CAE = 5.05, SALE = 6.1, NADA = 8, SUBE = 11.4, ARRIBA = 13.4, SECA = 14.38, VUELVE = 15.52, LISTO = 16.88;
const FILA = [45.95, 95.35], BORDE = [42.6, 95.75], CHAPUZON = [40.95, 98.1], ESCALERA = [PELDANOS, 97.4];
/** Lo que tarda en despegar: empuja con las patas, no sale disparado. */
const CARRERA = 2.29, IMPULSO = 0.2, EN_EL_BORDE = min(1, 1.05 * paso(CARRERA, VUELA + 0.35, VUELA)); // aún va corriendo cuando salta
const NADA_EN_MANO = [null, null], FASES = [VUELA, SALE, NADA, SUBE, SECA, VUELVE];
/** Lo que hace en el segundo `w`. Al cambiar de fase, la postura nueva entra poco a poco: las manos no saltan de un sitio a otro. */
function clavado(t, s, w, n, recoge) {
  const i = FASES.findLastIndex((x) => w >= x), k = i < 0 ? 1 : paso(FASES[i], FASES[i] + (i === 0 || i === 2 ? 0.58 : 0.34), w), antes = k < 1 ? fase(t, s, w, n, i - 1) : null, h = fase(t, s, w, n, i);
  const gesto = antes ? { ...funde(antes, h, max(k, 1e-4)), propio: true, monta: h.monta, zanco: (k < 0.5 ? antes : h).zanco } : h;
  if (n % 2 === 0 && w > VUELA - 0.24 && w < VUELA + 0.4) gesto.despega = (b, f, alza) => recoge(w - VUELA, b, f, alza);
  return gesto;
}
/** Por dónde va y qué hace en la fase `q` (−1, en la fila). `n`, qué vuelta es: una va de bomba y la otra de cabeza. */
function fase(t, s, w, n, q) {
  const o = s.obj, alto = s.alto, h = alto / 2, sobre = MUELLE.y, bomba = n % 2 === 0, r0 = atan2(BORDE[0] - FILA[0], BORDE[1] - FILA[1]), r1 = atan2(CHAPUZON[0] - BORDE[0], CHAPUZON[1] - BORDE[1]);
  o.rotation.order = 'YXZ';
  const pon = (x, y, z, ry, rx = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); };
  if (q < 0) {
    const k = paso(CARRERA, VUELA + 0.35, w), d = 3.37 * k; // aún va rápido al llegar al borde
    pon(mezcla(FILA[0], BORDE[0], min(1, k * 1.05)), sobre, mezcla(FILA[1], BORDE[1], min(1, k * 1.05)), r0);
    return { anda: entre(w, CARRERA, CARRERA + 0.3, VUELA, VUELA + 0.2), zanco: d / 1.68, propio: true, brinca: w > 0.43 && w < 2.23 ? ((w - 0.43) % 0.6) / 0.6 : 0, saluda: max(entre(w, 0.07, 0.75, 1.26, 1.94), bomba ? 0 : paso(3.1, VUELA, w)), brazo: 0, cielo: 0.2, manos: NADA_EN_MANO };
  }
  if (q === 0) {
    const s0 = w - VUELA, kx = s0 / (CAE - VUELA), k = (s0 < IMPULSO ? (s0 * s0) / (2 * IMPULSO) : s0 - IMPULSO / 2) / (CAE - VUELA - IMPULSO / 2), a = paso(0, 1, tope(k)), sube = 2.5 * 4 * k * (1 - k), centro = mezcla(sobre + h, AGUA + 0.2, k * k * 0.35 + k * 0.65) + (k < 1 ? sube : -9 * (k - 1));
    const gira = bomba ? 0.32 * sin(PI * tope(k)) : 2.72 * paso(0.025, 0.99, k);
    const x = mezcla(mezcla(FILA[0], BORDE[0], EN_EL_BORDE), CHAPUZON[0], min(kx, 1.15)), z = mezcla(mezcla(FILA[1], BORDE[1], EN_EL_BORDE), CHAPUZON[1], min(k, 1.15));
    // Gira alrededor de su centro, no de los pies.
    pon(x - sin(r1) * sin(gira) * h, max(centro, AGUA - 5) - cos(gira) * h, z - cos(r1) * sin(gira) * h, mezcla(r0, r1, a), gira);
    return bomba ? { propio: true, monta: 0.95 * paso(0.05, 0.35, k), manos: [V.agarra, V.agarra], baja: 0.5, cielo: 0 } : { propio: true, saluda: 1, brazo: 0, baja: 0.4, manos: NADA_EN_MANO };
  }
  if (q === 1) {
    // Sale de golpe, se queda con la cabeza fuera y levanta los brazos.
    const k = paso(SALE, SALE + 0.56, w), y = mezcla(-3.4, -1.3, k) + 0.5 * entre(w, SALE + 0.1, SALE + 0.56, SALE + 0.56, SALE + 1.06) + 0.05 * sin(t * 3);
    pon(CHAPUZON[0] + 0.25, AGUA + y, CHAPUZON[1], mezcla(r1, -0.25, k));
    return { propio: true, saluda: entre(w, SALE + 0.3, SALE + 0.8, NADA - 0.5, NADA), brazo: 0, mece: 0.8 * sin(t * 6), cielo: 0.4, manos: [V.alas, V.alas] };
  }
  // El hocico de los mayores asoma más. Dejan ese espacio al terminar la brazada y
  // se acercan cuando la nariz ya está por encima del último peldaño.
  const espacio = 0.18 + 0.14 * tope((alto - 2.6) / 0.55) * (1 - paso(SUBE + 0.78, ARRIBA, w));
  if (q === 2) {
    const largo = 0.85 * entre(w, NADA + 1.4, SUBE - 1.0, SUBE - 0.33, SUBE);
    const k = paso(NADA, SUBE, w), rumbo = atan2(ESCALERA[0] - CHAPUZON[0], ESCALERA[1] - CHAPUZON[1]);
    pon(mezcla(CHAPUZON[0] + 0.25, ESCALERA[0], k), AGUA - mezcla(1.3, 1.05, k) + mezcla(0.05 * sin(t * 3), 0.06 * sin(t * 4.2), paso(NADA, NADA + 0.45, w)), mezcla(CHAPUZON[1], ESCALERA[1] + espacio, k) + largo, mezcla(mezcla(-0.25, rumbo, paso(NADA, NADA + 0.9, w)), PI, paso(SUBE - 0.6, SUBE, w)), 0.18 * entre(w, NADA, NADA + 0.9, SUBE - 0.6, SUBE));
    const b = 0.5 + 0.5 * sin(t * 5.2);
    return { propio: true, manos: BRAZADA(b), mece: 0.5 * sin(t * 5.2), cielo: 0.3 };
  }
  if (q === 3) {
    // La punta de la bota debe pasar por encima del remate de la baranda antes de avanzar.
    const k = paso(SUBE, ARRIBA, w), llega = paso(ARRIBA, SECA, w);
    const avanza = llega - 0.24 * llega * (1 - llega);
    pon(ESCALERA[0], mezcla(AGUA - 1.05, sobre, k) + 1.32 * sin(PI * llega) + 0.16 * sin(PI * llega) * (2 * llega - 1), mezcla(ESCALERA[1] + espacio, FILA[1], avanza), PI * (1 - llega));
    return { propio: true, anda: 0.6 * max(1 - llega, 0.4), zanco: w * 1.1, manos: [0, 1].map(() => ({ capas: [[PELDANO, 1 - llega]] })) };
  }
  if (q === 4) { // se sacude como un perrito
    const k = entre(w, SECA, SECA + 0.28, VUELVE - 0.3, VUELVE);
    pon(ESCALERA[0], sobre, FILA[1], 0.26 * k * sin(t * 10));
    return { propio: true, mece: 3 * k * sin(t * 10), gira: -0.3 * k * sin(t * 10), manos: [V.alas, V.alas].map((m) => ({ capas: [[m, k * 0.8]] })) };
  }
  const k = paso(VUELVE, LISTO, w), gira = paso(LISTO - 0.2, VUELTA, w);
  pon(mezcla(ESCALERA[0], FILA[0], k), sobre, FILA[1], mezcla(PI * 0.5 * paso(VUELVE, VUELVE + 0.5, w), r0, gira));
  return { propio: true, anda: max(entre(w, VUELVE, VUELVE + 0.3, LISTO - 0.2, LISTO), 0.4 * entre(gira, 0, 0.3, 0.7, 1)), zanco: k * 1.1 + gira, manos: NADA_EN_MANO };
}

/** Lo que hace el agua: la corona, las gotas que saltan y los aros que se abren. Una llamada cada cosa, y solo mientras se ve. */
export function chapuzon() {
  const G = new T.Group(), az = semilla(77), N = 34, M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E = new T.Vector3();
  // La corona: una falda abierta con el borde en picos.
  const c = new T.LatheGeometry([[0.6, 0], [0.64, 0.2], [0.71, 0.4], [0.82, 0.6], [0.98, 0.8], [1.2, 1]].map(([x, y]) => new T.Vector2(x, y)), 96), p = c.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = atan2(p.getZ(i), p.getX(i)), y = p.getY(i), pico = 0.5 + 0.5 * sin(a * 11 + 0.9 * sin(a * 3)), k = y * y; p.setY(i, y * (0.72 + 0.28 * pico)); p.setX(i, p.getX(i) * (1 + 0.1 * k * (pico - 0.5))); p.setZ(i, p.getZ(i) * (1 + 0.1 * k * (pico - 0.5))); }
  // Del color de la laguna abajo y casi blanca arriba; se deshace mientras cae.
  c.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).map((_, i) => mezcla([0.17, 0.62, 0.7][i % 3], [0.86, 0.97, 1][i % 3], tope(p.getY(floor(i / 3)) * 1.25))), 3));
  const corona = new T.Mesh(c, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false })), g = new T.IcosahedronGeometry(0.085, 1), gotas = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#e6fbff' }), N);
  const v = Array.from({ length: N }, () => { const a = az() * 2 * PI, r = 1 + az() * 2.6; return [cos(a) * r, 3.6 + az() * 3.6, sin(a) * r, 0.5 + az() * 0.9]; });
  const aros = [0, 1, 2].map(() => { const o = new T.Mesh(new T.RingGeometry(0.84, 1, 44).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#eafcff', transparent: true, depthWrite: false })); o.renderOrder = 8; return o; });
  gotas.frustumCulled = false;
  G.add(corona, gotas, ...aros);
  enCapa(G);
  /** `u`: los segundos que hace que cayó. */
  G.userData.cae = (u) => {
    G.visible = u > 0 && u < 3.4;
    if (!G.visible) return;
    const k = u / 0.75;
    corona.visible = k < 1;
    if (corona.visible) corona.scale.set(0.75 + 0.85 * k, max(0.01, 1.35 * sin(PI * k ** 0.7)), 0.75 + 0.85 * k);
    corona.material.opacity = 0.86 * (1 - paso(0.45, 1, k));
    gotas.visible = u < 1.6;
    if (gotas.visible) { v.forEach(([x, y, z, s], i) => { const h = 0.1 + y * u - 4.9 * u * u; gotas.setMatrixAt(i, M.compose(P.set(x * u, max(h, -0.2), z * u), Q, E.setScalar(h > 0 ? s : 0))); }); gotas.instanceMatrix.needsUpdate = true; }
    aros.forEach((o, i) => { const w = tope((u - i * 0.34) / 2.2); o.visible = w > 0 && w < 1; o.scale.setScalar(0.5 + 3.4 * w ** 0.6); o.material.opacity = 0.75 * (1 - w); });
  };
  G.position.set(CHAPUZON[0], AGUA + 0.03, CHAPUZON[1]);
  G.visible = false;
  return G;
}
/** Las ondas alrededor de quien está en el agua. */
export function ondas(n) {
  const o = new T.InstancedMesh(new T.RingGeometry(0.9, 1, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#eafcff', transparent: true, opacity: 0.36, depthWrite: false }), n), M = new T.Matrix4();
  o.frustumCulled = false;
  o.renderOrder = 8;
  o.layers.set(1);
  o.userData.pon = (i, x, z, r) => { o.setMatrixAt(i, M.makeScale(max(r, 1e-4), 1, max(r, 1e-4)).setPosition(x, AGUA + 0.035, z)); o.instanceMatrix.needsUpdate = true; };
  return o;
}

// ── Lo que se lleva ──
/** El flotador de pato, puesto en la cintura: va con ella desde la casa. En medidas de oso, desde el hueso del cuerpo. */
function flotadorDePato() {
  const m = new Modelo(), Y = 15, AM = '#ffd02e';
  m.pon(new T.TorusGeometry(27.5, 8.6, 16, 40).rotateX(PI / 2), (_x, y) => (y > 2.5 ? '#ffdc55' : AM), { y: Y, sz: 0.94 });
  // El cuello y la cabeza, al frente; la cola, atrás; un ala a cada lado.
  m.tubo([[0, Y + 3, 27], [0, Y + 11, 34], [0, Y + 17, 36]], (t) => 7.4 - t * 1.2, AM, { n: 14, tramos: 10 });
  m.esfera(8.4, AM, { y: Y + 21, z: 36.5, n: 22 });
  m.pon(new T.SphereGeometry(1, 16, 10), '#ff8a2b', { y: Y + 19.4, z: 45, sx: 5, sy: 2, sz: 4.6 });
  for (const l of [-1, 1]) {
    m.esfera(1.75, '#2a1a14', { x: 4.6 * l, y: Y + 23.6, z: 42.6, n: 10 }).esfera(0.6, '#ffffff', { x: 4.9 * l, y: Y + 24.4, z: 44, n: 7 });
    m.pon(new T.SphereGeometry(1, 16, 10), '#ffbe1c', { x: 33 * l, y: Y + 3.4, z: 1, sx: 4.2, sy: 5, sz: 11, rx: -0.25 });
  }
  m.pon(new T.ConeGeometry(5.4, 13, 14), AM, { y: Y + 7, z: -31, rx: -0.75 });
  return arma(m);
}
/** La tajada de sandía, en la mano: la cáscara abajo y las puntas hacia arriba. */
const tajada = () => {
  const m = new Modelo(), corte = (r) => { const f = new T.Shape(); f.moveTo(-r, 0); f.absarc(0, 0, r, PI, 2 * PI, false); f.closePath(); return f; };
  m.en({ y: 13, z: 3, rx: -0.12 }, () => {
    m.placa(corte(15), 4.4, '#2f8a45', { bisel: 0.4, z: -2.2, curva: 26 }).placa(corte(13.4), 4.9, '#eef7d2', { bisel: 0.3, z: -2.45, y: 0.15, curva: 26 }).placa(corte(12), 5.4, '#f2484d', { bisel: 0.3, z: -2.7, y: 0.3, curva: 26 });
    for (const [x, y] of [[-6.4, -3], [-2, -4.4], [2.4, -3.4], [6.6, -3.4], [0, -8.2], [-4.6, -7.4], [4.8, -7.4]]) for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 8, 6), '#3a1d1a', { x, y, z: 2.95 * l, sx: 0.8, sy: 1.25, sz: 0.4 });
  });
  return enCapa(arma(m));
};
/** La llanta: una cámara de camión, negra, con sus parches y su válvula. El centro, a ras del agua. */
function llanta() {
  const m = new Modelo(), R = 1.12, r = 0.37;
  m.pon(new T.TorusGeometry(R, r, 18, 52).rotateX(PI / 2), (x, y, z) => (abs((x * x + z * z) ** 0.5 - R) < 0.035 && y > 0 ? '#4a515a' : '#2d3239'));
  for (const [a, c, k] of [[0.5, '#d9503f', 1], [2.7, '#e8a33a', 0.85], [4.3, '#d9503f', 0.7]]) m.en({ x: cos(a) * (R + 0.14), y: r * 0.93, z: sin(a) * (R + 0.14), ry: -a, rz: -0.38, s: k }, () => m.bloque(0.34, 0.03, 0.3, c, { r: 0.012 }).bloque(0.2, 0.036, 0.17, '#f3d9b0', { r: 0.012, y: 0.004 }));
  m.cil(0.03, 0.035, 0.2, '#c9a24a', { x: -R * 0.62, y: 0.2, z: -0.3, rz: 0.9, n: 8 });
  return arma(m);
}

/** Una sombrilla de playa: gajos de dos colores con la orilla en ondas, el palo clavado un poco de lado. */
export function sombrilla(m, x, z, a, b, { r = 2.25, alto = 5.85, ladea = 0.1, ry = 0, y = altura(x, z) } = {}) {
  m.en({ x, y, z, ry, rz: ladea }, () => {
    m.cil(0.055, 0.06, alto + 0.3, '#f4ead6', { y: alto / 2 - 0.15, n: 10 }).esfera(0.12, a, { y: alto + 0.13, n: 12 }).cil(0.3, 0.42, 0.16, '#d9b87c', { y: 0.08, n: 14 });
    const GAJOS = 10, g = new T.LatheGeometry([[0.02, 0], [0.55, -0.07], [1.15, -0.26], [1.75, -0.58], [r, -1.02], [r + 0.02, -1.24]].map(([px, py]) => new T.Vector2(px, py)), GAJOS * 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const an = atan2(p.getZ(i), p.getX(i)), q = abs(sin((an * GAJOS) / 2)), d = Math.hypot(p.getX(i), p.getZ(i)) / r; p.setY(i, p.getY(i) + (p.getY(i) < -1.1 ? 0.13 * (1 - q) : 0) - 0.05 * d * d * (1 - q)); }
    g.computeVertexNormals();
    const tinte = (px, _y, pz) => (floor(((atan2(pz, px) + PI) / (2 * PI)) * GAJOS - 1e-4) % 2 ? a : b), dentro = g.clone();
    m.pon(g, tinte, { y: alto + 0.05, de: 'tela' });
    dentro.index.array.reverse();
    dentro.computeVertexNormals();
    m.pon(dentro, tinte, { y: alto + 0.025, de: 'tela' });
    for (let i = 0; i < GAJOS; i++) { const an = (i / GAJOS) * 2 * PI; m.tubo([[0, alto - 0.05, 0], [cos(an) * 1.1, alto - 0.26, sin(an) * 1.1], [cos(an) * (r - 0.06), alto - 0.98, sin(an) * (r - 0.06)]], 0.018, '#f4ead6', { n: 5, tramos: 6 }); }
  });
}
/** Dónde se pone el petate, en la arena del otro lado del muelle: con la laguna delante. */
const PETATE = [44.2, 89.35];
/** A cuánto del centro del petate se pone cada quien, cada cuánto le ofrece otra tajada y hasta dónde la acerca: al medio, sin llegarle a la cara. */
const LADO = 1.6, OFERTA = 11, OFRECE = { en: [24, 44, 35], dedos: [0.35, 0.05, 0.9], palma: [0, 1, 0], polo: [38, 26, 6] };
/** El petate con las sandías y las sombrillas. `todos`: el día en que va el pueblo entero hay dos. */
function playa(todos) {
  const m = new Modelo(), A = 2.9, F = 1.55, [X, Z] = PETATE, piso = (x, z) => altura(X + x, Z + z), cae = (z) => atan2(piso(0, z - 0.1) - piso(0, z + 0.1), 0.2);
  // Tejido en damero, con sus franjas de color; cada tira se amolda a la arena, que baja al agua.
  m.en({ x: X, z: Z }, () => {
    const NX = 24, NZ = 13;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const cinta = [3, 5, 18, 20].includes(i), c = cinta ? ((i + j) % 2 ? '#c8493e' : '#e8903f') : (i + j) % 2 ? '#e9cf94' : '#dcbb78';
      const x = ((i + 0.5) / NX - 0.5) * A, z = ((j + 0.5) / NZ - 0.5) * F;
      m.caja(A / NX, 0.06 + ((i + j) % 2) * 0.01, F / NZ + 0.01, c, { x, y: piso(x, z) + 0.045, z, rx: cae(z) });
    }
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => { const z = (i / 8 - 0.5) * F; return [(l * A) / 2, piso((l * A) / 2, z) + 0.045, z]; }), 0.04, '#b98f4e', { n: 6, tramos: 16 });
    // Una sandía entera, media con la cara a la vista y las tajadas en una hoja de huerta.
    const raya = (x, y, z) => { const a = atan2(z, y); return sin(a * 9 + sin(x * 9) * 0.7) > 0.25 ? '#1f6b38' : '#58b35a'; }, sana = (o) => m.pon(new T.SphereGeometry(1, 40, 28), raya, { sx: 0.5, sy: 0.4, sz: 0.4, ...o });
    sana({ x: -0.95, y: piso(-0.95, -0.22) + 0.42, z: -0.22, ry: 0.3 });
    m.en({ x: 0.05, y: piso(0.05, -0.12) + 0.4, z: -0.12, rx: 0.62 }, () => {
      const media = new T.SphereGeometry(1, 40, 20, 0, 2 * PI, PI / 2, PI / 2);
      m.pon(media, raya, { sx: 0.46, sy: 0.4, sz: 0.4 });
      for (const [k, y, c] of [[1, 0, '#2f8a45'], [0.95, 0.006, '#eef7d2'], [0.86, 0.012, '#f2484d']]) m.cil(k, k, 0.02, c, { sx: 0.46, sz: 0.4, y, n: 40 });
      for (let i = 0; i < 16; i++) { const a = i * 2.4, k = 0.2 + 0.5 * ((i % 5) / 5 + 0.12); m.pon(new T.SphereGeometry(1, 7, 5), '#3a1d1a', { x: cos(a) * 0.42 * k, y: 0.026, z: sin(a) * 0.36 * k, sx: 0.014, sy: 0.008, sz: 0.024, ry: -a }); }
    });
    m.en({ x: 0.92, y: piso(0.92, 0.1) + 0.1, z: 0.1, rx: cae(0.1) }, () => m.pon(new T.SphereGeometry(1, 24, 6), '#3f9a58', { sx: 0.44, sy: 0.02, sz: 0.52, ry: 0.4 }));
    for (let i = 0; i < 4; i++) m.en({ x: 0.72 + 0.14 * i, y: piso(0.72 + 0.14 * i, 0.22 - 0.1 * i) + 0.13, z: 0.22 - 0.1 * i, ry: 0.35 + 0.1 * i, rx: -0.2 }, () => {
      const f = (k) => { const s = new T.Shape(); s.moveTo(0, 0.3 * k); s.lineTo(-0.2 * k, 0); s.quadraticCurveTo(0, -0.06 * k, 0.2 * k, 0); s.closePath(); return s; };
      m.placa(f(1), 0.05, '#f2484d', { z: -0.025, bisel: 0.004 }).tubo([[-0.2, 0.0, 0], [0, -0.035, 0], [0.2, 0.0, 0]], 0.034, '#2f8a45', { n: 6, tramos: 8 });
      for (const l of [-1, 1]) for (const [x, y] of [[-0.05, 0.08], [0.06, 0.1], [0, 0.17]]) m.pon(new T.SphereGeometry(1, 6, 5), '#3a1d1a', { x, y, z: 0.032 * l, sx: 0.012, sy: 0.02, sz: 0.005 });
    });
  });
  sombrilla(m, X - 0.05, Z - 2.1, '#e5503f', '#fff4dc', { ladea: -0.05, ry: 0.3 });
  if (todos) sombrilla(m, 28.2, 88.8, '#1f9a96', '#ffe9ad', { r: 2, ladea: 0.05, ry: 0.9, alto: 5.2 });
  return arma(m);
}

/** @param {any} c las manos del motor (momentos.js): `pieza`, `lleva` y `cinne`, que le pone algo a un hueso */
export function verano({ pieza, lleva, cinne }) {
  const en = (x, z, ry, hace, mas = {}) => [x, z, ry, hace, { y: altura(x, z), ...mas }];
  /** Qué vuelta lleva y cuánto de ella. Antes de `CORRE` espera su turno: hasta entonces puede estar llegando gente a pie. */
  const va = (u) => (u < CORRE ? [0, 0] : [ciclo(u - CORRE, VUELTA), floor((u - CORRE) / VUELTA)]);
  /** Los segundos que hace del último chapuzón, o un número grande. */
  const desde = (u) => { const [w] = va(u); return u < CORRE ? 99 : w >= CAE ? w - CAE : u - CORRE < VUELTA ? 99 : w + VUELTA - CAE; };
  const LLANTA = [36.15, 98.85], flota = (t) => [LLANTA[0] + 0.32 * sin(t * 0.13), LLANTA[1] + 0.2 * sin(t * 0.19 + 1), -0.62 + 0.26 * sin(t * 0.11)];
  const guion = (todos) => () => {
    const agua = pieza('ondas del baño', () => ondas(3)), chof = pieza('agua del clavado', chapuzon, CHAPUZON[0], AGUA + 0.03, CHAPUZON[1]), camara = pieza('flotador de llanta', llanta), pato = cinne('osezna', 'flotador de pato', CUERPO, flotadorDePato);
    const recoge = impulso();
    let donde = [0, 0, 0], buzo = null, cuadro = null;
    return {
      corre: CORRE, nada: 1, clavados: (u) => floor((u - CORRE + VUELTA - CAE) / VUELTA), fuera: todos ? ['globero'] : [],
      estan: {
        osezno: [FILA[0], FILA[1], -1.5, (u, s, t) => {
          // Al planear el camino se ensayan posiciones futuras. Solo quien nada en este cuadro toca la escalera.
          if (t === cuadro) buzo = s;
          const [w, n] = va(u);
          return u < CORRE ? clavado(t, s, 0.2 + 0.05 * sin(t), 0) : clavado(t, s, w, n, recoge);
        }, { y: MUELLE.y }],
        // En su flotador, delante de la fila: los patitos creen que el de hule es la mamá.
        osezna: en(RONDA.x, RONDA.z, 0, (_u, s, t) => {
          const a = enRonda(t), x = RONDA.x + cos(a) * RONDA.rx, z = RONDA.z + sin(a) * RONDA.rz, ola = 0.035 * sin(t * 1.9), c = ciclo(t, 13);
          s.obj.position.set(x, AGUA - 0.62 + ola, z);
          s.obj.rotation.set(0, atan2(-sin(a) * RONDA.rx, cos(a) * RONDA.rz), 0.03 * sin(t * 1.4));
          donde = [x, z, 1];
          const hola = entre(c, 4, 4.5, 7, 7.6);
          return { propio: true, manos: [{ capas: [[V.flota, 1], [V.brindis, 0.7 * entre(c, 9, 9.3, 9.6, 9.9)]] }, { capas: [[V.flota, 1]] }], saluda: hola, brazo: -1, mece: 0.6 * sin(t * 1.9), gira: 0.35 * sin(t * 0.31), cielo: 0.15 };
        }, { y: AGUA - 0.62 }),
        // El farolero trabaja de noche: a estas horas, en su llanta y con los pies al aire.
        farolero: en(LLANTA[0], LLANTA[1], -0.6, (_u, s, t) => {
          const [x, z, ry] = flota(t), a = 0.98, ola = 0.03 * sin(t * 1.5 + 1), k = s.alto / 100, c = ciclo(t, 16), come = max(entre(c, 2, 2.8, 4, 4.7), entre(c, 7, 7.8, 9, 9.7));
          s.obj.rotation.order = 'YXZ';
          s.obj.rotation.set(-a, ry, 0.03 * sin(t * 1.1));
          s.obj.position.set(x + sin(ry) * (sin(a) * 17 * k + 0.1), AGUA + 0.36 - cos(a) * 17 * k + ola, z + cos(ry) * (sin(a) * 17 * k + 0.1));
          return { propio: true, monta: 0.62, baja: 1.2 - 0.3 * come, mece: 0.3 * sin(t * 0.8), manos: [V.flota, { capas: [[V.vaso, 1], [V.boca, come]] }], gira: 0.2 * sin(t * 0.27) };
        }, { y: AGUA - 0.4 }),
        // El pescador no se va: es su muelle. Con cada chapuzón da un respingo, se vuelve y reclama.
        pescador: [MUELLE.x, MUELLE.z, -0.35, (u, _s, t) => {
          const w = desde(u), susto = w < 0.92 ? w / 0.92 : 0, ve = entre(w, 0.35, 0.9, 4.6, 5.4), grita = entre(w, 0.9, 1.3, 3.9, 4.4), no = entre(w, 4.2, 4.6, 6.2, 7);
          return { brinca: susto, gira: 0.95 * ve + 0.22 * no * sin(t * 7), baja: 0.25 * ve + 0.35 * no, mece: 0.7 * grita * sin(t * 8), saluda: grita * (0.78 + 0.22 * sin(t * 8)), brazo: -1 };
        }, { casa: true, suyo: true }],
        // Con el cartero al lado le ofrece otra tajada, que se queda a medio camino, y él enseña la que ya tiene. Sola, en la canícula, come de la suya y
        // celebra cada clavado con la mano libre.
        panadera: todos ? en(PETATE[0] - LADO, 88.1, 0.12, (_u, _s, t) => {
          const da = entre(ciclo(t, OFERTA), 1.5, 2.3, 4.6, 5.4);
          return { propio: true, manos: [{ capas: [[V.junta, 1], [V.abre, 0.6 * da]] }, { capas: [[V.vaso, 1], [OFRECE, da]] }], gira: 0.3 * da, mece: 0.35 * sin(t * 1.4) };
        }) : en(PETATE[0], 88.1, 0, (u, _s, t) => {
          const w = desde(u), ve = entre(w, 0.1, 0.6, 3.2, 4), c = ciclo(t, 12), come = (1 - ve) * max(entre(c, 1, 1.7, 2.9, 3.6), entre(c, 5, 5.7, 6.9, 7.6));
          return { propio: true, manos: [{ capas: [[V.junta, 1], [V.brindis, ve * (0.86 + 0.14 * sin(t * 9))]] }, { capas: [[V.vaso, 1], [V.boca, come]] }], baja: 0.2 * come, gira: -0.25 * ve, mece: 0.3 * sin(t * 1.4) + 0.3 * come * sin(t * 9) };
        }),
        ...(todos && {
          cartero: en(PETATE[0] + LADO, 88.2, -0.16, (_u, _s, t) => { const c = ciclo(t, OFERTA), ve = entre(c, 2, 2.6, 4.6, 5.4), come = max(entre(c, 6, 6.7, 7.7, 8.4), entre(c, 8.8, 9.4, 10.2, 10.8)); return { propio: true, manos: [{ capas: [[V.junta, 1]] }, { capas: [[V.vaso, 1], [V.boca, come], [V.chispa, 0.5 * ve]] }], baja: 0.2 * come, gira: -0.3 * ve, mece: 0.3 * sin(t * 1.1) + 0.3 * come * sin(t * 9) }; }),
          maestra: en(28.5, 90.5, 0.3, (_u, _s, t) => ({ mece: 0.2 * sin(t * 0.7) }), { suyo: true }),
          musico: en(36.8, 87.6, 0.08, (_u, _s, t) => ({ toca: 1, mece: sin(t * 2.6) })),
        }),
      },
      saca: () => [pieza(todos ? 'playa del pueblo' : 'playa', () => playa(todos), 0, 0, 0), agua, chof, camara],
      lleva: () => [pato, lleva('farolero', 'tajada', 1, tajada, V.vaso), lleva('panadera', 'tajada', 1, tajada, V.vaso), ...(todos ? [lleva('cartero', 'tajada', 1, tajada, V.vaso)] : [])],
      mueve(u, t) {
        cuadro = t;
        buzo = null;
        const [x, z, ry] = flota(t), ola = 0.03 * sin(t * 1.5 + 1);
        camara.position.set(x, AGUA + 0.12 + ola, z);
        camara.rotation.set(0.05 * sin(t * 1.3), ry, 0.05 * sin(t * 1.1 + 2), 'YXZ');
        chof.userData.cae(desde(u));
      },
      // Las ondas van con quien nada: después de mover a los osos.
      remata(u, t) {
        const [x, z] = flota(t), [w] = va(u);
        if (buzo) enLaEscalera(buzo, w - SUBE, PELDANOS, 96.7, AGUA - 1.05, MUELLE.y);
        agua.userData.pon(0, donde[0], donde[1], donde[2] * (1.12 + 0.07 * sin(t * 1.9)));
        agua.userData.pon(1, x, z, 1.62 + 0.08 * sin(t * 1.5));
        agua.userData.pon(2, buzo?.obj.position.x ?? 0, buzo?.obj.position.z ?? 0, buzo && u > CORRE && w > SALE + 0.2 && w < ARRIBA - 0.9 ? 0.74 + 0.07 * sin(t * 4) : 0);
      },
    };
  };
  return { gloria: guion(true), canicula: guion(false) };
}
