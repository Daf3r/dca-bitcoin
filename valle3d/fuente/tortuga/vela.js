// (834) La concha con vela: «Tú» brinca a bordo con la concha quieta; jala la soga y la vela se abre varilla por varilla; con la otra mano lleva el timón, y da la vuelta por detrás de la piedra hasta la otra piedra de la orilla.
// Cuando se va, la corriente la devuelve, con la vela recogida.
import { abs, agarra, ALAS, ARO, aros, atan2, conReloj, cos, enSuCuerpo, gira, grano, granos, manos, MAR, max, mezcla, min, Modelo, ovalo, parada, paso, PI, pieza, rato, sentado, sin, sogaViva, suela, T, tela, tope } from './en-la-arena.js';
import { PLAYA } from './orilla-plantas.js';
import { caracol, cerebro, manta, tubos } from './piezas-mar.js';

const CB = new T.Color(), C9 = new T.Color();
const VI = { x0: -2.85, x1: 1.7, z: 0.35, hondo: 2.9, sale: 2.95, llega: 7.15, asiento: 0.42, bx: -0.82 }, Q1 = [-5, 1.75], Q2 = [-0.75, 2.1]; // las dos quedan a la izquierda de la concha: «Tú» nunca se le para delante
/** La concha en el segundo `w`: dónde va, hacia dónde y cuánto se ladea. */
const barcaEn = (w) => { const e = paso(VI.sale, VI.llega, w) * (1 - paso(13, 27, w)), z = (q) => VI.z - VI.hondo * sin(PI * q) ** 2, x = mezcla(VI.x0, VI.x1, e), dz = (z(min(1, e + 0.004)) - z(max(0, e - 0.004))) / (0.008 * (VI.x1 - VI.x0)), va = sin(PI * e), hunde = w > 2.25 ? 0.09 * Math.exp(-3 * (w - 2.25)) * sin((w - 2.25) * 9) : 0; return { x, z: z(e), y: -0.21 + 0.03 * sin(w * 1.9) * (w > 1.6 ? paso(2.3, 3, w) * (1 - 0.6 * paso(7.1, 7.5, w)) : 0) - hunde, ry: -Math.atan(dz) * 0.92, rx: 0.07 * va * sin(w * 1.3) + 0.09 * va, rz: 0.05 * va * sin(w * 1.7 + 1), va, e }; };
const E8 = new T.Euler(0, 0, 0, 'YXZ'), M8 = new T.Matrix4();
const enBarca = (b, p) => new T.Vector3(...p).applyMatrix4(M8.makeRotationFromEuler(E8.set(b.rx, b.ry, b.rz)).setPosition(b.x, b.y, b.z)).toArray();
const TIM_L = 1.12, TIM_A = (rumbo) => -0.75 - 0.35 * sin(rumbo * 1.2);
/** Un punto de la caña del timón, en la concha. */
const TIMON = (rumbo, t) => { const a = TIM_A(rumbo), l = TIM_L * t * 0.94; return [-1.92 + cos(a) * l, mezcla(0.62, 0.98, t), -sin(a) * l]; };
const abreV = (w) => 0.08 + 0.92 * (0.45 * paso(2.6, 2.95, w) + 0.55 * paso(3.05, 3.45, w)) * (1 - paso(7.05, 7.6, w)), NV = 9, PIEV = [0.66, 1.2, 0];
/** La punta de la varilla `q` (0, junto al palo; 1, la de abajo) a `t` de su largo. */
const varilla = (q, t, k, w, va) => { const a = 0.03 + q * 1.5 * k, L = (2.75 + 0.3 * sin(PI * q)) * t, inf = 0.42 * k * sin(PI * min(1, q * 0.96 + 0.02)) * sin(PI * t * 0.85) * (0.55 + 0.45 * va) + 0.03 * sin(w * 5 + q * 7) * k * t; return [PIEV[0] + sin(a) * L, PIEV[1] + cos(a) * L, PIEV[2] - inf]; };
/** Dónde hay agua. */
const POZA = (x, z) => ovalo(x, z, 0, -3.2, 8.4, 5.7, 0.8, 1);
export const vela = parada({
  vista: [-0.5, 8], faroles: [[-7.6, 5.5], [7.6, 5.5]], arbol: [7.4, 3.4], estorba: [[0, -1.6, 7], [-5, 3.4, 1.8], [-0.7, 3.4, 1.8], [-4.9, 5.4, 1.4], [-0.6, 6, 1.2]],
  ida: [[-4.9, 5.4], [Q1[0], Q1[1]]], vuelta: [[Q2[0], Q2[1]], [-0.5, 5.2]], llega: 1.5, sale: 8.15, queda: 20,
  suelo: (x, z, y) => mezcla(mezcla(y, min(y, 0.05), paso(7.6, 6, abs(x)) * paso(-0.4, 1, z)), -1.4, POZA(x, z)),
  tinte(c, x, z) { c.lerp(CB.set('#b98a5c'), 0.7 * paso(0.02, 0.22, POZA(x, z))); },
  hace(w, c, a) {
    const b = barcaEn(w), en = tope((w - 1.75) / 0.5), sale = tope((w - 7.55) / 0.5), k = paso(0, 1, en) * (1 - paso(0, 1, sale)), S = enBarca(b, [VI.bx, VI.asiento - 0.38, 0]), y0 = mezcla(suela(c, a.x, a.z), 0.22, rato(w, 1.05, 1.45, 8.15, 8.5)), rb = PI / 2 - 0.45 + 0.35 * b.ry;
    const g = { x: mezcla(a.x, S[0], k), z: mezcla(a.z, S[2], k), y: mezcla(y0, S[1], k) + 0.75 * sin(PI * (w < 5 ? en : sale)), ry: w < 4.7 ? gira(gira(a.ry, PI / 2 + 0.2, paso(1.2, 1.7, w)), rb, paso(1.7, 2.3, w)) : gira(rb, w < 8 ? -0.35 : a.ry, w < 8 ? paso(7.5, 8.0, w) : 1), rx: -0.05 * k, pose: { dobla: 0 } };
    if (w >= 8) g.ry = gira(-0.35, a.ry, paso(8.0, 8.5, w));
    const jala = 0.5 - 0.5 * cos(tope((w - 2.5) / 1.05) * PI * 4), tim = rato(w, 2.35, 2.7, 7.0, 7.4), esc = rato(w, 2.25, 2.5, 7.1, 7.45), T1 = enSuCuerpo(g, enBarca(b, TIMON(b.ry, 1))), T0 = enSuCuerpo(g, enBarca(b, TIMON(b.ry, 0.6))), H = [12, mezcla(47, 33, jala), mezcla(35, 29, jala)];
    const listo = rato(w, 1.5, 1.75, 1.95, 2.3);
    return Object.assign(g, { H, esc, pose: { anda: a.anda, zanco: a.zanco, patas: k > 0.01 ? sentado(w, 1, 0.15).map((q) => ({ ...q, k })) : null, gira: -0.22 * k - 0.2 * b.va, baja: -0.1 * b.va, manos: manos([[agarra(0, T1, [T1[0] - T0[0], T1[1] - T0[1], T1[2] - T0[2]], [0.1, 0.1, 1], [44, 30, -8]), tim], [ALAS, listo]], [[agarra(1, H, [0.15, 0.8, 0.6], [-0.75, 0.2, 0.4], [42, 30, 2]), esc], [ALAS, listo]]), } });
  },
  haz(c0) {
    const c = conReloj(c0, vela), { m, h, az } = c;
    // Las dos piedras de la orilla, donde se sube y donde se baja: coral de piedra, planas y quietas.
    for (const [x, z] of [Q1, Q2]) { m.torno([[0.95, -0.9], [1.0, -0.02], [0.92, 0.12], [0.74, 0.18], [0, 0.2]], ['#c9a98a', '#f3e2c8'], { x, z: z - 0.05, n: 13, sz: 0.86, ry: x }); m.torno([[1.02, -0.32], [1.05, -0.2], [0.98, -0.12]], '#8a7a5a', { x, z: z - 0.05, n: 13, sz: 0.86, ry: x }); for (const [a, b, s] of [[-1.05, 0.2, 0.3], [0.95, -0.35, 0.22]]) PLAYA.coral(m, x + a, c.y(x + a, z + b), z + b, s, az); for (let i = 0; i < 3; i++) m.pon(new T.CircleGeometry(0.05 + 0.02 * i, 6), '#b89878', { x: x + 0.4 * cos(i * 2.2), y: 0.2, z: z - 0.05 + 0.35 * sin(i * 2.2), rx: -PI / 2 }); }
    // El poste de amarre de cada lado, con su argolla de soga.
    for (const [x, z] of [[Q1[0] - 1.2, 1.2], [Q2[0] + 1.65, 2.15]]) { m.tubo([[x, -1, z + 0.05], [x + 0.04, 0.6, z + 0.02], [x, 1.25, z]], (t) => 0.15 - 0.03 * t, [MAR.tronco2, MAR.tronco3], { n: 8, tramos: 6 }); for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.16, 0.035, 5, 12), MAR.soga, { x: x + 0.03, y: 0.72 + i * 0.07, z: z + 0.01, rx: PI / 2 }); m.esfera(0.15, '#f0705a', { x, y: 1.3, z, sy: 0.6, n: 9 }); }
    // La piedra del medio, por donde da la vuelta: coral cerebro y tubos que asoman del agua.
    m.en({ x: -0.55, y: -0.5, z: -0.35 }, () => { cerebro(m, 0.85, ['#e98f86', '#ffe0d2']); m.en({ x: -0.75, z: 0.2 }, () => cerebro(m, 0.5, ['#e3c08c', '#fff3e0'])); m.en({ x: 0.8, y: 0.1, z: -0.1 }, () => tubos(m, 0.55, [MAR.poza, '#8fe0d0'], 5, 4)); });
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
    const paño = (w) => { const k = abreV(w), va = barcaEn(w).va; return (u, t) => { const on = 1 + 0.035 * abs(sin(u * (NV - 1) * PI)) * t; return varilla(u, (0.06 + 0.94 * t) * on, k, w, va); }; }, trapo = tela(c, 48, 8, paño(0), (u, t) => { const gajo = Math.floor(min(NV - 1.01, u * (NV - 1))); return t > 0.93 ? '#f0705a' : gajo % 2 ? '#ffd98a' : '#fff6e6'; }, true); G.add(trapo.o); const esc = sogaViva(c, 14, 0.026, MAR.soga); G.add(esc.o);
    const LM = new T.Vector3();
    c.vive((w) => { const b = barcaEn(w), k = abreV(w), { g, oso: s } = c.tu; G.position.set(b.x, b.y, b.z); G.rotation.set(b.rx, b.ry, b.rz); G.updateMatrixWorld(true); g1.rotation.y = TIM_A(b.ry); trapo.mueve(paño(w)); for (let i = 0; i < NV; i++) { A.set(...varilla(i / (NV - 1), 0.02, k, w, b.va)); B.set(...varilla(i / (NV - 1), 1.0, k, w, b.va)).sub(A); const L = B.length(); st.setMatrixAt(i, MM.compose(A, qq.setFromUnitVectors(Y0, B.divideScalar(L)), SS.set(1, L, 1))); } st.instanceMatrix.needsUpdate = true;
      const P = varilla(1, 0.8, k, w, b.va), cor = [0.05, 0.25, -0.5]; if (s && g?.esc > 0.02) { s.obj.updateMatrixWorld(true); s.huesos[12].localToWorld(LM.set(0, -4.6, 1.5)); G.worldToLocal(LM); LM.lerp(A.set(-0.3, 0.55, -0.45), 1 - g.esc); esc([P, [mezcla(P[0], LM.x, 0.5), mezcla(P[1], LM.y, 0.5) - 0.12, mezcla(P[2], LM.z, 0.5)], LM.toArray(), [mezcla(LM.x, cor[0], 0.6) - 0.1, 0.42, mezcla(LM.z, cor[2], 0.6)], cor]); } else esc([P, [P[0] - 0.2, 0.9, -0.3], [-0.3, 0.5, -0.45], [-0.2, 0.3, -0.5], cor]); });
    // La estela y las gotas de la proa.
    const go = []; for (let i = 0; i < 60; i++) { const w = mezcla(3.5, 7.0, i / 60), b = barcaEn(w), P = enBarca(b, [1.5, 0, (i % 2 ? 1 : -1) * 0.75]); go.push([w, [P[0], -0.25, P[2]], [0.5 * cos(b.ry) + (az() - 0.5), 0.9 + az() * 0.9, -0.5 * sin(b.ry) + (i % 2 ? 0.7 : -0.7)], -0.32, 0.5 + az() * 0.8]); } granos(c, grano('#f4feff', 0.09), go, 1.0); aros(c, [[2.25, VI.x0, -0.27, VI.z, 2.2], ...Array.from({ length: 9 }, (_, i) => { const w = 3.4 + i * 0.42, P = enBarca(barcaEn(w), [-1.6, 0, 0]); return [w, P[0], -0.27, P[2], 0.9 + 0.1 * (i % 3)]; }), [7.6, VI.x1, -0.27, VI.z, 2.0]], 1.9);
    PLAYA.uvaDePlaya(h, -6.9, c.y(-6.9, 2.4), 2.4, 1.2, az); PLAYA.rinonina(h, 5.4, c.y(5.4, 3.6), 3.6, 1.1, az, null, c);
  },
});
