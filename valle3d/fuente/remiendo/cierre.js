// (667) El puente de cierre: los dientes son los peldaños y el tirador va de barandal. No lleva reloj: se cierra al paso de «Tú», así que depende solo de por dónde va.
import * as T from 'three';
import { animal } from '../animales.js';
import { TOMA } from '../gestos.js';
import { P } from '../plantas.js';
import { mezcla, Modelo, paso, ruido, tope } from '../util.js';
import { botonGrande, ORO } from './hilo-suelto.js';
import { HIERRO, MADC } from './pasos.js';

const { abs, atan, atan2, cos, exp, hypot, max, PI } = Math;
/** De dónde a dónde va el puente, por dónde pasa y a cuánto de «Tú» queda el carro. */
const CIERRE = { a: -4.9, b: 4.9, z: 8.6, antes: 1.62 };
const alto = (x) => 0.3 + 0.62 * cos((tope(x / CIERRE.b, -1, 1) * PI) / 2);
/** Hasta qué metro ha llevado el tirador. Si se devuelve, lo deja ahí. */
const llevado = (tu) => (tu.lleva = max(tu.lleva ?? -99, tu.lx));
export const cierre = {
  cruza: true, campo: -9, faroles: [[-7.7, 5.4], [7.7, 5.4]], arbol: [-7.6, 2.6], vista: [0, 6], estorba: [[0, -2, 6.2], [0, 4, 6.2], [0, 9, 6.4], [0, 14, 5.6]],
  // Los tres que vienen a saludar se quedan detrás de él, en fila sobre los dientes.
  saludan: [[-7.05, 0.1, 0.42], [-2.3, 0.42, 0.2], [-4.05, 0.15, 0.34]],
  senda: () => CIERRE.z, suelo: (x, z, y) => mezcla(y, -1.45, paso(1.1, 0.66, hypot(x / (6.0 - 0.5 * paso(4, 14, z)), max(0, z - 6) / 11) + (ruido(x * 0.6 + 4, z * 0.5) - 0.5) * 0.12)),
  sinCama: (x) => abs(x) < 5.1, sinBrasa: (x) => abs(x) < 5.1, piso: (x, y) => (abs(x) < 5.2 ? max(alto(x), abs(x) > 4.7 ? y : -9) : y),
  /** En el metro `x` lleva el tirador con las dos manos; si se queda parado ahí, mira a la cámara sin soltarlo. `mira`, cuánto. */
  alPaso(x, mira, tu) {
    const k = paso(CIERRE.a - 1.9, CIERRE.a - 1.0, x) * (1 - paso(CIERRE.b - 1.75, CIERRE.b - 1.1, x)) * (1 - paso(0.05, 2.1, llevado(tu) - x)), manos = { capas: [[TOMA.agarra, k]] };
    return { k, vara: 1 - paso(CIERRE.a - 3.2, CIERRE.a - 1.8, x) * (1 - paso(CIERRE.b - 1.2, CIERRE.b + 0.2, x)), ry: mezcla(PI / 2, 1.18, mira * 0.4), pose: { manos: [manos, manos], gira: k * (-0.95 * mira - 0.12), baja: 0.1 * k } };
  },
  haz(c) {
    const { m, v, h, az } = c, B = CIERRE, PI_ = 0.29, n = Math.round((B.b - B.a + 0.4) / PI_), M4 = new T.Matrix4(), R4 = new T.Matrix4();
    // Los dientes de cada lado, y las dos cintas de tela verde.
    const diente = new Modelo(); diente.bloque(0.27, 0.17, 1.5, '#ffffff', { z: 0.06, r: 0.05 }).bloque(0.46, 0.17, 0.4, '#ffffff', { z: -0.42, r: 0.08 }).bloque(0.4, 0.27, 0.34, '#e9e2d0', { z: 0.72, r: 0.07 }); const gd = diente.geometria(), LADO = [-1, 1].map(() => { const o = new T.InstancedMesh(gd, c.obra, n / 2 + 1 | 0); o.receiveShadow = true; o.frustumCulled = false; const k = new T.Color(); for (let i = 0; i < o.count; i++) o.setColorAt(i, k.set(i % 2 ? '#e9b95a' : '#f6d384')); c.extra(o); return o; });
    const NC = 60, cinta = [-1, 1].map(() => { const g = new T.BufferGeometry(), p = new Float32Array((NC + 1) * 4 * 3), q = new Float32Array((NC + 1) * 4 * 3), ix = [], K = new T.Color(); for (let i = 0; i <= NC; i++) for (let j = 0; j < 4; j++) { K.set(j === 3 ? '#e9b95a' : j === 2 ? '#1d6b4a' : '#2f9468'); q.set([K.r, K.g, K.b], (i * 4 + j) * 3); if (i < NC && j < 3) { const a = i * 4 + j; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5, a, a + 4, a + 1, a + 4, a + 5, a + 1); } } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(q, 3)); g.setIndex(ix); const o = new T.Mesh(g, c.obra); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; c.extra(o); return o; });
    const abre = (x, xs) => { const d = x - xs - 0.35; return d <= 0 ? 0 : 1.5 * (1 - exp(-d * 0.62)) * (0.82 + 0.18 * cos(d * 0.8)); }, cae = (x, xs) => 0.16 * paso(0.2, 2.4, x - xs) * (1 - paso(B.b - 1.4, B.b, x));
    // El carro: dos planchas doradas y su lengüeta, que sube hasta las manos.
    const car = new Modelo(), CL = '#c98f34'; { const f = new T.Shape(); f.moveTo(-0.62, -0.66).quadraticCurveTo(-0.92, -0.62, -0.92, -0.3).lineTo(-0.92, 0.3).quadraticCurveTo(-0.92, 0.62, -0.62, 0.66).bezierCurveTo(0.0, 0.7, 0.3, 1.22, 0.78, 1.26).quadraticCurveTo(1.12, 1.24, 1.08, 0.86).bezierCurveTo(1.04, 0.5, 0.78, 0.36, 0.76, 0).bezierCurveTo(0.78, -0.36, 1.04, -0.5, 1.08, -0.86).quadraticCurveTo(1.12, -1.24, 0.78, -1.26).bezierCurveTo(0.3, -1.22, 0.0, -0.7, -0.62, -0.66); for (const y of [-0.22, 0.15]) car.placa(f, 0.1, y > 0 ? ['#b87a22', '#f0c25e'] : '#a56a1c', { y, rx: -PI / 2, bisel: 0.045 }); const g2 = new T.Shape(); g2.moveTo(-0.5, -0.4).lineTo(-0.5, 0.4).bezierCurveTo(0.0, 0.42, 0.3, 0.74, 0.7, 0.86).quadraticCurveTo(0.5, 0, 0.7, -0.86).bezierCurveTo(0.3, -0.74, 0.0, -0.42, -0.5, -0.4); car.placa(g2, 0.05, '#2f9468', { y: 0.27, rx: -PI / 2, bisel: 0.02 }); car.bloque(0.5, 0.4, 0.34, CL, { x: 0.72, y: 0, r: 0.05 }).tubo([[-0.12, 0.2, 0], [0.0, 0.52, 0], [0.42, 0.56, 0], [0.56, 0.2, 0]], 0.09, '#ffdc8a', { n: 8, tramos: 12 }); }
    const mano = [-0.6, 1.06], pie = [0.2, 0.42]; { const dx = mano[0] - pie[0], dy = mano[1] + 0.14 - pie[1], l = hypot(dx, dy), rz = atan2(-dx, dy); car.en({ x: pie[0], y: pie[1], rz }, () => { for (const s of [-1, 1]) car.tubo([[0, 0, s * 0.09], [0, l * 0.35, s * 0.2], [0, l * 0.72, s * 0.44], [0, l - 0.1, s * 0.52], [0, l, s * 0.42]], 0.075, ORO, { n: 8, tramos: 14 }); car.cil(0.075, 0.075, 0.92, '#ffdc8a', { y: l, rx: PI / 2, n: 10 }).cil(0.1, 0.1, 0.5, MADC, { y: l, rx: PI / 2, n: 10 }).pon(new T.TorusGeometry(0.13, 0.06, 6, 16), ORO, { ry: PI / 2 }); }); }
    const carro = c.extra(new T.Mesh(car.geometria(), c.obra)); carro.castShadow = true; carro.frustumCulled = false;
    let era = 99;
    c.vive(() => {
      const xs = tope(llevado(c.tu) + B.antes, B.a + 0.2, B.b - 0.1); if (abs(xs - era) < 1e-4) return; era = xs;
      LADO.forEach((o, k) => { const s = k ? 1 : -1; for (let i = 0; i < o.count; i++) { const x = B.a - 0.1 + (i * 2 + k) * PI_, d = abre(x, xs), dz = s * (d + 0.5), g = (abre(x + 0.1, xs) - abre(x - 0.1, xs)) / 0.2; M4.makeTranslation(x, alto(x) - 0.085 - cae(x, xs), B.z + dz).multiply(R4.makeRotationFromEuler(new T.Euler(0, -atan(s * g) + (s < 0 ? PI : 0), -atan((alto(x + 0.1) - alto(x - 0.1)) / 0.2) * (s < 0 ? -1 : 1), 'YXZ'))); o.setMatrixAt(i, M4); } o.instanceMatrix.needsUpdate = true; });
      cinta.forEach((o, k) => { const s = k ? 1 : -1, p = o.geometry.attributes.position; for (let i = 0; i <= NC; i++) { const x = mezcla(B.a - 0.55, B.b + 0.55, i / NC), d = abre(x, xs), y = alto(x) - 0.13 - cae(x, xs); [[0.2, -0.02], [1.36, 0.0], [1.66, -0.02], [1.8, -0.06]].forEach(([a, b], j) => p.setXYZ(i * 4 + j, x, y + b, B.z + s * (d + a))); } p.needsUpdate = true; o.geometry.computeVertexNormals(); });
      const yb = alto(xs), pend = atan((alto(xs + 0.4) - alto(xs - 0.8)) / 1.2); carro.position.set(xs, yb + 0.02, B.z); carro.rotation.z = pend * 0.9;
    });
    // Los topes de cada orilla: un botón grande donde empieza y otro donde acaba, y el hilo que los amarra.
    for (const [x, t] of [[-5.65, ['#54439c', '#a99be0']], [5.65, ['#c98f34', '#ffe09a']]]) for (const s of [-1, 1]) { const y = c.y(x, B.z + s * 1.75); m.cil(0.2, 0.16, 1.5, HIERRO, { x, y: y + 0.6, z: B.z + s * 1.75, n: 10 }).esfera(0.2, ORO, { x, y: y + 1.42, z: B.z + s * 1.75, n: 12 }); botonGrande(m, x, y + 0.95, B.z + s * 1.75 + (s > 0 ? 0.2 : 0.2), 0.34, t, { rx: PI / 2 }); }
    for (const x of [-5.65, 5.65]) { v.esfera(0.12, '#fff3d0', { x, y: c.y(x, B.z + 1.75) + 1.7, z: B.z + 1.75, n: 10 }); c.hal(x, c.y(x, B.z + 1.75) + 1.7, B.z + 1.85, 1.3); c.lamp(x * 0.8, 2.0, B.z + 2.6, 5.5); } c.lamp(0, 2.6, B.z + 2.4, 6);
    for (const [x, z, s] of [[-6.2, 2.2, 1.1], [6.3, 1.4, 1.0], [-4.6, -5.2, 1.1], [4.4, -5.6, 1.0], [-5.4, 13.6, 0.8]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    for (const [x, z, r] of [[-2.7, 3.4, 0.62], [-1.5, 4.6, 0.48], [2.9, 2.6, 0.66], [1.8, 0.6, 0.5]]) { m.cil(r, r * 0.96, 0.05, ['#2f7a4a', '#7cc98a'], { x, y: -0.27, z, n: 18 }); loto(m, x + 0.1, -0.2, z, r * 0.62); }
    { const q = animal('rana', { alto: 0.85, fase: 1 }); q.obj.position.set(-2.6, -0.24, 3.5); q.obj.rotation.y = 0.5; q.obj.traverse((o) => { o.castShadow = false; }); c.G.add(q.obj); c.vive((t) => q.anima(t)); } c.oso('osezna', 8.3, 12.6, { alto: 1.95, ry: -1.0, guarda: true, t: 1.4, pose: { saluda: 1, brazo: 0 } });
  },
};
const loto = (m, x, y, z, s) => { for (const [n, a, l] of [[8, 1.05, 0.6], [6, 0.6, 0.55]]) for (let i = 0; i < n; i++) m.en({ x, y, z, ry: (i / n) * 2 * PI + n, s }, () => m.en({ rx: a }, () => m.pon(new T.SphereGeometry(1, 6, 4), ['#ffe4f0', '#ff8fbe'], { y: l * 0.56, sx: 0.2, sy: l * 0.56, sz: 0.07 }))); };
