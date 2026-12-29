// (834) Las tortuguitas: acaban de nacer y una red vieja les cierra la playa. «Tú» da la vuelta, se agacha, agarra la soga con las dos manos y la levanta: por debajo pasan todas al mar. No toca a ninguna. Al final cuelga la red en una horqueta;
// cuando se va, se resbala sola.
import { abs, apoya, ARO, aros, atan2, conReloj, cos, enSuCuerpo, gira, hypot, manos, MAR, max, mezcla, min, Modelo, ovalo, parada, paso, PI, rato, sin, suela, T, tope } from './en-la-arena.js';
import { PLAYA } from './orilla-plantas.js';
import { aletaDeCria, cria, HOMBRO } from './tortugas-de-orilla.js';

const CB = new T.Color();
const RD = { x0: -3.3, x1: 2.5, z: 1.75, alto: 0.95 }, TU_N = [-0.45, 1.02], HQ = 0.62, NIDO = [1.5, 4.75], CRIAS = 15;
/** Lo que está alzada la soga, y dónde queda su punto más alto. */
const alzaR = (w) => paso(2.95, 3.6, w) * (1 - paso(14.2, 15.6, w)), picoR = (w) => mezcla(TU_N[0], HQ, paso(6.95, 7.45, w));
/** La red en el segundo `w`: `u`, de una estaca a la otra; `v`, de la soga de arriba al suelo. */
const enRed = (u, v, w, c) => {
  const x = mezcla(RD.x0, RD.x1, u), k = alzaR(w), px = picoR(w), an = 0.46, d = max(0, abs(x - px) - an), l = x < px ? px - an - RD.x0 : RD.x1 - px - an, s = max(0, 1 - d / l), flojo = RD.alto - 0.24 * sin(PI * u), arriba = mezcla(flojo, RD.alto + 0.93 * s ** 1.12, k), y0 = c.y(x, RD.z), alto = mezcla(arriba - 0.02, RD.alto - 0.05, k * s ** 0.5);
  return [x, y0 + arriba - v * min(alto, arriba - 0.02), RD.z + 0.08 * sin(u * 13 + v * 2) * v - 0.12 * k * s * (1 - v) + 0.05 * sin(w * 1.7 + u * 9) * v * k];
};
const CALA = (x, z) => ovalo(x, z, 0.4, -7.6, 8.2, 6.4, 0.72, 1);
export const tortuguitas = parada({
  vista: [0, 7], faroles: [[-7.8, 5.6], [7.6, 5.6]], arbol: [7.4, 3.0], estorba: [[-0.4, 1.5, 4.2], [-0.4, 4.6, 2.8], [-4.2, 3.2, 1.6], [-0.4, -2, 4.4], [-4, 5.6, 1.4]], palo: 2.9, menos: { concha: 0.6, palito: 0.3 },
  ida: [[-3.6, 5.6], [-4.2, 1.5], [-2.4, 0.75], TU_N], vuelta: [[TU_N[0] + 0.62, TU_N[1]], [-2.3, 0.6], [-4.2, 1.3], [-3.6, 5.6]], llega: 2.35, sale: 8.2, queda: 25,
  suelo: (x, z, y) => mezcla(y, -1.0, CALA(x, z)),
  tinte(c, x, z, _y, { g }) { c.lerp(CB.set('#b98a5c'), 0.75 * paso(0.0, 0.2, CALA(x, z))); const d = hypot(x - NIDO[0], (z - NIDO[1]) * 1.1); c.lerp(CB.set('#b07f4c'), 0.55 * paso(0.95, 0.5, d + (g - 0.5) * 0.2)); // lo removido del nido y los caminitos que dejan
    if (z < 4.6 && z > -2.6) { const k = abs(((x + 0.45 + 0.3 * sin(z * 1.3)) * 2.6) % 1); c.multiplyScalar(1 - 0.1 * paso(0.3, 0.1, abs(k - 0.5)) * paso(1.9, 1.2, abs(x + 0.45))); } },
  hace(w, c, a) {
    const x = w > 2.35 && w < 8.2 ? TU_N[0] + 0.62 * paso(6.95, 7.45, w) : a.x, agacha = rato(w, 2.45, 2.85, 2.95, 3.45), coge = rato(w, 2.5, 2.88, 7.5, 7.8), mira = rato(w, 3.7, 4.1, 6.7, 7.1), adios = rato(w, 7.75, 8.0, 8.2, 8.4);
    const g = { x, z: a.z, y: suela(c, x, a.z), ry: w < 5 ? gira(a.ry, 0.04, paso(2.3, 2.7, w)) : w < 8.1 ? 0.04 : gira(0.04, a.ry, paso(8.1, 8.6, w)), pose: { dobla: 0.42 * agacha } };
    // Las dos manos van por la soga, una a cada lado de él.
    const px = w < 5 ? TU_N[0] : picoR(w), H = [0, 1].map((i) => { const X = px + (i ? 0.72 : -0.72), P = enRed((X - RD.x0) / (RD.x1 - RD.x0), 0, w, c); return enSuCuerpo(g, P); }), T1 = H.map((p, i) => apoya(i, p, [0, -1, 0], [0, mezcla(-0.2, -0.12, alzaR(w)), 1], [44, 26, -6], 3)); // las dos manos cierran por encima de la soga, con los dedos hacia delante
    return Object.assign(g, { pose: { dobla: 0.42 * agacha + 0.06 * coge, anda: max(a.anda, 0.5 * sin(PI * tope((w - 6.95) / 0.5))), zanco: a.zanco + 0.3 * paso(6.95, 7.45, w), baja: 0.3 * agacha + 0.85 * mira, gira: 0.32 * mira * sin((w - 3.7) * 1.7), cielo: 0, saluda: adios, brazo: 1, manos: manos([[T1[0], coge]], [[T1[1], coge * (1 - adios)]]) } });
  },
  haz(c0) {
    const c = conReloj(c0, tortuguitas), { m, v, h, az } = c;
    // Las dos estacas, viejas, y la horqueta donde queda colgada la red.
    for (const x of [RD.x0, RD.x1]) { const y = c.y(x, RD.z); m.tubo([[x - 0.05, y - 0.4, RD.z], [x + 0.03, y + 0.7, RD.z + 0.02], [x, y + 1.35, RD.z]], (t) => 0.12 - 0.03 * t, [MAR.tronco2, MAR.tronco3], { n: 8, tramos: 6 }); for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.12, 0.032, 5, 12), MAR.soga, { x: x + 0.01, y: y + RD.alto - 0.05 + i * 0.06, z: RD.z, rx: PI / 2 }); }
    { const y = c.y(HQ, RD.z), z = RD.z - 0.12, Y = RD.alto + 0.8; m.tubo([[HQ + 0.06, y - 0.4, z], [HQ - 0.02, y + 0.9, z], [HQ, y + Y - 0.18, z]], (t) => 0.1 - 0.02 * t, [MAR.tronco2, MAR.tronco3], { n: 7, tramos: 6 }); for (const l of [-1, 1]) m.tubo([[HQ, y + Y - 0.24, z], [HQ + 0.15 * l, y + Y, z], [HQ + 0.21 * l, y + Y + 0.32, z]], (t) => 0.075 - 0.02 * t, [MAR.tronco, MAR.tronco3], { n: 6, tramos: 5 }); }
    // La red: hilos sueltos entre nudos; la soga de arriba con sus corchos.
    const NU = 18, NW = 5, hil = []; for (let i = -NW; i <= NU; i++) for (let k = 0; k < NW; k++) for (const s of [1, -1]) { const a = s > 0 ? i + k : i + NW - k, b = a + s; if (a >= 0 && b >= 0 && a <= NU && b <= NU) hil.push([a / NU, k / NW, b / NU, (k + 1) / NW]); } for (let i = 0; i < 22; i++) hil.push([i / 22, 1, (i + 1) / 22, 1]);
    const palito = (r, t) => { const e = new Modelo(); e.pon(new T.CylinderGeometry(r, r, 1, 4, 1, true), t, { y: 0.5 }); return e.geometria(); }, H1 = c.extra(new T.InstancedMesh(palito(0.014, '#d8c08a'), c.obra, hil.length)), H2 = c.extra(new T.InstancedMesh(palito(0.034, MAR.soga), c.obra, 30)), co = new Modelo(); co.esfera(0.1, '#f0705a', { sx: 1.35, n: 9 }).cil(0.045, 0.045, 0.3, '#fff3e0', { rz: PI / 2, n: 7 }); const CO = c.extra(new T.InstancedMesh(co.geometria(), c.obra, 9)); for (const o of [H1, H2, CO]) { o.frustumCulled = false; o.castShadow = o !== H1; }
    const A = new T.Vector3(), B = new T.Vector3(), Y0 = new T.Vector3(0, 1, 0), X0 = new T.Vector3(1, 0, 0), qq = new T.Quaternion(), MM = new T.Matrix4(), SS = new T.Vector3(), une = (o, i, p, q) => { A.set(...p); B.set(...q).sub(A); const L = B.length() || 1e-4; o.setMatrixAt(i, MM.compose(A, qq.setFromUnitVectors(Y0, B.divideScalar(L)), SS.set(1, L, 1))); };
    let antes = -1; c.vive((w) => { const f = (w > 2.8 && w < 7.6) || (w > 14 && w < 15.7) ? w : w < 5 || w > 15 ? 0 : 99; if (f === antes) return; antes = f; const t = f || 2.8; hil.forEach(([a, b, d, e], i) => une(H1, i, enRed(a, b, t, c), enRed(d, e, t, c))); for (let i = 0; i < 30; i++) une(H2, i, enRed(i / 30, 0, t, c), enRed((i + 1) / 30, 0, t, c)); for (let i = 0; i < 9; i++) { const u = [0.08, 0.17, 0.27, 0.37, 0.62, 0.7, 0.78, 0.87, 0.95][i], p = enRed(u, 0, t, c), q = enRed(u + 0.02, 0, t, c); A.set(...p); B.set(...q).sub(A).normalize(); CO.setMatrixAt(i, MM.compose(A, qq.setFromUnitVectors(X0, B), SS.set(1, 1, 1))); } for (const o of [H1, H2, CO]) o.instanceMatrix.needsUpdate = true; });
    // El nido: la arena removida, sus estaquitas con lazo y los cascarones; la luz de guardia es roja, porque la blanca las confunde.
    { const [nx, nz] = NIDO, y = c.y(nx, nz); m.pon(new T.TorusGeometry(0.62, 0.17, 7, 22), ['#c08f58', '#e6bd84'], { x: nx, y: y + 0.0, z: nz, rx: PI / 2, sy: 0.9, sz: 0.6 }).cil(0.5, 0.5, 0.05, '#9a6f42', { x: nx, y: y + 0.03, z: nz, n: 18 }); for (let i = 0; i < 7; i++) m.pon(new T.SphereGeometry(0.085, 8, 5, 0, ARO, 0, 1.7), '#fff8ea', { x: nx + cos(i * 2.4) * 0.3, y: y + 0.08, z: nz + sin(i * 2.4) * 0.26, rx: i, rz: i * 2 });
      const es = [[-1.25, -0.25], [-1.1, 0.75], [-0.1, 1.15], [1.0, 0.8], [1.25, -0.2]]; es.forEach(([a, b], i) => { const X = nx + a, Z = nz + b, Y = c.y(X, Z); m.cil(0.04, 0.05, 0.95, MAR.tronco3, { x: X, y: Y + 0.4, z: Z, n: 6 }).cil(0.05, 0.05, 0.12, '#f0705a', { x: X, y: Y + 0.8, z: Z, n: 6 }); if (i) { const [p, q] = es[i - 1], Y2 = c.y(nx + p, nz + q); m.tubo([[nx + p, Y2 + 0.72, nz + q], [(X + nx + p) / 2, (Y + Y2) / 2 + 0.6, (Z + nz + q) / 2], [X, Y + 0.72, Z]], 0.018, MAR.soga2, { n: 4, tramos: 6, tapas: false }); } });
      const X = nx + 1.7, Z = nz - 0.6, Y = c.y(X, Z); m.cil(0.05, 0.06, 1.0, MAR.tronco2, { x: X, y: Y + 0.42, z: Z, n: 7 }).cil(0.13, 0.13, 0.04, MAR.carey, { x: X, y: Y + 1.18, z: Z, n: 9 }); v.cil(0.1, 0.1, 0.24, '#ff5a3c', { x: X, y: Y + 1.04, z: Z, n: 10 }); }
    // Las tortuguitas: cada una con su carril y su hora. Llegan a la red y no pueden pasar; cuando se alza, corren al agua y se van nadando. Un rato después salen otras del nido.
    const cm = c.extra(new T.InstancedMesh(cria(), c.obra, CRIAS)), al = [-1, 1].map((l) => c.extra(new T.InstancedMesh(aletaDeCria(l), c.obra, CRIAS))), E = new T.Euler(0, 0, 0, 'YXZ'), W = new T.Matrix4();
    const L = Array.from({ length: CRIAS }, (_, i) => { const l = i % 2 ? 1 : -1, k = i >> 1, fila = k % 4, col = k > 3 ? 1 : 0; return { x: TU_N[0] + l * (0.86 + col * 0.7 + (fila % 2) * 0.1) + (az() - 0.5) * 0.12, z: 2.5 + fila * 0.66 + col * 0.3 + az() * 0.12, t: 3.6 + fila * 0.34 + col * 0.18 + az() * 0.12, f: az() * 6, s: 0.25 + az() * 0.03, d: (az() - 0.5) * 1.2 + l * 0.9, v: 1.7 + az() * 0.35 }; });
    for (const o of [cm, ...al]) { o.frustumCulled = false; o.castShadow = true; }
    c.siempre((w, t) => {
      L.forEach((q, i) => {
        // Las últimas nacen mientras él llega; las demás ya esperan, y son las que después vuelven a salir.
        const otra = w > 13, tarde = i > 9, n0 = otra ? 16.5 + i * 1.15 : 2.2 + (i - 10) * 0.45, nace = otra ? (tarde ? 0 : paso(n0, n0 + 3.4, w)) : tarde ? paso(n0, n0 + 1.2, w) : 1, ava = otra ? 0 : max(0, w - q.t) * q.v, za = tarde ? q.z + 0.9 : q.z, corre = nace > 0 && nace < 1;
        const z = mezcla(NIDO[1] - 0.2, za, nace) - ava, k = paso(1.2, -4, z), x = mezcla(NIDO[0], q.x, nace) + q.d * k * 1.5 + 0.05 * sin(t * 3 + q.f) * nace, ya = otra ? 0 : paso(q.t - 0.3, q.t + 0.2, w), anda = max(ya, corre ? 1 : 0, 0.35 * (0.5 + 0.5 * sin(t * 2.3 + q.f)));
        const piso = c.y(x, z), agua = paso(-0.2, -0.36, piso), y = mezcla(piso + 0.02, -0.33 - 0.5 * paso(-4.6, -6.6, z), agua), ph = t * mezcla(15, 9, agua > 0.5 ? 1 : 0) + q.f, quieta = PI + mezcla(0.4 * sin(q.f + t * 0.7), -0.35 * q.d * k, ya), ry = nace < 1 ? gira(atan2(q.x - NIDO[0], za - NIDO[1] + 0.2), quieta, paso(0.75, 1, nace)) : quieta;
        const esc = nace < 1 ? q.s * paso(0, 0.12, nace) : q.s * (1 - paso(-7.4, -8.6, z));
        E.set(0.06 * sin(ph) * (1 - agua), ry + 0.1 * anda * sin(ph), 0.08 * anda * cos(ph)); qq.setFromEuler(E); W.compose(A.set(x, y, z), qq, SS.setScalar(max(1e-4, esc))); cm.setMatrixAt(i, W);
        al.forEach((o, j) => { const l = j ? 1 : -1; E.set(0, l * 0.5 * anda * sin(ph + (agua > 0.5 ? 0 : j * PI)), -l * mezcla(0.1 + 0.12 * cos(ph + j * PI) * anda, 0.35 * sin(ph), agua)); o.setMatrixAt(i, MM.compose(A.set(HOMBRO[0] * l, HOMBRO[1], HOMBRO[2]), qq.setFromEuler(E), SS.setScalar(1)).premultiply(W)); });
      });
      for (const o of [cm, ...al]) o.instanceMatrix.needsUpdate = true;
    });
    aros(c, L.map((q, i) => { const zi = i > 9 ? q.z + 0.9 : q.z, t = q.t + (zi + 2.7) / q.v; return [t, q.x + q.d * 1.3, -0.27, -2.9, 0.55]; }), 1.4);
    PLAYA.uvaDePlaya(h, 5.6, c.y(5.6, 0.6), 0.6, 1.3, az); PLAYA.uvaDePlaya(h, -6.2, c.y(-6.2, 0.4), 0.4, 1.35, az); PLAYA.coral(m, -4.6, c.y(-4.6, -0.6), -0.6, 0.5, az); PLAYA.coral(m, 4.6, c.y(4.6, 2.6), 2.6, 0.36, az);
  },
});
