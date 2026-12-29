// Descanso, oficio y viaje: la hamaca entre dos corales de piedra, la golfina que se deja pulir y la concha con vela.
import { caracol, cerebro, manta, tubos } from './mar.js';
import { ALAS, abs, agarra, apoya, aros, ARO, atan2, conTu, cos, deja, enSuCuerpo, gira, grano, granos, hypot, manos, max, MAR, mezcla, min, Modelo, ovalo, paso, PI, pieza, rato, ruido, ruta, sentado, sin, sogaViva, suela, T, tela, tope, U3 } from './paradas-comun.js';
import { PLAYA } from './orilla-plantas.js';
import { aleta, atras, cabeza, caparazon, lomoEn, normalDelLomo, PIEL, PLACAS } from './paradas-tortuga.js';
const CB = new T.Color(), C9 = new T.Color();
/** Lo que se lleva con el torso: pone `o` en `C` (medidas del cuerpo) y lo gira con él. */
const Q9 = new T.Quaternion(), P9 = new T.Vector3();
export function sigueTorso(c, s, o, C, giro = null) { s.obj.updateMatrixWorld(true); const h = s.huesos[1]; P9.set(C[0], C[1] - 12, C[2]); h.localToWorld(P9); c.G.worldToLocal(P9); o.position.copy(P9); h.getWorldQuaternion(o.quaternion); c.G.getWorldQuaternion(Q9); o.quaternion.premultiply(Q9.invert()); if (giro) o.quaternion.multiply(giro); }

