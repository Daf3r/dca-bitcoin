// (834) La hamaca: dos cuernos de coral de piedra, de cuando el mar llegaba más arriba, sostienen una hamaca de rayas. «Tú» deja la mochila en la arena, se deja caer, toma el coco, sorbe y se queda dormido un ratito.
import { abs, apoya, ARO, conReloj, cos, enSuCuerpo, gira, hypot, manos, max, MAR, mezcla, min, Modelo, parada, paso, PI, pieza, rato, ruido, sentado, sigueTorso, sin, sogaViva, suela, T, tela, tope, U3 } from './en-la-arena.js';
import { PLAYA } from './orilla-plantas.js';
import { cerebro } from './piezas-mar.js';

const CB = new T.Color(), C9 = new T.Color();
const HAM = { x: 3.05, y: 3.3, z: 0.9, asiento: 1.22 }, COCO = { mesa: [1.08, 1.5, 2.12], r: 0.29 };
const meceH = (w) => { const k = paso(1.95, 2.3, w), f = w - 2.2, a = 0.1 * Math.exp(-0.32 * max(0, f)) + 0.045; return k * a * sin(f * 2.35) * (w > 8.5 ? mezcla(1, 0.75, paso(8.5, 9.2, w)) : 1); };
/** Un punto de la hamaca: `u`, de un coral al otro; `v`, de la orilla del frente al respaldo. */
const enHamaca = (u, v, w, peso) => {
  // Con él adentro, la tela le rodea la espalda.
  const s = 1 - abs(2 * u - 1), atras = peso * paso(0.64, 0.34, abs(2 * u - 1)), k = sin((PI / 2) * min(1, s * 1.12)) ** 0.9, yb = HAM.asiento + mezcla(0.42, 0, peso), cy = v < 0.42 ? yb - 0.12 + 0.34 * (1 - v / 0.42) ** 2 : yb - 0.12 - 0.09 * atras + 0.98 * paso(0.36 + 0.14 * atras, 1.05, v), cz = v < 0.42 ? mezcla(0.8, -0.1, v / 0.42) : mezcla(-0.1, -0.92 - 0.74 * atras, ((v - 0.42) / 0.58) ** (0.75 - 0.47 * atras)) + 0.32 * atras * paso(0.74, 1, v);
  const x = (2 * u - 1) * HAM.x, y = mezcla(HAM.y, cy, k) + 0.05 * sin(u * 40) * k * (1 - peso) * 0.3, z = cz * k * (0.92 + 0.08 * cos(u * 9)), a = meceH(w), dy = y - HAM.y; return [x, HAM.y + dy * cos(a) - z * sin(a), HAM.z + dy * -sin(a) * -1 * -1 + z * cos(a)];
};
const RAYAS = ['#f0705a', '#fff3e0', '#25a79c', '#ffce6a', '#25a79c', '#fff3e0'];
/** Un cuerno de coral de piedra, de 4.8 m: tronco nudoso, ramas que se parten y, por toda la piel, los hoyitos donde vivía cada pólipo. Mira hacia +x. */
export function coralDePiedra(m, az) {
  const C = ['#cf8375', '#f2bfae', '#fbe0d0'], piel = (x, y, z) => { const n = ruido(x * 5 + y * 2.3 + 9, z * 5 + y * 3.1), k = ruido(x * 13 + 3, y * 9 + z * 11); return k > 0.72 ? C[2] : `#${CB.set(C[0]).lerp(C9.set(C[1]), 0.25 + 0.5 * n + 0.12 * y).getHexString()}`; };
  const rama = (l, r0, r1, n = 9) => { m.tubo(l, (t) => mezcla(r0, r1, t) * (1 + 0.07 * sin(t * 15 + r0 * 40) + 0.04 * sin(t * 31)), piel, { n, tramos: l.length * 5 }); const cr = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))), L = Math.round(cr.getLength() * 5); for (let i = 0; i < L; i++) { const t = 0.12 + 0.84 * az(), p = cr.getPoint(t), a = az() * ARO, r = mezcla(r0, r1, t), d = [cos(a), 0.35, sin(a)]; m.cil(0.022 + r * 0.08, 0.05 + r * 0.16, 0.13, C[2], { x: p.x + d[0] * r, y: p.y + 0.04, z: p.z + d[2] * r, rz: -d[0] * 1.15, rx: d[2] * 1.15, n: 6 }); } const p = l.at(-1); for (let i = 0; i < 4; i++) { const a = i * 1.571 + r1; m.esfera(r1 * 0.62, C[2], { x: p[0] + cos(a) * r1 * 0.55, y: p[1] + r1 * 0.3, z: p[2] + sin(a) * r1 * 0.55, n: 7 }); } };
  rama([[0.25, -0.4, 0], [0.12, 1.3, -0.05], [-0.12, 2.5, 0.06], [-0.18, 3.3, 0.1]], 0.56, 0.3, 12);
  rama([[0.05, 1.9, 0.02], [0.62, 2.5, 0.2], [0.92, 3.3, 0.22], [0.84, 4.0, 0.2]], 0.26, 0.14); rama([[0.78, 2.85, 0.2], [1.25, 3.2, 0.36], [1.42, 3.75, 0.4]], 0.15, 0.1, 7);
  rama([[-0.12, 2.9, 0], [0.08, 3.75, -0.2], [0.3, 4.75, -0.3]], 0.24, 0.13); rama([[0.12, 4.0, -0.24], [-0.22, 4.4, -0.34], [-0.3, 4.95, -0.36]], 0.14, 0.09, 7);
  rama([[-0.16, 3.1, 0.08], [-0.46, 3.75, 0.16], [-0.5, 4.35, 0.26]], 0.2, 0.12, 8); rama([[0.12, 1.1, 0.1], [0.72, 1.55, 0.46], [0.9, 2.15, 0.62]], 0.22, 0.13, 8);
}
/** Dónde deja la mochila, hacia dónde mira y por qué costado la baja; y cuánto tarda. */
const MOCHILA = [-1.98, 3.02, 0.4, -1], QUITA = 1.65;
export const hamaca = parada({
  vista: [0, 6.4], faroles: [[-7.6, 5.4], [7.4, 5.6]], arbol: [-7.4, 2.6], estorba: [[0, 1, 4.6], [-4.8, 2, 1.4], [-3.2, 1, 1.6], [3.2, 1, 1.6], [2, 3, 1.6], [-1.4, 5.6, 1], [-1.9, 3.2, 1.2]],
  ida: [[-0.55, 5.6], [-0.78, 2.85]], vuelta: [[-0.78, 2.85], [-0.3, 5.6]], llega: 1.45, sale: 9.0, pausas: [[1.72, QUITA], [8.92, QUITA]],
  tinte(c, x, z) { const d = hypot(x / 3.4, (z - 0.9) / 1.9) + (ruido(x, z) - 0.5) * 0.3; c.multiplyScalar(1 - 0.1 * paso(1.1, 0.5, d)); },
  hace(w, c, a, { pausa }) {
    const en = tope((w - 1.75) / 0.5), sale = tope((w - 8.35) / 0.5), k = paso(0, 1, en) * (1 - paso(0, 1, sale)), th = meceH(w) * k, y0 = suela(c, a.x, a.z);
    const S = [0, HAM.asiento + 0.02, HAM.z - 0.02], dy = S[1] - HAM.y, ys = HAM.y + dy * cos(th) - 0.38, zs = HAM.z - dy * sin(th) * -1;
    const toma = rato(w, 2.45, 2.95, 3.15, 3.5), pecho = rato(w, 3.05, 3.5, 7.55, 7.95), dejaK = rato(w, 7.5, 7.95, 8.05, 8.4), sorbe = rato(w, 3.6, 4.0, 5.3, 5.7), duerme = rato(w, 6.0, 6.35, 7.2, 7.5), gusto = rato(w, 5.4, 5.6, 5.9, 6.2), va = max(toma, dejaK), g = { x: mezcla(a.x, 0, k), z: mezcla(a.z, zs, k), y: mezcla(y0, ys, k) + 0.45 * sin(PI * (w < 5 ? en : sale)), ry: w < 5 ? gira(a.ry, 0.02, paso(1.22, 1.7, w)) : gira(0.02, a.ry, paso(8.95, 9.3, w)), rx: -0.2 * k + th * 0.9, k };
    // El coco: de la mesita a la barriga, de ahí a la boca y de vuelta.
    g.pose = { dobla: 0.56 * va }; const C = [0, mezcla(37, 47.5, sorbe) - 3 * duerme, mezcla(33, 36.5, sorbe) - 0.5 * duerme], M = enSuCuerpo(g, [COCO.mesa[0], COCO.mesa[1] + COCO.r * 0.9, COCO.mesa[2]]), r = COCO.r / U3 * 0.97;
    const dosM = [0, 1].map((i) => apoya(i, [(i ? 1 : -1) * r, C[1] - 1, C[2] - 1], [i ? -1 : 1, 0.1, 0.0], [(i ? -1 : 1) * 0.25, 0.25, 0.9], [42, 24, 4])), alMesa = apoya(1, [M[0] - r * 0.9, M[1] + 2, M[2] + r * 0.25], [1, 0, -0.15], [0.15, 0.15, 0.95], [44, 30, 0]), orilla = { en: [30, 14, 8], dedos: [0.5, -0.3, 0.8], palma: [0, -1, 0.1], polo: [42, 24, -12] };
    return Object.assign(g, { mochila: { k: w < 5 ? pausa(0) / QUITA : 1 - pausa(1) / QUITA, en: MOCHILA }, coco: w < 5 ? paso(2.95, 3.5, w) : 1 - paso(7.6, 8.02, w), C, pose: { dobla: 0.56 * va, anda: a.anda, zanco: a.zanco, patas: k > 0.01 ? sentado(w, 1, 0.25 + 0.6 * gusto).map((q) => ({ ...q, k })) : null, gira: 0.42 * va, baja: 0.25 * va + 0.3 * sorbe + 0.45 * duerme - 0.35 * gusto, ladea: 0.14 * duerme, duerme, manos: manos([[orilla, k * (1 - pecho)], [dosM[0], pecho]], [[orilla, k * (1 - max(va, pecho))], [alMesa, va * (1 - pecho)], [dosM[1], pecho]]) } });
  },
  haz(c0) {
    const c = conReloj(c0, hamaca), { m, h, az } = c;
    // Los dos corales: piedra rosada, partida en ramas, con el pie entre rocas y otro coral cerebro al lado.
    for (const l of [-1, 1]) {
      const x = 3.3 * l, z = 0.75, y = c.y(x, z); m.en({ x, y, z, sx: l }, () => coralDePiedra(m, az));
      m.en({ x: x + 1.0 * l, y: c.y(x + l, 1.3) - 0.05, z: 1.35 }, () => cerebro(m, 0.52, ['#e3c08c', '#fff3e0'])); for (const [a, b, s] of [[0.7, 0.9, 0.42], [-0.55, 0.75, 0.34], [0.1, -0.9, 0.5], [1.7, 0.2, 0.36]]) PLAYA.coral(m, x + a * l, c.y(x + a * l, z + b) - 0.05, z + b, s, az);
      // El amarre: tres vueltas de soga y la argolla.
      for (let i = 0; i < 4; i++) m.pon(new T.TorusGeometry(0.33, 0.06, 6, 18), i % 2 ? MAR.soga2 : MAR.soga, { x: x - 0.16 * l, y: HAM.y - 0.12 + i * 0.1, z: z + 0.09, rx: PI / 2 });
    }
    // La mesita: un tocón de coral con su plato de concha, delante de la hamaca y fuera de por donde se mece.
    { const [x, y, z] = COCO.mesa, y0 = c.y(x, z); m.torno([[0.42, y0 - 0.2], [0.36, y0 + 0.12], [0.2, y0 + 0.36], [0.19, y - 0.3], [0.36, y - 0.07], [0.39, y], [0, y]], ['#c9a98a', '#f4e2c8'], { x, z, n: 16 }); }
    PLAYA.uvaDePlaya(h, -6.9, c.y(-6.9, 0.4), 0.4, 1.25, az); PLAYA.uvaDePlaya(h, 5.6, c.y(5.6, 0.2), 0.2, 1.35, az);
    // La hamaca y su fleco, que se mueven con él.
    const tono = (u, q) => (q < 0.05 || q > 0.95 ? '#fff3e0' : RAYAS[Math.floor(u * 15) % 6]), peso = (w) => paso(1.95, 2.3, w) * (1 - paso(8.4, 8.8, w));
    const T1 = tela(c, 90, 12, (u, q) => enHamaca(mezcla(0.06, 0.94, u), q, 0, 0), tono), hilos = [0, 1].flatMap((l) => [0.02, 0.28, 0.5, 0.74, 0.98].map((q) => [l, q, sogaViva(c, 3, 0.028, MAR.soga)]));
    const N = 26, fl = new T.InstancedMesh((() => { const q = new Modelo(); q.pon(new T.ConeGeometry(0.05, 0.3, 5), '#fff3e0', { rx: PI, y: -0.13 }); q.esfera(0.05, '#f0705a', { n: 6 }); return q.geometria(); })(), c.obra, N), M = new T.Matrix4(); c.extra(fl); fl.frustumCulled = false; fl.castShadow = true;
    c.vive((w) => { const p = peso(w); T1.mueve((u, q) => enHamaca(mezcla(0.06, 0.94, u), q, w, p)); for (const [l, q, f] of hilos) f([[(l ? 1 : -1) * HAM.x * 1.02, HAM.y + 0.03, HAM.z], enHamaca(l ? 0.94 : 0.06, q, w, p)]); for (let i = 0; i < N; i++) { const [x, y, z] = enHamaca(mezcla(0.16, 0.84, i / (N - 1)), 0, w, p); M.makeRotationX(0.25 * sin(w * 2.3 + i) * 0.5).setPosition(x, y - 0.03, z + 0.01); fl.setMatrixAt(i, M); } fl.instanceMatrix.needsUpdate = true; });
    // El coco: verde, con el copete cortado y su pajilla.
    const coco = pieza(c, (q) => { const r = COCO.r; q.pon(new T.SphereGeometry(r, 16, 12, 0, ARO, 0.62, PI - 0.62), (_x, y) => (y > r * 0.55 ? '#d9e08a' : '#5fae4e'), { sy: 1.12 }).cil(r * 0.57, r * 0.57, 0.03, '#fff8e6', { y: r * 0.9, n: 16 }).pon(new T.TorusGeometry(r * 0.56, 0.028, 6, 18), '#eef0b0', { y: r * 0.92, rx: PI / 2 }).cil(r * 0.42, r * 0.42, 0.02, '#d7efe6', { y: r * 0.925, n: 14 }).tubo([[0.05, r * 0.3, -0.02], [0.0, r * 1.5, -0.05], [-0.01, r * 2.05, -0.08]], 0.027, '#f0705a', { n: 6, tramos: 6 }); });
    const P0 = new T.Vector3(COCO.mesa[0], COCO.mesa[1] + COCO.r * 1.02, COCO.mesa[2]), q0 = new T.Quaternion(); c.vive(() => { const { g, oso } = c.tu; if (oso && g?.coco > 0) { sigueTorso(c, oso, coco, g.C); coco.position.lerp(P0, 1 - g.coco); coco.quaternion.slerp(q0, 1 - g.coco); } else { coco.position.copy(P0); coco.quaternion.copy(q0); } });
  },
});

