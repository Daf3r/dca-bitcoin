// (666) La gata y su ovillo: una gata enorme de retazos, dormida alrededor de un ovillo de luz. Respira y no despierta. «Tú» se sienta en un carrete, y de los tres gatitos que andan enredados uno se le
// sube al lado.
import * as T from 'three';
import { animal } from '../animales.js';
import { TOMA } from '../gestos.js';
import { mezcla, Modelo, paso, semilla, tope } from '../util.js';
import { carreteDeLuz, entera, hebra, VERDE } from './hilo-suelto.js';
import { anda, gira, suela } from './pasos.js';

const { cos, max, min, PI, sin, sqrt } = Math;
/** Corta una forma en retazos: cada cara toma la tela de la semilla más cercana, y en cada unión va una puntada de hilo. */
function retazos(m, g, donde, semillas, telas, { puntada = 1, listas = 0 } = {}) {
  const M4 = new T.Matrix4().compose(new T.Vector3(donde.x ?? 0, donde.y ?? 0, donde.z ?? 0), new T.Quaternion().setFromEuler(new T.Euler(donde.rx ?? 0, donde.ry ?? 0, donde.rz ?? 0)), new T.Vector3(donde.sx ?? 1, donde.sy ?? 1, donde.sz ?? 1));
  const q = g.clone().applyMatrix4(M4), ix = q.index.array, P0 = q.attributes.position, N0 = q.attributes.normal, nT = ix.length / 3, cual = new Int16Array(nT), pos = new Float32Array(nT * 9), nor = new Float32Array(nT * 9), col = new Float32Array(nT * 9), K = new T.Color(), C0 = new T.Vector3(), aristas = new Map();
  for (let i = 0; i < nT; i++) {
    C0.set(0, 0, 0); for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k]; C0.x += P0.getX(a) / 3; C0.y += P0.getY(a) / 3; C0.z += P0.getZ(a) / 3; }
    let b = 0, d = 1e9; semillas.forEach(([x, y, z], j) => { const e = (C0.x - x) ** 2 + (C0.y - y) ** 2 + (C0.z - z) ** 2; if (e < d) { d = e; b = j; } }); cual[i] = b;
    K.set(telas[b % telas.length]); const li = listas && b % 3 === 1 && sin((C0.x + C0.y * 0.8) * listas) > 0.35 ? 0.8 : b % 3 === 2 && sin(C0.x * listas * 1.3) * sin((C0.y + C0.z) * listas * 1.3) > 0.62 ? 1.22 : 1;
    for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k], c = ix[i * 3 + ((k + 1) % 3)], o = i * 9 + k * 3; pos.set([P0.getX(a), P0.getY(a), P0.getZ(a)], o); nor.set([N0.getX(a), N0.getY(a), N0.getZ(a)], o); col.set([K.r * li, K.g * li, K.b * li], o); const cl = a < c ? `${a},${c}` : `${c},${a}`; (aristas.get(cl) ?? aristas.set(cl, []).get(cl)).push(i); }
  }
  const s = new T.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) s.setAttribute(n, new T.BufferAttribute(a, 3)); m.pon(s, col);
  // Las puntadas: a cada paso, una basta que cruza de una tela a la otra.
  const puestas = [], A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3(), D = new T.Vector3();
  for (const [cl, l] of aristas) if (l.length === 2 && cual[l[0]] !== cual[l[1]]) {
    const [a, b] = cl.split(',').map(Number); A.fromBufferAttribute(P0, a); B.fromBufferAttribute(P0, b); const x = (A.x + B.x) / 2, y = (A.y + B.y) / 2, z = (A.z + B.z) / 2; if (puestas.some((e) => (e[0] - x) ** 2 + (e[1] - y) ** 2 + (e[2] - z) ** 2 < (0.42 * puntada) ** 2)) continue; puestas.push([x, y, z]);
    N.fromBufferAttribute(N0, a).normalize(); const [sa, sb] = [semillas[cual[l[0]]], semillas[cual[l[1]]]]; D.set(sb[0] - sa[0], sb[1] - sa[1], sb[2] - sa[2]); D.addScaledVector(N, -D.dot(N)).normalize(); const h = 0.2 * puntada, e = 0.035 * puntada;
    m.tubo([[x - D.x * h, y - D.y * h, z - D.z * h], [x + N.x * e, y + N.y * e, z + N.z * e], [x + D.x * h, y + D.y * h, z + D.z * h]], 0.034 * puntada, '#fbf1d8', { n: 4, tramos: 2 });
  }
}
/** Sus telas: crema, naranja, ciruela y mostaza. Lo único verde es el ovillo. */
const GATA = { x: -1.1, z: -1.5, S: 0.092 }, SILLA = { x: 5.05, z: 4.7, alto: 0.98 }, TELAG = ['#e2874a', '#fbe8c6', '#8d4a70', '#e6b041', '#fff3dc', '#cb672f', '#a8658f', '#f3c966'] ;
export const gata = {
  va: [0.2, 2.2, SILLA.x, SILLA.z + 0.95], alLado: 8.8, vista: [-0.4, 6.6], faroles: [[-7.7, 5.7], [7.8, 5.5]], arbol: [-7.7, 2.2], estorba: [[-0.9, -1.5, 6.0], [-1.5, 2.6, 4.0], [4.3, 4.5, 1.8], [5.2, 1.6, 1.6], [7.3, 3.0, 1.5]],
  /** Se da la vuelta, se sienta, y uno se le acomoda junto al hombro. */
  gesto(w, c, de = [0, 8.7]) {
    const a = anda(w, [[0.2, 2.2, de, [SILLA.x, SILLA.z + 0.95]]]), se = paso(2.7, 3.4, w), sube = tope((w - 4.0) / 2.2), arriba = paso(6.1, 6.6, w), ry = -0.42;
    const x = a.x + se * sin(ry) * -0.62, z = a.z - se * 0.72;
    return { x, z, y: mezcla(suela(c, x, z), c.y(SILLA.x, SILLA.z) + SILLA.alto - 0.44, se) + 0.22 * sin(PI * se), alza: se, ry: w < 2.1 ? gira(0.55, a.ry ?? 0.55, paso(0.2, 0.65, w)) : gira(a.ry, ry, paso(2.1, 2.7, w)), sube, pose: { anda: a.anda, zanco: a.zanco, monta: 0.96 * se, manos: se ? [{ capas: [[TOMA.reposa, se]] }, { capas: [[TOMA.reposa, se * (1 - arriba)], [CARICIA, arriba]] }] : undefined, gira: (0.5 * sube * (1 - arriba) + 0.36 * arriba) * (0.9 + 0.1 * sin(w * 1.4)), ladea: 0.22 * arriba, baja: 0.5 * paso(3.8, 4.2, w) * (1 - paso(4.6, 5.6, w)), duerme: 0.9 * arriba * (0.5 + 0.5 * sin(w * 1.1 - 1)) ** 6 } };
  },
  haz(c) {
    const { m, v } = c, { S } = GATA, x0 = GATA.x, z0 = GATA.z, y0 = c.y(x0, z0 + 2.4) - 0.12, CR = '#fbeed6';
    // El cuerpo, en ovillo; respira despacio. Las medidas son las del gato que duerme en el pueblo, en grande y con más cortes.
    const cu = new Modelo(), b = (g, d, o) => retazos(cu, g, d, SEM, TELAG, { puntada: 1.25, listas: 7, ...o }), a7 = semilla(41), SEM = Array.from({ length: 34 }, () => [(a7() * 96 - 50) * S, (a7() * 44) * S, (a7() * 64 - 34) * S]);
    b(new T.SphereGeometry(1, 46, 28), { x: 0, y: 17 * S, z: -7 * S, sx: 32 * S, sy: 25 * S, sz: 25 * S }); b(new T.SphereGeometry(1, 36, 24), { x: -21 * S, y: 18 * S, z: -7 * S, sx: 21 * S, sy: 25 * S, sz: 23 * S });
    const tubo = (pts, r) => { const k = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p.map((q) => q * S)))), 44, 1, 14), p = k.attributes.position, n = k.attributes.normal, u = k.attributes.uv; for (let i = 0; i < p.count; i++) { const R = r(u.getX(i)) * S - 1; p.setXYZ(i, p.getX(i) + n.getX(i) * R, p.getY(i) + n.getY(i) * R, p.getZ(i) + n.getZ(i) * R); } return k; };
    b(tubo([[-31, 10, -14], [-43, 8, 2], [-39, 7, 20], [-24, 6.4, 31], [-8, 6, 33]], (t) => mezcla(6.6, 5.4, t)), {}); cu.pon(new T.SphereGeometry(1, 20, 14), CR, { x: -7 * S, y: 6 * S, z: 33 * S, sx: 7.4 * S, sy: 5.8 * S, sz: 5.8 * S });
    for (const [x, z] of [[8, 21], [26, 19]]) { b(tubo([[x + 4, 9, z - 15], [x + 1, 7, z - 7], [x, 5.6, z - 1]], () => 6.2), {}); cu.pon(new T.SphereGeometry(1, 20, 14), CR, { x: x * S, y: 4.8 * S, z: (z + 1.5) * S, sx: 7.4 * S, sy: 5 * S, sz: 8.6 * S }); for (const k of [-1, 1]) cu.tubo([[(x + k * 2.3) * S, 6.6 * S, (z + 9.4) * S], [(x + k * 2.3) * S, 3.0 * S, (z + 10) * S]], 0.5 * S, '#b98a66', { n: 5, tramos: 3 }); }
    const cuerpo = c.extra(new T.Mesh(cu.geometria(), c.obra)); cuerpo.position.set(x0, y0, z0); cuerpo.castShadow = cuerpo.receiveShadow = true;
    // La cabeza, sobre las patitas: la misma cara del gato, con los ojos cerrados.
    const ca = new Modelo(), CX = 0, CY = 18, SC = Array.from({ length: 16 }, () => { const p = a7() * 6.28, q = a7() * 2 - 1, r = sqrt(1 - q * q); return [cos(p) * r * 24 * S, (CY + q * 20) * S, sin(p) * r * 22 * S]; }), cara = (x, y) => 4 + 22 * sqrt(max(0.02, 1 - (x / 26) ** 2 - ((y - CY) / 21.5) ** 2));
    retazos(ca, new T.SphereGeometry(1, 46, 30), { y: CY * S, z: 4 * S, sx: 26 * S, sy: 21.5 * S, sz: 22 * S }, SC, TELAG, { puntada: 1.05, listas: 8 });
    for (const l of [-1, 1]) {
      const og = new T.ConeGeometry(10.5 * S, 21 * S, 20, 6); retazos(ca, og, { x: 16 * l * S, y: (CY + 21) * S, z: 1 * S, rz: -0.36 * l, rx: -0.05, sz: 0.5 }, [[14 * l * S, 60 * S, 0], [22 * l * S, 30 * S, 0], [9 * l * S, 40 * S, 0]], l > 0 ? ['#8d4a70', '#f3c966', '#fbe8c6'] : ['#e2874a', '#fff3dc', '#a8658f'], { puntada: 0.8 }); ca.pon(new T.ConeGeometry(6.4 * S, 14 * S, 14), '#f4a68c', { x: 15.4 * l * S, y: (CY + 20) * S, z: 4.4 * S, rz: -0.36 * l, rx: -0.05, sz: 0.36 });
      ca.pon(new T.SphereGeometry(1, 20, 14), CR, { x: 5.2 * l * S, y: (CY - 7.6) * S, z: 23.4 * S, sx: 7.6 * S, sy: 5.8 * S, sz: 5.4 * S }).pon(new T.SphereGeometry(1, 16, 10), '#f4a68c', { x: 18 * l * S, y: (CY - 6.6) * S, z: (cara(18, CY - 6.6) - 0.6) * S, sx: 4 * S, sy: 2.6 * S, sz: 1.2 * S, ry: 0.8 * l });
      ca.tubo([-1, -0.5, 0, 0.5, 1].map((u) => { const x = (10.8 + 5.4 * u) * l, y = CY + 1.4 - 3.6 * (1 - u * u); return [x * S, y * S, (cara(x, y) + 0.5) * S]; }), 0.95 * S, '#2a2433', { n: 7, tramos: 14 });
      for (const k of [0, 1]) ca.tubo([[10.4 * l * S, (CY - 7.4 - k * 2.6) * S, 26.6 * S], [20 * l * S, (CY - 6.4 - k * 4.4) * S, 27.6 * S], [31 * l * S, (CY - 3.6 - k * 7.6) * S, 24 * S]], 0.4 * S, '#fffaf0', { n: 5, tramos: 8 });
      ca.tubo([[0, (CY - 6.4) * S, 29.4 * S], [2.4 * l * S, (CY - 9.3) * S, 29.4 * S], [5.6 * l * S, (CY - 9.3) * S, 28.8 * S]], 0.6 * S, '#5a3d3a', { n: 5, tramos: 6 });
    }
    ca.pon(new T.SphereGeometry(1, 14, 10), '#e8776e', { y: (CY - 4.2) * S, z: 29 * S, sx: 3 * S, sy: 2.1 * S, sz: 1.8 * S });
    const cabeza = c.extra(new T.Mesh(ca.geometria(), c.obra)); cabeza.castShadow = cabeza.receiveShadow = true; cabeza.rotation.order = 'YXZ';
    c.vive((t) => { const a = sin(t * 1.15); cuerpo.scale.set(1 + 0.004 * a, 1 + 0.022 * a, 1 + 0.004 * a); cabeza.position.set(x0 + 18 * S, y0 + (3.6 + 0.35 * a) * S, z0 + 17 * S); cabeza.scale.setScalar(0.9); cabeza.rotation.set(0.1, 0.12, -0.17 + 0.012 * a); });
    // El ovillo de luz, en medio de la rosca: vueltas de hilo en tres direcciones y una punta suelta.
    const ox = x0 - 14.5 * S, oz = z0 + 21 * S, or = 1.12, oy = y0 + or + 0.1; { const g = new T.SphereGeometry(or, 26, 18); v.pon(g, entera(g, [2.07, 2.8, 2.34]), { x: ox, y: oy, z: oz }); }
    for (const [rx, ry, n] of [[0.3, 0.2, 6], [1.35, 0.9, 6], [0.9, -0.8, 6]]) for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 0.27, r = sqrt(max(0.01, or * or - d * d)) + 0.02, e = new T.Euler(rx, ry, 0), p = new T.Vector3(0, 0, d).applyEuler(e), g = new T.TorusGeometry(r, 0.05, 4, 32); v.pon(g, entera(g, i % 2 ? VERDE : [2.3, 2.98, 2.62]), { x: ox + p.x, y: oy + p.y, z: oz + p.z, rx, ry }); }
    c.hal(ox, oy, oz + 0.8, 3.4); c.lamp(ox, oy + 0.6, oz + 1.7, 8); c.lamp(x0 + 2.4, y0 + 3.2, z0 + 4.6, 6.5);
    // Los tres gatitos: uno tira del hilo, otro se enreda patas arriba, y el tercero trepa a «Tú».
    const yG = (x, z) => c.y(x, z), G1 = [-4.1, 4.9], G2 = [0.2, 4.6]; hebra(v, [[ox - 0.6, oy - 0.5, oz + 0.9], [ox - 0.9, yG(ox - 0.9, 3.0) + 0.1, 3.0], [-3.2, yG(-3.2, 4.0) + 0.09, 3.9], [G1[0] + 0.34, yG(...G1) + 0.34, G1[1] + 0.42], [G1[0] + 0.1, yG(...G1) + 0.62, G1[1] + 0.52]], 0.045, 40);
    hebra(v, [[ox + 0.7, oy - 0.7, oz + 0.8], [-1.0, yG(-1, 3.4) + 0.1, 3.5], [-0.5, yG(-0.5, 5.2) + 0.09, 5.2], [0.5, yG(0.5, 5.4) + 0.12, 5.35], [0.75, yG(0.7, 4.6) + 0.5, 4.75], [0.2, yG(...G2) + 0.74, 4.5], [-0.3, yG(...G2) + 0.42, 4.7], [0.1, yG(0.1, 5.3) + 0.1, 5.25], [1.5, yG(1.5, 5.3) + 0.09, 5.3], [2.4, yG(2.4, 4.6) + 0.09, 4.7]], 0.045, 90);
    const gris = { '#ec8f3f': '#8b96a5', '#bf5f28': '#5f6b7c' }, blanco = { '#ec8f3f': '#f3ece0', '#bf5f28': '#d9a45a' }, k1 = animal('gato', { alto: 1.55, fase: 1, pelo: gris }), k2 = animal('gato', { alto: 1.45, fase: 4, pelo: blanco }), k3 = animal('gatoAnda', { alto: 1.12, fase: 2 }), k4 = animal('gato', { alto: 0.98, fase: 2 });
    for (const k of [k1, k2, k3, k4]) { c.G.add(k.obj); k.obj.rotation.order = 'YXZ'; } for (const k of [k3, k4]) k.obj.traverse((o) => { o.castShadow = false; }); k1.obj.position.set(G1[0], yG(...G1), G1[1]); k1.obj.rotation.y = 0.7;
    // Por dónde sube el tercero: sale de la hierba junto a la silla, trepa por el costado y llega al hombro. Son tres puntos fijos: los de «Tú» ya sentado.
    const g0 = gata.gesto(3.6, c), M0 = new T.Matrix4().makeRotationY(g0.ry).scale(new T.Vector3(0.033, 0.033, 0.033)).setPosition(g0.x, g0.y, g0.z), en = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(M0), hombro = en(35, 46.5, 3), costado = en(29, 30, 16), pie = en(30, 0, 22).add(new T.Vector3(0.55, 0, 0.5)), e4 = k4.obj.scale.x; let u = 0, cerca = 0, echa = 1;
    c.vive((t, dt) => {
      k1.anima(t); k2.anima(t); k2.obj.position.set(G2[0], yG(...G2) + 0.44, G2[1] - 0.35); k2.obj.rotation.set(-1.32 + 0.06 * sin(t * 2.3), 0.35, 0.16 * sin(t * 1.7));
      // El que trepa: se acerca a la silla, sube y se acomoda. Si «Tú» se levanta, se baja por donde subió.
      const { w, k, g } = c.tu, va = (v, meta, tarda) => (dt > 0 ? v + max(-dt / tarda, min(dt / tarda, meta - v)) : meta);
      cerca = va(cerca, k === 1 ? tope((w - 1) / 2.4) : u > 0 ? cerca : 0, 2.4); u = va(u, k === 1 ? g.sube : 0, 1.4);
      const listo = u >= 0.999; k3.obj.visible = !listo; k4.obj.visible = listo; echa = listo ? (dt > 0 ? min(1, echa + dt / 0.3) : 1) : 0;
      if (listo) { k4.obj.position.copy(hombro); k4.obj.rotation.set(0, g0.ry - 0.12, 0); k4.obj.scale.setScalar(e4 * mezcla(0.86, 1, paso(0, 1, echa))); k4.anima(t); return; }
      const e = paso(0, 1, u), a1 = tope(e / 0.45), a2 = tope((e - 0.45) / 0.55), n = paso(0, 1, cerca), x = pie.x + 0.9 * (1 - n), z = pie.z + 1.3 * (1 - n);
      if (a2) k3.obj.position.copy(costado).lerp(hombro, a2); else k3.obj.position.set(x, c.y(x, z), z).lerp(costado, a1);
      k3.obj.rotation.set(-1.15 * paso(0, 0.25, u) * (1 - paso(0.72, 1, u)), mezcla(-2.2, g0.ry - PI * 0.75, u), 0); k3.anima(t, { anda: u > 0 || (cerca > 0 && cerca < 1) ? 1 : 0, zanco: t * 1.5 });
    });
    // La silla: un carrete de hilo; y un dedal con flores.
    carreteDeLuz(m, v, SILLA.x, c.y(SILLA.x, SILLA.z) - 0.4, SILLA.z, 0.92); m.torno([[0, 0], [0.62, 0], [0.62, 0.1], [0.55, 0.16], [0.5, 1.0], [0.42, 1.0], [0.44, 0.8], [0, 0.78]], ['#aab6bf', '#f2f6f8'], { x: 7.3, y: c.y(7.3, 3.0) - 0.04, z: 3.0, n: 24 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.08 + 0.035 * i; m.esfera(0.13, ['#ff9ec4', '#ffce5a', '#fff4de'][i % 3], { x: 7.3 + cos(a) * r, y: c.y(7.3, 3.0) + 1.05 + (i % 3) * 0.12, z: 3.0 + sin(a) * r, n: 9 }).cil(0.02, 0.02, 0.4, '#4f9a5f', { x: 7.3 + cos(a) * r, y: c.y(7.3, 3.0) + 0.85, z: 3.0 + sin(a) * r, n: 4 }); }
  },
};
/** El brazo donde se acomoda el gatito, junto al hombro. */
const CARICIA = { en: [39, 41, 17], dedos: [0.45, 0.2, 0.85], palma: [0, 1, 0], polo: [42, 20, 0] };
