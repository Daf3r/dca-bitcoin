// La laguna: el muelle del pescador, su barca y los patos. En el lago grande, un velero.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { patos } from './patos.js';
import { AGUA } from './terreno.js';
import { mezcla, Modelo, semilla } from './util.js';

export const MUELLE = { x: 38.7, z: 95.6, y: 0.62 };
/** La cubeta de lo pescado, en el muelle: [x, z]. */
export const CUBETA = [MUELLE.x + 2.6, 95.95];
/** A qué altura del muelle está la escalera. */
export const ESCALERA = 44.85;
/** La vuelta corta, cuando hay gente en el agua: la osezna va delante con su flotador (verano.js). */
export const RONDA = { x: 32.9, z: 93.9, rx: 2.15, rz: 1.4 };
/** Por qué ángulo de esa vuelta va quien nada en el segundo `t`, y el de quien va `d` metros detrás: así nadie se le monta a nadie en las curvas. */
export const enRonda = (t, d = 0) => { let a = t * 0.085 + 0.5; for (let i = 0; i < 16 && d; i++) a -= d / 16 / Math.hypot(RONDA.rx * Math.sin(a), RONDA.rz * Math.cos(a)); return a; };
/** El puentecito que cruza el arroyo, entre el muelle y el prado: por ahí va el pescador a la plaza. `y(x)`: a qué altura se pisa. */
export const PUENTE = { x0: 44.1, x1: 50.1, z: 101.7, ancho: 1.9, y: (x) => 0.4 + 0.72 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 44.1) / 6))) };
/** Una vuelta en óvalo que se recorre por metros, para que la fila no se apriete en las puntas: [x, z, hacia dónde mira]. */
function vuelta(cx, cz, rx, rz, ry, n = 240) {
  const c = Math.cos(ry), s = Math.sin(ry), D = [0], en = (a) => { const u = Math.cos(a) * rx, v = Math.sin(a) * rz; return [cx + u * c + v * s, cz - u * s + v * c]; };
  for (let i = 1; i <= n; i++) { const [a, b] = en(((i - 1) / n) * Math.PI * 2), [c, d] = en((i / n) * Math.PI * 2); D.push(D[i - 1] + Math.hypot(c - a, d - b)); }
  return Object.assign((d) => {
    const u = ((d % D[n]) + D[n]) % D[n];
    let i = 1;
    while (D[i] < u) i++;
    const a = ((i - 1 + (u - D[i - 1]) / (D[i] - D[i - 1])) / n) * Math.PI * 2;
    return [...en(a), Math.atan2(-Math.cos(a) * rz, -Math.sin(a) * rx) + ry];
  }, { largo: D[n] });
}
/** La vuelta de los patos alrededor de la barca. */
export const VUELTA = vuelta(31.6, 97.42, 3.15, 1.5, 0.32);
export const barca = () => {
  const m = new Modelo(), g = new T.SphereGeometry(1, 22, 12, 0, 6.2832, 1.5708, 1.5708), p = g.attributes.position;
  // El casco: media esfera estirada con proa y popa levantadas.
  const casco = (k, c, y = 0) => {
    const h = g.clone(), q = h.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), yy = p.getY(i), z = p.getZ(i);
      q.setXYZ(i, x * 2.0 * k, yy * 0.78 * k + 0.3 * x * x * (1 + yy) + y, z * 0.82 * k * (1 - 0.35 * x ** 4));
    }
    h.computeVertexNormals();
    m.pon(h, c);
  };
  casco(1, '#dd4a34');
  const h = g.clone(), q = h.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), yy = p.getY(i), z = p.getZ(i);
    q.setXYZ(i, x * 1.86, yy * 0.6 + 0.3 * x * x * (1 + yy) + 0.02, z * 0.72 * (1 - 0.35 * x ** 4));
  }
  h.index.array.reverse();
  h.computeVertexNormals();
  m.pon(h, '#b9783f');
  m.cil(1, 1, 0.05, '#c98f56', { y: -0.24, sx: 1.64, sz: 0.63, n: 40 }); // (600) el piso: sin él, el agua de la laguna se veía adentro
  const b = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832, x = Math.cos(a), z = Math.sin(a); return [x * 1.97, 0.3 * x * x + 0.02, z * 0.8 * (1 - 0.35 * x ** 4)]; });
  m.tubo(b.slice(0, -1), 0.075, '#8a4a24', { cerrado: true, tramos: 48, n: 7 }).tubo(b.slice(0, -1).map(([x, y, z]) => [x * 0.985, y - 0.17, z * 0.975]), 0.05, '#fff4dc', { cerrado: true, tramos: 48, n: 6 });
  for (const x of [-0.85, 0.35]) m.bloque(0.38, 0.08, 1.36, '#d99a58', { x, y: -0.02, r: 0.03 });
  for (const l of [-1, 1]) m.cil(0.045, 0.045, 2.5, '#c98a4a', { x: 0.1, y: 0.16, z: 0.42 * l, rz: Math.PI / 2 - 0.12, ry: 0.16 * l, n: 6 }).bloque(0.62, 0.05, 0.26, '#e0503a', { x: -1.35, y: 0.02, z: 0.2 * l, rz: -0.12, r: 0.02 });
  return m.geometria();
};
const pato = () => {
  const m = new Modelo(), P = '#ffffff';
  m.pon(new T.SphereGeometry(1, 16, 12), P, { y: 0.16, sx: 0.52, sy: 0.3, sz: 0.36 }).pon(new T.ConeGeometry(0.17, 0.36, 10), P, { x: -0.5, y: 0.34, rz: 0.95 }).esfera(0.22, P, { x: 0.4, y: 0.62, n: 14 }).cil(0.14, 0.12, 0.36, P, { x: 0.36, y: 0.4, n: 10 });
  for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 12, 8), '#f1dfbb', { x: -0.06, y: 0.24, z: 0.3 * l, sx: 0.36, sy: 0.17, sz: 0.1, rz: 0.12 }).esfera(0.035, '#2a1512', { x: 0.53, y: 0.68, z: 0.13 * l, n: 7 });
  m.pon(new T.SphereGeometry(1, 10, 8), '#ff9a3d', { x: 0.65, y: 0.58, sx: 0.14, sy: 0.05, sz: 0.1 });
  return m.geometria();
};
export const velero = () => {
  const m = new Modelo('velero'), f = new T.Shape(), v = new T.Shape();
  m.torno([[0, -0.9], [0.5, -0.8], [0.95, -0.2], [1.05, 0.35], [0.95, 0.4], [0, 0.3]], (_x, y) => (y > 0.1 ? '#fff4dc' : '#1f6f86'), { sx: 3.4, sz: 0.95, n: 22 }).cil(0.09, 0.06, 9, '#8a5230', { y: 4.6, n: 7 });
  f.moveTo(0, 0).quadraticCurveTo(3.4, 0.4, 4.1, 0.5).quadraticCurveTo(2.2, 4, 0, 7.4).lineTo(0, 0);
  v.moveTo(0, 0).lineTo(-2.7, 0.2).quadraticCurveTo(-1.6, 3.4, 0, 6.2).lineTo(0, 0);
  m.placa(f, 0.08, '#fff7e6', { x: 0.2, y: 1.1, z: 0, curva: 8 }).placa(v, 0.08, '#e0503a', { x: -0.2, y: 1.2, z: 0, curva: 8 });
  return m.geometria();
};
export function vidaDelAgua() {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), az = semilla(9), { x, y } = MUELLE, zc = 95.4, x0 = 37.4, x1 = 47.6;
  // Tablas sueltas sobre dos largueros, con sus pilotes hincados en el fondo.
  for (let i = 0; i * 0.5 < x1 - x0; i++) m.bloque(0.44, 0.13, 2.3 + az() * 0.16, ['#c98f56', '#b97c45', '#d5a068'][Math.floor(az() * 3)], { x: x0 + i * 0.5, y: y - 0.065, z: zc + (az() - 0.5) * 0.1, ry: (az() - 0.5) * 0.03, r: 0.03 });
  for (const l of [-1, 1]) {
    m.bloque(x1 - x0, 0.2, 0.18, '#7d4c2a', { x: (x0 + x1) / 2 - 0.2, y: y - 0.22, z: zc + 0.85 * l, r: 0.03 });
    for (let i = 0; i < 4; i++) {
      const alto = i === 0 ? 1.05 : 0.42;
      m.cil(0.17, 0.15, 3 + alto, '#8a5632', { x: x0 + 0.2 + i * 2.9, y: y - 1.5 + alto / 2, z: zc + 1.16 * l, n: 10 }).esfera(0.17, '#e8d2a8', { x: x0 + 0.2 + i * 2.9, y: y + alto, z: zc + 1.16 * l, sy: 0.45, n: 10 });
    }
  }
  m.tubo([[x0 + 0.2, y + 0.75, zc - 1.16], [x0 + 1.6, y + 0.24, zc - 1.2], [x0 + 3.1, y + 0.36, zc - 1.16]], 0.05, '#e8d2a8', { n: 6 });
  // La escalera de los bañistas: baja al agua por el lado del prado.
  for (const l of [-1, 1]) m.tubo([[ESCALERA + 0.34 * l, y - 1.7, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.5, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.74, zc + 1.16], [ESCALERA + 0.34 * l, y + 0.72, zc + 0.96], [ESCALERA + 0.34 * l, y, zc + 0.9]], 0.055, '#e8e2d2', { n: 8, tramos: 20 });
  for (let i = 0; i < 4; i++) m.cil(0.05, 0.05, 0.68, '#c98f56', { x: ESCALERA, y: y - 0.2 - i * 0.4, z: zc + 1.3, rz: Math.PI / 2, n: 8 });
  // El puentecito del arroyo: dos vigas en arco, sus tablas y un pasamanos a cada lado.
  const { x0: p0, x1: p1, z: pz, ancho: pa2, y: py } = PUENTE, arco = (alza, n = 9) => Array.from({ length: n }, (_, i) => { const q = mezcla(p0, p1, i / (n - 1)); return [q, py(q) + alza]; });
  for (let i = 0, n = 13; i < n; i++) {
    const q = mezcla(p0 + 0.2, p1 - 0.2, i / (n - 1)), giro = Math.atan2(py(q + 0.1) - py(q - 0.1), 0.2);
    m.bloque(0.44, 0.12, pa2 + az() * 0.12, ['#c98f56', '#b97c45', '#d5a068'][i % 3], { x: q, y: py(q) - 0.06, z: pz + (az() - 0.5) * 0.06, rz: giro, r: 0.03 });
  }
  for (const l of [-1, 1]) {
    const zl = pz + l * (pa2 / 2 - 0.12);
    m.tubo(arco(-0.24).map(([a, b]) => [a, b, zl]), 0.13, '#7d4c2a', { n: 7 }).tubo(arco(0.86).map(([a, b]) => [a, b, zl]), 0.075, '#a86c3c', { n: 7 });
    for (let i = 0; i < 5; i++) { const q = mezcla(p0 + 0.25, p1 - 0.25, i / 4), fin = i === 0 || i === 4; m.cil(fin ? 0.13 : 0.075, fin ? 0.14 : 0.08, fin ? 1.3 : 0.95, fin ? '#8a5632' : '#a86c3c', { x: q, y: py(q) + (fin ? 0.4 : 0.4), z: zl, n: 9 }); if (fin) m.esfera(0.15, '#e8d2a8', { x: q, y: py(q) + 1.05, z: zl, sy: 0.6, n: 10 }); }
  }
  // El farol del muelle, la cubeta y un par de peces.
  m.cil(0.07, 0.06, 2.6, '#22323f', { x: x0 + 3.1, y: y + 1.5, z: zc - 1.16, n: 7 }).tubo([[x0 + 3.1, y + 2.7, zc - 1.16], [x0 + 2.85, y + 2.98, zc - 1.16], [x0 + 2.5, y + 2.85, zc - 1.16]], 0.05, '#22323f', { n: 6 }).cil(0.26, 0.06, 0.2, '#22323f', { x: x0 + 2.5, y: y + 2.75, z: zc - 1.16, n: 6 });
  v.cil(0.13, 0.19, 0.36, '#fff3d0', { x: x0 + 2.5, y: y + 2.48, z: zc - 1.16, n: 6 });
  m.torno([[0, 0], [0.32, 0], [0.4, 0.55], [0.36, 0.55], [0.3, 0.12], [0, 0.12]], '#4d93b8', { x: x + 2.6, y, z: zc + 0.55, n: 18 }).cil(0.35, 0.35, 0.03, '#9fd8e6', { x: x + 2.6, y: y + 0.42, z: zc + 0.55, n: 18 });
  for (const a of [-0.4, 0.5]) m.pon(new T.SphereGeometry(1, 12, 8), '#5fb6c4', { x: x + 2.6 + a * 0.25, y: y + 0.6, z: zc + 0.55 + a * 0.12, sx: 0.09, sy: 0.3, sz: 0.13, rz: a }).pon(new T.ConeGeometry(0.15, 0.2, 4), '#3f97a8', { x: x + 2.6 + a * 0.02 - a * 0.42, y: y + 0.92, z: zc + 0.55 + a * 0.12, rx: Math.PI, sz: 0.3 });
  const quieto = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), b = new T.Mesh(barca(), mate()), ve = new T.Mesh(velero(), mate()), N = 4, pa = new T.InstancedMesh(pato(), mate(), N);
  for (const o of [quieto, b, ve, pa]) o.castShadow = o.receiveShadow = true;
  pa.frustumCulled = false;
  const foco = [x0 + 2.5, y + 2.46, zc - 1.16];
  G.add(quieto, luz, b, ve, pa, halos([[...foco, 3]], '#ffb04a', 0.6));
  G.userData.farol = [...foco, 9];
  G.userData.barca = b;
  G.userData.velero = ve; // en la maqueta navega por otro lado (622)
  const tropa = patos(VUELTA);
  let llama = 0, antes = -9;
  G.userData.patos = tropa;
  /**
   * `nada`, de 0 a 1: con bañistas, los patos dan una vuelta más corta junto al río (verano.js: `RONDA`) y la barca espera en el remanso del poniente,
   * lejos de quien se baña. `libre`: no hay barquitos de papel y pueden pasear por toda la laguna.
   */
  G.userData.mueve = (t, nada = 0, libre = true) => {
    b.position.set(mezcla(31.6, 27.6, nada) + Math.sin(t * 0.17) * mezcla(0.25, 0.08, nada), AGUA + 0.36 + Math.sin(t * 1.1) * 0.035, mezcla(97.2, 95.9, nada));
    b.rotation.set(Math.sin(t * 0.9) * 0.035, mezcla(0.32, 1.35, nada) + Math.sin(t * 0.21) * 0.08, Math.sin(t * 1.3) * 0.025);
    const u = (t * 0.0042 + 0.42) % 1;
    ve.position.set(-235 + u * 185, AGUA + 0.74 + Math.sin(t * 0.8) * 0.06, -148 - Math.sin(u * 3.14) * 10); // (550) por detrás de la isla: no le tapa el faro a nadie
    ve.rotation.set(Math.sin(t * 0.7) * 0.03, 0, 0.03 + Math.sin(t * 0.5) * 0.02);
    ve.scale.setScalar(Math.min(1, u * 12, (1 - u) * 12) * 1.5);
    // La mamá y sus patitos van a lo suyo (patos.js), sin rozar la barca. Con bañistas, cuando ya andan por la vuelta, pasan poco a poco a la corta. (546)
    if (t < antes || t - antes > 2) llama = nada;
    antes = t;
    if (tropa.mueve(t, libre && !nada, AGUA, (i, m) => pa.setMatrixAt(i, m), llama ? (i) => { const a = enRonda(t, 2.1 + 0.78 * i + (i ? 0.15 : 0)); return [RONDA.x + Math.cos(a) * RONDA.rx, RONDA.z + Math.sin(a) * RONDA.rz, Math.atan2(-Math.cos(a) * RONDA.rz, -Math.sin(a) * RONDA.rx), llama]; } : null)) llama += Math.min(0.02, Math.max(-0.02, nada - llama));
    pa.instanceMatrix.needsUpdate = true;
  };
  G.userData.mueve(0);
  return G;
}