// ── 1. Descanso: la hamaca ──
// Dos cuernos de coral de piedra, de cuando el mar llegaba más arriba, sostienen una hamaca de rayas. «Tú» se deja caer, toma el coco, sorbe y se queda dormido un ratito.
const HAM = { x: 3.05, y: 3.3, z: 0.9, asiento: 1.22 }, COCO = { mesa: [1.08, 1.5, 2.12], r: 0.29 };
const meceH = (w) => { const k = paso(1.95, 2.3, w), f = w - 2.2, a = 0.1 * Math.exp(-0.32 * max(0, f)) + 0.045; return k * a * sin(f * 2.35) * (w > 8.5 ? mezcla(1, 0.75, paso(8.5, 9.2, w)) : 1); };
/** Un punto de la hamaca: `u`, de un coral al otro; `v`, de la orilla del frente al respaldo. */
const enHamaca = (u, v, w, peso) => {
  const s = 1 - abs(2 * u - 1), k = sin((PI / 2) * min(1, s * 1.12)) ** 0.9, yb = HAM.asiento + mezcla(0.42, 0, peso), cy = v < 0.42 ? yb - 0.12 + 0.34 * (1 - v / 0.42) ** 2 : yb - 0.12 + 0.98 * paso(0.36, 1.05, v), cz = v < 0.42 ? mezcla(0.8, -0.1, v / 0.42) : mezcla(-0.1, -0.92, ((v - 0.42) / 0.58) ** 0.75);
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
const descanso = {
  vista: [0, 6.4], faroles: [[-7.6, 5.4], [7.4, 5.6]], arbol: [-7.4, 2.6], estorba: [[0, 1, 4.6], [-4.8, 2, 1.4], [-3.2, 1, 1.6], [3.2, 1, 1.6], [2, 3, 1.6], [-1.4, 5.6, 1]], menos: { mangle: 1 },
  ida: [[0, 8.7], [-0.25, 5.6], [0, 2.75]], vuelta: [[0, 2.75], [0.3, 5.6], [0, 8.7]],
  tinte(c, x, z) { const d = hypot(x / 3.4, (z - 0.9) / 1.9) + (ruido(x, z) - 0.5) * 0.3; c.multiplyScalar(1 - 0.1 * paso(1.1, 0.5, d)); },
  gesto(w, c) {
    const a = ruta(w, [[0.15, 1.45, descanso.ida], [8.95, 10.2, descanso.vuelta]]), en = tope((w - 1.75) / 0.5), sale = tope((w - 8.35) / 0.5), k = paso(0, 1, en) * (1 - paso(0, 1, sale)), th = meceH(w) * k, y0 = suela(c, 0, 2.75);
    const S = [0, HAM.asiento + 0.02, HAM.z - 0.02], dy = S[1] - HAM.y, ys = HAM.y + dy * cos(th) - 0.38, zs = HAM.z - dy * sin(th) * -1;
    const toma = rato(w, 2.45, 2.95, 3.15, 3.5), pecho = rato(w, 3.05, 3.5, 7.55, 7.95), dejaK = rato(w, 7.5, 7.95, 8.05, 8.4), sorbe = rato(w, 3.6, 4.0, 5.3, 5.7), duerme = rato(w, 6.0, 6.35, 7.2, 7.5), gusto = rato(w, 5.4, 5.6, 5.9, 6.2), va = max(toma, dejaK), g = { x: mezcla(a.x, 0, k), z: mezcla(a.z, zs, k), y: mezcla(y0, ys, k) + 0.45 * sin(PI * (w < 5 ? en : sale)), ry: w < 1.25 ? gira(0.55, a.ry, paso(0, 0.6, w)) : w < 8.7 ? gira(PI, 0.02, paso(1.25, 1.85, w)) : gira(0.02, a.ry, paso(8.7, 9.25, w)), rx: -0.2 * k + th * 0.9, k };
    // El coco: de la mesita a la barriga, de ahí a la boca y de vuelta.
    g.pose = { dobla: 0.56 * va }; const C = [0, mezcla(37, 47.5, sorbe) - 3 * duerme, mezcla(33, 36.5, sorbe) - 0.5 * duerme], M = enSuCuerpo(g, [COCO.mesa[0], COCO.mesa[1] + COCO.r * 0.9, COCO.mesa[2]]), r = COCO.r / U3 * 0.97;
    const dosM = [0, 1].map((i) => apoya(i, [(i ? 1 : -1) * r, C[1] - 1, C[2] - 1], [i ? -1 : 1, 0.1, 0.0], [(i ? -1 : 1) * 0.25, 0.25, 0.9], [42, 24, 4])), alMesa = apoya(1, [M[0] - r * 0.9, M[1] + 2, M[2] + r * 0.25], [1, 0, -0.15], [0.15, 0.15, 0.95], [44, 30, 0]), orilla = { en: [30, 14, 8], dedos: [0.5, -0.3, 0.8], palma: [0, -1, 0.1], polo: [42, 24, -12] };
    return Object.assign(g, { coco: w < 5 ? paso(2.95, 3.5, w) : 1 - paso(7.6, 8.02, w), C, pose: { dobla: 0.56 * va, anda: a.anda, zanco: a.zanco, patas: k > 0.01 ? sentado(w, 1, 0.25 + 0.6 * gusto).map((q) => ({ ...q, k })) : null, gira: 0.42 * va, baja: 0.25 * va + 0.3 * sorbe + 0.45 * duerme - 0.35 * gusto, ladea: 0.14 * duerme, duerme, manos: manos([[orilla, k * (1 - pecho)], [dosM[0], pecho]], [[orilla, k * (1 - max(va, pecho))], [alMesa, va * (1 - pecho)], [dosM[1], pecho]]) } });
  },
  haz(c) {
    const { m, v, h, az } = c;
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
    const T1 = tela(c, 60, 12, (u, q) => enHamaca(mezcla(0.06, 0.94, u), q, 0, 0), tono), hilos = [0, 1].flatMap((l) => [0.02, 0.28, 0.5, 0.74, 0.98].map((q) => [l, q, sogaViva(c, 3, 0.028, MAR.soga)]));
    const N = 26, fl = new T.InstancedMesh((() => { const q = new Modelo(); q.pon(new T.ConeGeometry(0.05, 0.3, 5), '#fff3e0', { rx: PI, y: -0.13 }); q.esfera(0.05, '#f0705a', { n: 6 }); return q.geometria(); })(), c.obra, N), M = new T.Matrix4(); c.extra(fl); fl.frustumCulled = false; fl.castShadow = true;
    c.vive((w) => { const p = peso(w); T1.mueve((u, q) => enHamaca(mezcla(0.06, 0.94, u), q, w, p)); for (const [l, q, f] of hilos) f([[(l ? 1 : -1) * HAM.x * 1.02, HAM.y + 0.03, HAM.z], enHamaca(l ? 0.94 : 0.06, q, w, p)]); for (let i = 0; i < N; i++) { const [x, y, z] = enHamaca(mezcla(0.16, 0.84, i / (N - 1)), 0, w, p); M.makeRotationX(0.25 * sin(w * 2.3 + i) * 0.5).setPosition(x, y - 0.03, z + 0.01); fl.setMatrixAt(i, M); } fl.instanceMatrix.needsUpdate = true; });
    // El coco: verde, con el copete cortado y su pajilla.
    const coco = pieza(c, (q) => { const r = COCO.r; q.pon(new T.SphereGeometry(r, 16, 12, 0, ARO, 0.62, PI - 0.62), (_x, y) => (y > r * 0.55 ? '#d9e08a' : '#5fae4e'), { sy: 1.12 }).cil(r * 0.57, r * 0.57, 0.03, '#fff8e6', { y: r * 0.9, n: 16 }).pon(new T.TorusGeometry(r * 0.56, 0.028, 6, 18), '#eef0b0', { y: r * 0.92, rx: PI / 2 }).cil(r * 0.42, r * 0.42, 0.02, '#d7efe6', { y: r * 0.925, n: 14 }).tubo([[0.05, r * 0.3, -0.02], [0.0, r * 1.5, -0.05], [-0.01, r * 2.05, -0.08]], 0.027, '#f0705a', { n: 6, tramos: 6 }); });
    const s = conTu(c, (w) => descanso.gesto(w, c), 'ligero'); const P0 = new T.Vector3(COCO.mesa[0], COCO.mesa[1] + COCO.r * 1.02, COCO.mesa[2]), q0 = new T.Quaternion(); c.vive((w) => { const g = descanso.gesto(w, c); if (g.coco > 0) { sigueTorso(c, s, coco, g.C); coco.position.lerp(P0, 1 - g.coco); coco.quaternion.slerp(q0, 1 - g.coco); } else { coco.position.copy(P0); coco.quaternion.copy(q0); } });
    deja(c, { palo: [-3.95, 3.3, 0.1], mochila: [-5.05, 1.7, 0.42] });
    void v;
  },
};

// ── 2. Oficio: pulir una placa del caparazón ──
// Una golfina grande descansa en el agua bajita con el lomo verde de algas. «Tú» le cepilla tres placas: la mano derecha frota con el cepillo y la izquierda se apoya en el borde. Ella cierra los ojos; al final los abre y levanta la aleta.
const GOL = { x: -1.62, z: 0.95, y: -0.38, ry: -0.8, s: 2.12 }, TU_O = { x: 1.2, z: 0.4, x2: 0.72, z2: 1.4 };
/** Del caparazón (en sus medidas) al lugar, y al revés para las direcciones. */
const golf = ([x, y, z]) => { const k = cos(GOL.ry), q = sin(GOL.ry), a = x * GOL.s, b = z * GOL.s; return [GOL.x + a * k + b * q, GOL.y + y * GOL.s, GOL.z - a * q + b * k]; }, golfD = (n) => new T.Vector3(n.x * cos(GOL.ry) + n.z * sin(GOL.ry), n.y, -n.x * sin(GOL.ry) + n.z * cos(GOL.ry));
/** Qué placas pule y cuándo: [placa, desde, hasta]. */
const TURNOS = [[7, 2.25, 4.2], [6, 4.5, 7.15]];
const donde = (w) => { let i = TURNOS.findIndex(([, , b]) => w < b); if (i < 0) i = 1; const [k, a] = TURNOS[i], f = PLACAS[k], ant = i ? PLACAS[TURNOS[i - 1][0]] : f, u = paso(a - 0.25, a, w), r = w * 9.5, q = paso(a - 0.05, a + 0.25, w); return [mezcla(ant[0], f[0], u) + 0.08 + 0.08 * cos(r) * q, mezcla(ant[1], f[1], u) - 0.1 + 0.11 * sin(r) * q]; };
/** El cepillo de cerdas. */
const cepilloM = (r) => { r.bloque(0.34, 0.09, 0.62, ['#a5744a', '#d2a273'], { y: 0.13, r: 0.04 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) r.cil(0.03, 0.036, 0.12, j % 2 ? '#fff3e0' : '#ecd29a', { x: -0.12 + i * 0.08, y: 0.04, z: -0.26 + j * 0.087, n: 5 }); r.pon(new T.TorusGeometry(0.15, 0.025, 5, 12, PI), '#f0705a', { y: 0.16 }); };
const oficio = {
  vista: [0, 7], faroles: [[-7.7, 5.7], [7.4, 5.4]], arbol: [7.6, 2.8], estorba: [[-2, 0.6, 4.8], [-1, 4, 2.6], [1.8, 1.2, 1.8], [2.3, 4.6, 1.6], [0.8, 6.5, 1.2], [3.6, 2, 1.4]], menos: { mangle: 0.8 },
  ida: [[0, 8.7], [1.9, 5.4], [1.9, 2.3], [TU_O.x, TU_O.z]], vuelta: [[TU_O.x, TU_O.z], [1.9, 2.4], [1.9, 5.4], [0, 8.7]],
  poza: (x, z) => ovalo(x, z, -1.6, -2.2, 6.6, 7.4, 0.76, 1), suelo: (x, z, y) => mezcla(mezcla(y, min(y, 0.03), paso(8.2, 6.2, abs(x)) * paso(0, 3, z)), -0.6, oficio.poza(x, z)),
  tinte(c, x, z, y, { g }) { const k = oficio.poza(x, z); c.lerp(CB.set('#b98a5c'), 0.75 * paso(0.02, 0.3, k)); void y; void g; },
  gesto(w, c) {
    const a = ruta(w, [[0.15, 1.85, oficio.ida], [8.65, 10.2, oficio.vuelta]]), cep = rato(w, 2.0, 2.35, 7.25, 7.55), ap = rato(w, 1.95, 2.35, 7.6, 8.1), pal = rato(w, 7.55, 7.8, 8.25, 8.5), mira = rato(w, 7.7, 8.0, 8.4, 8.7), ry1 = -1.56;
    const ps = rato(w, 4.15, 4.6, 7.2, 7.7), X9 = a.x + (TU_O.x2 - TU_O.x) * ps, Z9 = a.z + (TU_O.z2 - TU_O.z) * ps, g = { x: X9, z: Z9, y: suela(c, X9, Z9), ry: w < 1.65 ? gira(0.55, a.ry, paso(0, 0.6, w)) : w < 8.5 ? gira(oficio.fin ?? a.ry, ry1, paso(1.65, 2.05, w)) : gira(ry1, a.ry, paso(8.5, 9.05, w)), pose: { dobla: (0.3 + 0.12 * paso(4.2, 4.6, w)) * max(cep, 0.6 * ap) } };
    const [px, pz] = donde(w), P = golf(lomoEn(px, pz)), N = golfD(normalDelLomo(px, pz)), H = [P[0] + N.x * 0.2, P[1] + N.y * 0.2, P[2] + N.z * 0.2], L = enSuCuerpo(g, H), n = enSuCuerpo(g, [H[0] - N.x, H[1] - N.y, H[2] - N.z]).map((v, i) => (v - L[i]) * U3), I = golf(lomoEn(mezcla(0.3, 0.5, ps), mezcla(-0.85, -0.5, ps))), IL = enSuCuerpo(g, [I[0], I[1] + 0.05, I[2]]), D = golf(lomoEn(0.5, -0.4)), DL = enSuCuerpo(g, [D[0], D[1] + 0.05, D[2]]);
    const frota = apoya(1, L, n, [-0.15, -0.1, 1], [44, 34, 0], 2), borde = apoya(0, IL, [0.1, -0.9, 0.4], [0.2, -0.2, 1], [42, 26, 0], 3), palmea = apoya(1, [DL[0], DL[1] + 5 * abs(sin(w * 8)), DL[2]], [0, -0.8, 0.5], [0, 0.2, 1], [44, 34, 0], 3);
    return Object.assign(g, { cep: w < 5 ? paso(2.0, 2.3, w) : 1 - paso(7.3, 7.55, w), P, N, pose: { ...g.pose, anda: a.anda, zanco: a.zanco, baja: 0.05 * cep - 0.3 * ps, gira: 0.36 * cep + 0.3 * ps + 0.45 * mira, manos: manos([[borde, ap]], [[frota, cep], [palmea, pal]]) } });
  },
  haz(c) {
    const { m, v, h, az } = c;
    // El caparazón: cada placa, de verde alga a pulida, según cuánto lleva el cepillo.
    const C = PIEL.golfina, q = new Modelo(), G = new T.Group(); G.position.set(GOL.x, GOL.y, GOL.z); G.rotation.y = GOL.ry; G.scale.setScalar(GOL.s); c.G.add(G); const lista = caparazon(q, C, { filas: 30, cols: 92 }); for (const l of [-1, 1]) void l; atras(q, C, {}); const cu = new T.Mesh(q.geometria(), c.obra), col = cu.geometry.attributes.color, limpio = col.array.slice(0, lista.length * 3), sucio = new Float32Array(limpio.length); cu.castShadow = cu.receiveShadow = true; cu.frustumCulled = false; G.add(cu);
    lista.forEach(([x, z, k, t], i) => { const n = ruido(x * 7 + 3, z * 7 + 9); CB.set(n > 0.55 ? '#46602f' : '#5b7a3c').lerp(C9.set('#8d9a58'), 0.3 * t + (k < 0 ? 0.35 : 0)); if (t < 0.1 && k >= 0) CB.set('#2f4424'); CB.toArray(sucio, i * 3); });
    // Lo pulido va más claro y con un brillo pintado arriba de cada placa.
    lista.forEach(([x, z, k, t], i) => { if (k < 0) return; const [px, pz] = PLACAS[k], br = paso(0.24, 0.04, hypot(x - px + 0.05, (z - pz - 0.05) * 1.3)); CB.fromArray(limpio, i * 3).multiplyScalar(1.12).lerp(C9.set('#fff6d8'), 0.62 * br).toArray(limpio, i * 3); void t; });
    let antes = ''; c.vive((w) => { const k = PLACAS.map((_, i) => { const t = TURNOS.find(([p]) => p === i); return t ? paso(t[1] + 0.1, t[2] - 0.1, w) : 0; }), f = k.map((e) => e.toFixed(2)).join(); if (f === antes) return; antes = f; lista.forEach(([x, z, p, t, p2], i) => { const e = p < 0 ? 0.25 : t < 0.16 ? max(k[p], k[p2] ?? 0) : k[p], d = p < 0 || t < 0.16 || e <= 0 || e >= 1 ? e : tope(e * 1.8 - hypot(x - PLACAS[p][0], z - PLACAS[p][1]) * 2.2 + 0.0); for (let j = 0; j < 3; j++) col.array[i * 3 + j] = mezcla(sucio[i * 3 + j], limpio[i * 3 + j], d); }); col.needsUpdate = true; });
    // La cabeza (ojos cerrados y abiertos) y las dos aletas de adelante.
    const parte = (f, x, y, z) => { const r = new Modelo(); f(r); const o = new T.Mesh(r.geometria(), c.obra); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.position.set(x, y, z); o.rotation.order = 'YXZ'; G.add(o); return o; }, cz = [true, false].map((cierra) => parte((r) => cabeza(r, C, { n: 18, cierra }), 0, 0.12, 0.86)), al = [-1, 1].map((l) => parte((r) => aleta(r, C, { l }), 0.56 * l, 0.06, 0.56));
    c.vive((w) => { const gusto = rato(w, 2.2, 2.8, 7.3, 7.7), fin = paso(7.4, 7.9, w), sal = rato(w, 7.7, 8.1, 9.6, 10.2), dormida = w < 1.5 || (w > 2.5 && w < 7.55); cz[0].visible = dormida; cz[1].visible = !dormida; for (const o of cz) o.rotation.set(-0.12 - 0.26 * gusto - 0.1 * fin + 0.03 * sin(w * 2.1), 0.1 * sin(w * 0.9) * (1 - fin) + 0.75 * fin, 0.09 * gusto * sin(w * 4.75)); al[0].rotation.set(0, 0.05 * sin(w * 1.3), 0.05); al[1].rotation.set(0, 0.05, -0.06); al[0].rotation.z = 0.06 - sal * (0.8 + 0.22 * sin(w * 8.5)); G.position.y = GOL.y + 0.012 * sin(w * 1.6); });
    // El cepillo: tabla de madera lavada y cerdas claras, con su soga para la mano.
    const cepillo = pieza(c, cepilloM), balde = [1.95, 0.35], yb = c.y(...balde), P0 = new T.Vector3(balde[0] - 0.02, yb + 0.565, balde[1]), q0 = new T.Quaternion().setFromEuler(new T.Euler(0, 0.5, 0.0)), M = new T.Matrix4(), X = new T.Vector3(), Z = new T.Vector3(), Y = new T.Vector3(), qv = new T.Quaternion();
    m.en({ x: balde[0], y: yb, z: balde[1] }, () => { valvaCubo(m); });
    const s = conTu(c, (w) => oficio.gesto(w, c)); c.vive((w) => { const g = oficio.gesto(w, c), k = g.cep; Y.copy(g.N).normalize(); Z.set(-0.55, 0, 0.9).addScaledVector(Y, -Z.dot(Y)); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); qv.setFromRotationMatrix(M.makeBasis(X, Y, Z)); cepillo.position.set(...g.P).addScaledVector(Y, 0.02); cepillo.quaternion.copy(qv); if (k < 1) { cepillo.position.lerp(P0, 1 - k); cepillo.position.y += 0.35 * sin(PI * k); cepillo.quaternion.slerp(q0, 1 - k); } });
    // Los dientes de perro: conitos blancos pegados al lomo. En las placas que se pulen se van soltando.
    { const l = Array.from({ length: 24 }, (_, i) => { const k = i < 9 ? 6 + (i % 2) : [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12][i % 11], a = az() * ARO, r = 0.05 + az() * 0.1, x = PLACAS[k][0] + cos(a) * r, z = PLACAS[k][1] + sin(a) * r, T1 = TURNOS.find(([p]) => p === k); return { x, z, s: 0.6 + az() * 0.6, t: T1 ? mezcla(T1[1] + 0.25, T1[2] - 0.35, az()) : 99 }; }), g = new Modelo(); g.cil(0.035, 0.1, 0.1, ['#d9cdb4', '#fffaf0'], { y: 0.04, n: 8 }).cil(0.03, 0.03, 0.02, '#8a8070', { y: 0.085, n: 6 }); const o = c.extra(new T.InstancedMesh(g.geometria(), c.obra, l.length)), MM = new T.Matrix4(), qq = new T.Quaternion(), U0 = new T.Vector3(0, 1, 0), PP = new T.Vector3(), SS = new T.Vector3(); o.castShadow = false; o.frustumCulled = false; c.vive((w) => { l.forEach((b, i) => { const p = golf(lomoEn(b.x, b.z)), u = tope((w - b.t) / 0.5); qq.setFromUnitVectors(U0, golfD(normalDelLomo(b.x, b.z))); o.setMatrixAt(i, MM.compose(PP.set(p[0] + 0.5 * u, p[1] + 0.03 + 1.4 * u - 2.4 * u * u, p[2] + 0.35 * u), qq, SS.setScalar(max(1e-4, b.s * (1 - paso(0.7, 1, u)))))); }); o.instanceMatrix.needsUpdate = true; }); }
    // La espuma y lo que se desprende.
    const esp = [], alga = []; for (const [k, a, b] of TURNOS) for (let i = 0; i < 26; i++) { const w = mezcla(a, b - 0.15, i / 26), [x, z] = donde(w), P = golf(lomoEn(x, z)), t = az() * ARO; (i % 3 ? esp : alga).push([w, [P[0], P[1] + 0.05, P[2]], [cos(t) * 0.9 + 0.3, 1.2 + az() * 1.2, sin(t) * 0.8], GOL.y + 0.3 + az() * 0.7, 0.6 + az() * 0.9]); void k; }
    granos(c, grano('#ffffff', 0.085), esp, 1.3); granos(c, grano('#5d7a3e', 0.07), alga, 1.2); aros(c, [[2.3, GOL.x + 1.9, -0.27, GOL.z + 2.0, 1.3], [4.2, GOL.x + 1.6, -0.27, GOL.z + 2.3, 1.5], [6.1, GOL.x + 1.9, -0.27, GOL.z + 2.0, 1.3], [8.0, GOL.x + 0.6, -0.27, GOL.z + 2.9, 1.3]]);
    // Los destellos de lo ya pulido.
    const st = new Modelo(); for (const a of [0, PI / 2]) st.pon(new T.ConeGeometry(0.05, 0.42, 4).translate(0, 0.21, 0), '#fffdf0', { rz: a }).pon(new T.ConeGeometry(0.05, 0.42, 4).translate(0, 0.21, 0), '#fffdf0', { rz: a + PI }); const des = c.extra(new T.InstancedMesh(st.geometria(), c.brilla, 6)), M2 = new T.Matrix4(); des.frustumCulled = false; const dl = [[7, 4.0], [6, 6.9], [7, 7.6], [6, 7.9], [7, 8.3], [6, 8.7]]; c.vive((w) => dl.forEach(([k, t0], i) => { const u = rato(w, t0, t0 + 0.25, t0 + 0.45, t0 + 0.9), P = golf(lomoEn(PLACAS[k][0] - 0.05, PLACAS[k][1] + 0.08)); des.setMatrixAt(i, M2.makeRotationZ(w * 1.2 + i).scale(X.setScalar(max(1e-4, u))).setPosition(P[0] + 0.1, P[1] + 0.12, P[2] + 0.15)); des.instanceMatrix.needsUpdate = true; }));
    PLAYA.uvaDePlaya(h, 6.4, c.y(6.4, 1.2), 1.2, 1.3, az); for (const [x, z, s] of [[2.9, 0.2, 0.42], [3.5, 0.7, 0.3], [-7.6, 2.4, 0.5], [4.6, -1.4, 0.4]]) PLAYA.coral(m, x, c.y(x, z), z, s, az);
    deja(c, { palo: [3.5, 3.4, -0.1] }); void v; void s;
  },
};
/** La cubeta: media almeja gigante con agua jabonosa. */
function valvaCubo(m) { m.en({ y: 0.02 }, () => { m.torno([[0, 0], [0.34, 0.02], [0.47, 0.3], [0.52, 0.52], [0.46, 0.5], [0.42, 0.36], [0, 0.36]], ['#f0705a', '#fff3e0'], { n: 18 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO; m.tubo([[cos(a) * 0.36, 0.03, sin(a) * 0.36], [cos(a) * 0.5, 0.3, sin(a) * 0.5], [cos(a) * 0.55, 0.54, sin(a) * 0.55]], 0.05, '#fff3e0', { n: 5, tramos: 4 }); } for (let i = 0; i < 12; i++) m.esfera(0.07 + (i % 3) * 0.03, '#ffffff', { x: cos(i * 2.4) * 0.3 * (i / 12) ** 0.5, y: 0.42, z: sin(i * 2.4) * 0.3 * (i / 12) ** 0.5, n: 7 }); }); }
oficio.fin = atan2(TU_O.x - 1.9, TU_O.z - 2.3);

// ── 3. Viaje: la concha con vela ──
// Una concha que flota, con una vela de abanico. «Tú» brinca a bordo con la concha quieta, amarrada; jala la soga y la vela se abre varilla por varilla; con la otra mano lleva el timón y da la vuelta por detrás de la piedra hasta la otra piedra de la orilla.
const VI = { x0: -2.05, x1: 2.5, z: 0.35, hondo: 2.9, sale: 2.95, llega: 7.15, asiento: 0.42, bx: -0.82 }, Q1 = [-2.85, 2.05], Q2 = [1.7, 2.05];
/** La concha en el segundo `w`: dónde va, hacia dónde y cuánto se ladea. */
const barcaEn = (w) => { const e = paso(VI.sale, VI.llega, w), z = (q) => VI.z - VI.hondo * sin(PI * q) ** 2, x = mezcla(VI.x0, VI.x1, e), dz = (z(min(1, e + 0.004)) - z(max(0, e - 0.004))) / (0.008 * (VI.x1 - VI.x0)), va = sin(PI * e), hunde = w > 2.25 ? 0.09 * Math.exp(-3 * (w - 2.25)) * sin((w - 2.25) * 9) : 0; return { x, z: z(e), y: -0.21 + 0.03 * sin(w * 1.9) * (w > 1.6 ? paso(2.3, 3, w) * (1 - 0.6 * paso(7.1, 7.5, w)) : 0) - hunde, ry: -Math.atan(dz) * 0.92, rx: 0.07 * va * sin(w * 1.3) + 0.09 * va, rz: 0.05 * va * sin(w * 1.7 + 1), va, e }; };
const E8 = new T.Euler(0, 0, 0, 'YXZ'), M8 = new T.Matrix4();
const enBarca = (b, p) => new T.Vector3(...p).applyMatrix4(M8.makeRotationFromEuler(E8.set(b.rx, b.ry, b.rz)).setPosition(b.x, b.y, b.z)).toArray();
const abreV = (w) => 0.08 + 0.92 * (0.45 * paso(2.6, 2.95, w) + 0.55 * paso(3.05, 3.45, w)) * (1 - paso(7.05, 7.6, w)), NV = 9, PIEV = [0.66, 1.2, 0];
/** La punta de la varilla `q` (0, junto al palo; 1, la de abajo) a `t` de su largo. */
const varilla = (q, t, k, w, va) => { const a = 0.03 + q * 1.5 * k, L = (2.75 + 0.3 * sin(PI * q)) * t, inf = 0.42 * k * sin(PI * min(1, q * 0.96 + 0.02)) * sin(PI * t * 0.85) * (0.55 + 0.45 * va) + 0.03 * sin(w * 5 + q * 7) * k * t; return [PIEV[0] + sin(a) * L, PIEV[1] + cos(a) * L, PIEV[2] - inf]; };
const viaje = {
  vista: [0, 8], faroles: [[-7.6, 5.5], [7.6, 5.5]], arbol: [7.4, 3.4], estorba: [[0, -1.6, 7], [-2.9, 3.4, 1.8], [1.7, 3.4, 1.8], [-2.4, 5.4, 1.2], [1.2, 6, 1.2]],
  ida: [[0, 8.7], [-2.5, 5.6], [Q1[0], Q1[1]]], vuelta: [[Q2[0], Q2[1]], [1.8, 5.2], [0, 8.7]],
  poza: (x, z) => ovalo(x, z, 0, -3.2, 8.4, 5.7, 0.8, 1), suelo: (x, z, y) => mezcla(mezcla(y, min(y, 0.05), paso(7.6, 6, abs(x)) * paso(1, 3, z)), -1.4, viaje.poza(x, z)),
  tinte(c, x, z) { c.lerp(CB.set('#b98a5c'), 0.7 * paso(0.02, 0.22, viaje.poza(x, z))); },
  gesto(w, c) {
    const a = ruta(w, w < 5 ? [[0.15, 1.5, viaje.ida]] : [[8.15, 9.6, viaje.vuelta]]), b = barcaEn(w), en = tope((w - 1.75) / 0.5), sale = tope((w - 7.55) / 0.5), k = paso(0, 1, en) * (1 - paso(0, 1, sale)), S = enBarca(b, [VI.bx, VI.asiento - 0.38, 0]), y0 = mezcla(suela(c, a.x, a.z), 0.17, rato(w, 1.15, 1.5, 8.15, 8.5)), rb = PI / 2 - 0.45 + 0.35 * b.ry;
    const g = { x: mezcla(a.x, S[0], k), z: mezcla(a.z, S[2], k), y: mezcla(y0, S[1], k) + 0.75 * sin(PI * (w < 5 ? en : sale)), ry: w < 1.3 ? gira(0.55, a.ry, paso(0, 0.6, w)) : w < 5 ? gira(gira(viaje.fin ?? PI, PI - 0.5, paso(1.3, 1.7, w)), rb, paso(1.7, 2.3, w)) : gira(rb, w < 8 ? 0.15 : a.ry, w < 8 ? paso(7.5, 8.0, w) : 1), rx: -0.05 * k, pose: { dobla: 0 } };
    if (w >= 8) g.ry = gira(0.15, a.ry, paso(8.0, 8.5, w));
    const jala = 0.5 - 0.5 * cos(tope((w - 2.5) / 1.05) * PI * 4), tim = rato(w, 2.35, 2.7, 7.0, 7.4), esc = rato(w, 2.25, 2.5, 7.1, 7.45), T1 = enSuCuerpo(g, enBarca(b, TIMON(b.ry, 1))), T0 = enSuCuerpo(g, enBarca(b, TIMON(b.ry, 0.6))), H = [12, mezcla(47, 33, jala), mezcla(35, 29, jala)];
    const listo = rato(w, 1.5, 1.75, 1.95, 2.3), adios = rato(w, 8.0, 8.2, 8.5, 8.8);
    return Object.assign(g, { H, esc, pose: { anda: a.anda, zanco: a.zanco, patas: k > 0.01 ? sentado(w, 1, 0.15).map((q) => ({ ...q, k })) : null, gira: -0.22 * k - 0.2 * b.va, baja: -0.1 * b.va, manos: manos([[agarra(0, T1, [T1[0] - T0[0], T1[1] - T0[1], T1[2] - T0[2]].map((v) => v), [0.1, 0.1, 1], [44, 30, -8]), tim], [ALAS, listo]], [[agarra(1, H, [0.15, 0.8, 0.6], [-0.75, 0.2, 0.4], [42, 30, 2]), esc], [ALAS, max(listo, 0)]]), saluda: adios * 0 } });
  },
  haz(c) {
    const { m, h, v, az } = c;
    // Las dos piedras de la orilla, donde se sube y donde se baja: coral de piedra, planas y quietas.
    for (const [x, z] of [Q1, Q2]) { m.torno([[0.95, -0.9], [1.0, -0.05], [0.9, 0.08], [0.72, 0.13], [0, 0.15]], ['#c9a98a', '#f3e2c8'], { x, z: z - 0.05, n: 13, sz: 0.86, ry: x }); m.torno([[1.02, -0.32], [1.05, -0.2], [0.98, -0.12]], '#8a7a5a', { x, z: z - 0.05, n: 13, sz: 0.86, ry: x }); for (const [a, b, s] of [[-1.05, 0.2, 0.3], [0.95, -0.35, 0.22]]) PLAYA.coral(m, x + a, c.y(x + a, z + b), z + b, s, az); for (let i = 0; i < 3; i++) m.pon(new T.CircleGeometry(0.05 + 0.02 * i, 6), '#b89878', { x: x + 0.4 * cos(i * 2.2), y: 0.155, z: z - 0.05 + 0.35 * sin(i * 2.2), rx: -PI / 2 }); }
    // El poste de amarre de cada lado, con su argolla de soga.
    for (const x of [Q1[0] - 1.15, Q2[0] + 1.25]) { m.tubo([[x, -1, 1.25], [x + 0.04, 0.6, 1.22], [x, 1.25, 1.2]], (t) => 0.15 - 0.03 * t, [MAR.tronco2, MAR.tronco3], { n: 8, tramos: 6 }); for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.16, 0.035, 5, 12), MAR.soga, { x: x + 0.03, y: 0.72 + i * 0.07, z: 1.21, rx: PI / 2 }); m.esfera(0.15, '#f0705a', { x, y: 1.3, z: 1.2, sy: 0.6, n: 9 }); }
    // La piedra del medio, por donde da la vuelta: coral cerebro y tubos que asoman del agua.
    m.en({ x: 0.25, y: -0.5, z: -0.35 }, () => { cerebro(m, 0.85, ['#e98f86', '#ffe0d2']); m.en({ x: -0.75, z: 0.2 }, () => cerebro(m, 0.5, ['#e3c08c', '#fff3e0'])); m.en({ x: 0.8, y: 0.1, z: -0.1 }, () => tubos(m, 0.55, [MAR.poza, '#8fe0d0'], 5, 4)); });
    // La concha: casco de costillas que nacen en la charnela, orilla ondeada, banca, palo y timón.
    const G = new T.Group(); G.rotation.order = 'YXZ'; c.G.add(G); const q = new Modelo(), NR = 15, casco = (r, a, fuera) => { const x = 1.78 * cos(a), z = 1.18 * sin(a) * (1 - 0.12 * cos(a)), an = atan2(z, x + 2.05), k = cos(an * NR * 2.9), on = 1 + 0.045 * k * r; return [x * r * on, (fuera ? -0.33 : -0.2) + 0.72 * r ** 2.6 + 0.24 * max(0, cos(a)) ** 2 * r ** 3 + 0.055 * k * r * r * (fuera ? 1 : 0.5), z * r * on, k]; };
    q.pon(...manta(10, 132, (i, j) => { const r = sin((i / 10) * PI / 2) ** 0.8, [x, y, z, k] = casco(r, (j / 132) * ARO, true); return [x, y, z, `#${CB.set('#ee6a50').lerp(C9.set('#ffe0cc'), (0.5 + 0.5 * k) ** 1.4).lerp(C9.set('#fff3e0'), paso(0.975, 1, r)).getHexString()}`]; }, false)); q.pon(...manta(7, 132, (i, j) => { const r = (i / 7) * 0.97, [x, y, z, k] = casco(r, (j / 132) * ARO, false); return [x, max(y + 0.02, 0), z, `#${CB.set('#f9b7a6').lerp(C9.set('#fff3e0'), 0.35 + 0.3 * k).getHexString()}`]; }, true)); q.pon(...manta(1, 132, (i, j) => { const [x, y, z] = casco(i ? 0.97 : 1, (j / 132) * ARO, !i); return [x, y + (i ? 0.02 : 0), z, '#fff3e0']; }, false));
    for (const l of [-1, 1]) q.pon(new T.ConeGeometry(0.24, 0.5, 4), ['#ffb08f', '#fff3e0'], { x: -1.7, y: 0.4, z: 0.26 * l, rx: l * 1.3, sx: 0.35 }); q.esfera(0.2, '#ffb08f', { x: -1.76, y: 0.4, n: 10 });
    q.bloque(0.62, 0.1, 1.75, ['#a5744a', '#d2a273'], { x: VI.bx, y: VI.asiento - 0.05, r: 0.04 }).cil(0.09, 0.06, 4.2, [MAR.tronco2, MAR.tronco3], { x: PIEV[0] - 0.06, y: 1.95, n: 9 }).cil(0.2, 0.24, 0.16, MAR.soga2, { x: PIEV[0] - 0.06, y: -0.08, n: 10 }); for (let i = 0; i < 3; i++) q.pon(new T.TorusGeometry(0.1, 0.03, 5, 10), MAR.soga, { x: PIEV[0] - 0.05, y: PIEV[1] - 0.06 + i * 0.06, rx: PI / 2 }); q.en({ x: PIEV[0] - 0.06, y: 3.95 }, () => caracol(q, { R: 0.16, H: 0.5, n: 6, porVuelta: 9, C: ['#fff3e0', '#f0705a', '#f9b7a6'], boca: false }));
    const cas = new T.Mesh(q.geometria(), c.obra); cas.castShadow = cas.receiveShadow = true; cas.frustumCulled = false; G.add(cas);
    // La espumita donde el casco toca el agua.
    const cin = pieza(c, (r) => r.pon(new T.TorusGeometry(1, 0.05, 5, 40).rotateX(PI / 2), '#f2fdff', { sx: 1.32, sz: 0.9, sy: 0.35 }), c.obra, false); c.vive((w) => { const b = barcaEn(w); cin.position.set(b.x, -0.285, b.z); cin.rotation.y = b.ry; });
    // El timón, que gira con el rumbo.
    const tm = new Modelo(), g1 = new T.Group(); tm.tubo([[0, 0.62, 0], [0.5, 0.78, 0.0], [TIM_L, 0.98, 0.0]], (t) => 0.05 - 0.012 * t, [MAR.tronco2, MAR.tronco3], { n: 7, tramos: 6 }).cil(0.045, 0.045, 1.0, MAR.tronco2, { y: 0.2, n: 7 }).bloque(0.42, 0.6, 0.06, ['#c94f45', '#f0705a'], { x: -0.2, y: -0.3, r: 0.03 }); { const o = new T.Mesh(tm.geometria(), c.obra); o.castShadow = true; g1.add(o); } g1.position.set(-1.92, 0, 0); G.add(g1);
    // La vela: nueve varillas y la tela que va entre ellas, en gajos claros y dorados.
    const st = new T.InstancedMesh((() => { const e = new Modelo(); e.cil(0.028, 0.02, 1, MAR.tronco3, { y: 0.5, n: 5 }); return e.geometria(); })(), c.obra, NV), Y0 = new T.Vector3(0, 1, 0), A = new T.Vector3(), B = new T.Vector3(), qq = new T.Quaternion(), MM = new T.Matrix4(), SS = new T.Vector3(); st.frustumCulled = false; st.castShadow = true; G.add(st);
    const paño = (w) => { const k = abreV(w), va = barcaEn(w).va; return (u, t) => { const on = 1 + 0.035 * abs(sin(u * (NV - 1) * PI)) * t; return varilla(u, (0.06 + 0.94 * t) * on, k, w, va); }; }, vela = tela(c, 48, 8, paño(0), (u, t) => { const gajo = Math.floor(min(NV - 1.01, u * (NV - 1))); return t > 0.93 ? '#f0705a' : gajo % 2 ? '#ffd98a' : '#fff6e6'; }, true); G.add(vela.o); const esc = sogaViva(c, 14, 0.026, MAR.soga); G.add(esc.o);
    const s = conTu(c, (w) => viaje.gesto(w, c)), LM = new T.Vector3();
    c.vive((w) => { const b = barcaEn(w), k = abreV(w), g = viaje.gesto(w, c); G.position.set(b.x, b.y, b.z); G.rotation.set(b.rx, b.ry, b.rz); G.updateMatrixWorld(true); g1.rotation.y = TIM_A(b.ry); vela.mueve(paño(w)); for (let i = 0; i < NV; i++) { A.set(...varilla(i / (NV - 1), 0.02, k, w, b.va)); B.set(...varilla(i / (NV - 1), 1.0, k, w, b.va)).sub(A); const L = B.length(); st.setMatrixAt(i, MM.compose(A, qq.setFromUnitVectors(Y0, B.divideScalar(L)), SS.set(1, L, 1))); } st.instanceMatrix.needsUpdate = true;
      const P = varilla(1, 0.8, k, w, b.va), cor = [0.05, 0.25, -0.5]; if (g.esc > 0.02) { s.obj.updateMatrixWorld(true); s.huesos[12].localToWorld(LM.set(0, -4.6, 1.5)); G.worldToLocal(LM); LM.lerp(A.set(-0.3, 0.55, -0.45), 1 - g.esc); esc([P, [mezcla(P[0], LM.x, 0.5), mezcla(P[1], LM.y, 0.5) - 0.12, mezcla(P[2], LM.z, 0.5)], LM.toArray(), [mezcla(LM.x, cor[0], 0.6) - 0.1, 0.42, mezcla(LM.z, cor[2], 0.6)], cor]); } else esc([P, [P[0] - 0.2, 0.9, -0.3], [-0.3, 0.5, -0.45], [-0.2, 0.3, -0.5], cor]); });
    // La estela y las gotas de la proa.
    const go = []; for (let i = 0; i < 60; i++) { const w = mezcla(3.5, 7.0, i / 60), b = barcaEn(w), P = enBarca(b, [1.5, 0, (i % 2 ? 1 : -1) * 0.75]); go.push([w, [P[0], -0.25, P[2]], [0.5 * cos(b.ry) + (az() - 0.5), 0.9 + az() * 0.9, -0.5 * sin(b.ry) + (i % 2 ? 0.7 : -0.7)], -0.32, 0.5 + az() * 0.8]); } granos(c, grano('#f4feff', 0.09), go, 1.0); aros(c, [[2.25, VI.x0, -0.27, VI.z, 2.2], ...Array.from({ length: 9 }, (_, i) => { const w = 3.4 + i * 0.42, P = enBarca(barcaEn(w), [-1.6, 0, 0]); return [w, P[0], -0.27, P[2], 0.9 + 0.1 * (i % 3)]; }), [7.6, VI.x1, -0.27, VI.z, 2.0]], 1.9);
    // La soga de amarre, floja, en la piedra de llegada.
    PLAYA.uvaDePlaya(h, -6.3, c.y(-6.3, 2.4), 2.4, 1.2, az); PLAYA.rinonina(h, 5.4, c.y(5.4, 3.6), 3.6, 1.1, az, null, c);
    deja(c, { palo: [5.0, 3.0, -0.1] }); void v;
  },
};
viaje.fin = atan2(Q1[0] + 2.5, Q1[1] - 5.6);
const TIM_L = 1.12, TIM_A = (rumbo) => -0.75 - 0.35 * sin(rumbo * 1.2);
/** Un punto de la caña del timón, en la concha. */
const TIMON = (rumbo, t) => { const a = TIM_A(rumbo), l = TIM_L * t * 0.94; return [-1.92 + cos(a) * l, mezcla(0.62, 0.98, t), -sin(a) * l]; };
export { descanso, oficio, viaje, valvaCubo, cepilloM };
