// (666) El telar de los puentes: se teje, tabla por tabla, el puente que hará falta después. «Tú» y el carpintero se pasan la lanzadera de mano a mano.
import * as T from 'three';
import { TOMA } from '../gestos.js';
import { arranca, Modelo, paso, tope } from '../util.js';
import { botonGrande, carreteDeLuz, entera, ORO, VERDE } from './hilo-suelto.js';
import { anda, FIERRO, gira, MADC, MADO } from './pasos.js';

const { abs, cos, floor, max, PI, sin } = Math;
/** Dónde se paran los dos, y cada cuántos segundos vuelve la lanzadera al mismo lado. */
const TEJE = { x: 4.42, z: 1.62, P: 3.4 };
/** La lanzadera a los `r` segundos de tejer: de -1 (con «Tú») a 1 (con quien está enfrente), y cuántas pasadas van. */
const pasada = (r) => { const n = floor(r / (TEJE.P / 2)), u = (r / (TEJE.P / 2)) % 1, e = arranca(tope((u - 0.2) / 0.52), 0.16, 0.3); return { n, u, s: n % 2 ? 1 - 2 * e : -1 + 2 * e, va: u > 0.2 && u < 0.72 }; };
export const telar = {
  va: [0.2, 2.1, -TEJE.x, TEJE.z], vista: [0, 6.4], faroles: [[-7.6, 5.7], [7.6, 5.7]], arbol: [-7.4, 2.8], estorba: [[0, 1.4, 5.6], [0, 5, 3.4], [-6.2, 1.2, 1.6], [6.4, 1.2, 1.6]],
  /** Pasa la lanzadera, y el de enfrente se la devuelve. */
  gesto(w, _c, de = [0, 8.7]) {
    const a = anda(w, [[0.2, 2.1, de, [-TEJE.x, TEJE.z]]]), q = pasada(max(0, w - 2.6)), listo = paso(2.0, 2.5, w), tiene = tope(-q.s) ** 0.6;
    return { x: a.x, z: a.z, ry: w < 2 ? gira(0.55, a.ry ?? 0.55, paso(0.2, 0.65, w)) : gira(a.ry, 1.42, paso(2.0, 2.6, w)), pose: { anda: a.anda, zanco: a.zanco, manos: listo ? [{ capas: [[TOMA.bandeja, listo * (0.55 + 0.45 * tiene)]] }, { capas: [[TOMA.reposa, listo]] }] : undefined, gira: -0.5 * listo, baja: 0.35 * listo, mece: 0.35 * listo * sin(w * 1.9) } };
  },
  haz(c) {
    const { m, v } = c, y0 = c.y(0, 1.5), Z = 1.3, W = 5.0, AL = 5.6, MD = ['#c98f56', '#b97c45', '#d5a068', '#a86b3a'];
    for (const s of [-1, 1]) {
      const g = c.y(s * 3.15, Z) - 0.15; m.bloque(0.46, AL + 0.35, 0.5, ['#7d4c2a', '#a9683a'], { x: s * 3.15, y: g + (AL + 0.35) / 2, z: Z - 0.1, r: 0.09 }).bloque(0.62, 0.3, 3.0, MADO, { x: s * 3.15, y: g + 0.26, z: Z + 0.1, r: 0.08 }).bloque(0.26, 2.0, 0.26, MADO, { x: s * 3.15, y: g + 1.05, z: Z - 0.95, rx: 0.62, r: 0.06 });
      m.cil(0.36, 0.36, 0.3, ORO, { x: s * 3.15, y: y0 + AL - 0.35, z: Z + 0.22, rx: PI / 2, n: 18 }).esfera(0.14, '#c98f34', { x: s * 3.15, y: y0 + AL - 0.35, z: Z + 0.42, n: 10 }); botonGrande(m, s * 3.15, y0 + 3.3, Z + 0.18, 0.3, ['#54439c', '#a99be0'], { rx: PI / 2 });
      m.esfera(0.3, ORO, { x: s * 3.15, y: y0 + AL + 0.42, z: Z - 0.1, n: 14 });
    }
    // El plegador de arriba, con el hilo enrollado, y su rueda de trinquete.
    m.cil(0.3, 0.3, 6.9, ['#a9683a', '#d39a5b'], { y: y0 + AL - 0.35, z: Z, rz: PI / 2, n: 14 }); { const g = new T.CylinderGeometry(0.4, 0.4, W, 20, 1, true); v.pon(g, entera(g, VERDE), { y: y0 + AL - 0.35, z: Z, rz: PI / 2 }); } for (let i = 0; i <= 16; i++) m.pon(new T.TorusGeometry(0.405, 0.02, 4, 18), '#1c7a50', { x: -W / 2 + (i / 16) * W, y: y0 + AL - 0.35, z: Z, ry: PI / 2 });
    m.pon(new T.TorusGeometry(0.62, 0.1, 7, 26), ORO, { x: -3.72, y: y0 + AL - 0.35, z: Z, ry: PI / 2 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI; m.bloque(0.09, 1.7, 0.09, MADC, { x: -3.72, y: y0 + AL - 0.35, z: Z, rx: a, r: 0.03 }); } m.cil(0.09, 0.09, 0.7, FIERRO, { x: -3.5, y: y0 + AL - 0.35, z: Z, rz: PI / 2, n: 8 });
    // La urdimbre: hilos de luz de arriba abajo; y el peine.
    for (let i = 0; i < 25; i++) { const x = -W / 2 + 0.12 + (i / 24) * (W - 0.24), g = new T.BoxGeometry(0.045, AL - 1.7, 0.03); v.pon(g, entera(g, i % 2 ? VERDE : [2.35, 2.86, 2.6]), { x, y: y0 + 1.3 + (AL - 1.7) / 2, z: Z + (i % 2 ? 0.05 : -0.05) }); }
    m.bloque(W + 0.7, 0.2, 0.2, MADO, { y: y0 + 2.86, z: Z + 0.12, r: 0.05 }).bloque(W + 0.7, 0.2, 0.2, MADO, { y: y0 + 2.36, z: Z + 0.12, r: 0.05 }); for (let i = 0; i < 26; i++) m.caja(0.05, 0.36, 0.05, '#f4e6c4', { x: -W / 2 + (i / 25) * W, y: y0 + 2.61, z: Z + 0.12 });
    // El puente tejido: sale por debajo, pasa sobre el enjulio y se enrolla. `s`, los metros desde donde se teje.
    const curva = new T.CatmullRomCurve3([[1.5, 0], [1.2, 0.03], [0.98, 0.16], [0.86, 0.5], [0.66, 0.95], [0.38, 1.5], [0.16, 2.2], [0.1, 2.9], [0.13, 3.5], [0.5, 4.12], [1.06, 4.12], [1.44, 3.68], [1.36, 3.08], [0.92, 2.86], [0.5, 3.1], [0.5, 3.5], [0.78, 3.7]].map(([y, z]) => new T.Vector3(0, y, z)), false, 'centripetal'), Lc = curva.getLength(), NT = floor(Lc / 0.29), T0 = new T.Vector3();
    const tablas = new T.InstancedMesh(new Modelo().bloque(W, 0.09, 0.262, '#ffffff', { r: 0.03 }).geometria(), c.obra, NT), M4 = new T.Matrix4(), RX = new T.Matrix4(), CT = new T.Color(); tablas.castShadow = tablas.receiveShadow = true; tablas.frustumCulled = false; c.extra(tablas);
    const cuerdas = [-1, 1].map((s) => s * (W / 2 - 0.32)); for (const x of cuerdas) { const g = new T.TubeGeometry(new T.CatmullRomCurve3(curva.getPoints(60).map((p) => new T.Vector3(x, y0 + p.y, Z + p.z))), 90, 0.085, 6); v.pon(g, entera(g, VERDE)); }
    let corrio = -1; const pon = (corre) => { if (corre === corrio) return; corrio = corre; for (let i = 0; i < NT; i++) { const s = tope(((i + (corre % 2)) * 0.29 + 0.1) / Lc); curva.getPointAt(s, T0); const d = curva.getTangentAt(s); M4.makeTranslation((((i * 37) % 5) - 2) * 0.018, y0 + T0.y, Z + T0.z).multiply(RX.makeRotationX(Math.atan2(-d.y, d.z))); tablas.setMatrixAt(i, M4); } tablas.instanceMatrix.needsUpdate = true; };
    for (let i = 0; i < NT; i++) tablas.setColorAt(i, CT.set(MD[i % 2 ? 0 : 2])); m.cil(0.2, 0.2, 6.2, ['#8a5a34', '#c98a5a'], { y: y0 + 0.74, z: Z + 0.2, rz: PI / 2, n: 12 });
    // La tabla por donde corre la lanzadera, y la lanzadera: una barquita con su canilla de luz.
    m.bloque(6.2, 0.1, 0.42, MADC, { y: y0 + 1.38, z: Z + 0.52, r: 0.04 }); const lan = new Modelo(), luzL = new Modelo(); lan.pon(new T.SphereGeometry(1, 20, 12), ['#6e4026', '#d39a5b'], { sx: 0.72, sy: 0.15, sz: 0.17 }).bloque(0.62, 0.12, 0.2, '#4b2b1a', { y: 0.075, r: 0.04 }); { const g = new T.CapsuleGeometry(0.085, 0.36, 4, 10); luzL.pon(g, entera(g, VERDE), { y: 0.13, rz: PI / 2 }); }
    const LG = new T.Group(); LG.add(new T.Mesh(lan.geometria(), c.obra), new T.Mesh(luzL.geometria(), c.brilla)); LG.children[0].castShadow = true; c.extra(LG);
    // El hilo que la lanzadera va dejando: una sola barra que se alarga.
    const hb = new T.BoxGeometry(1, 0.05, 0.05), hm = new Modelo(); hm.pon(hb, entera(hb, VERDE)); const hiloL = new T.Mesh(hm.geometria(), c.brilla); c.extra(hiloL);
    // Teje mientras «Tú» esté ahí; si se va, se acaba la vuelta y la lanzadera lo espera de su lado.
    let r = 0; const q0 = () => pasada(r);
    c.vive((_t, dt) => { if (c.tu.k === 1) r = max(0, c.tu.w - 2.6); else if (r) r = floor(r / TEJE.P) === floor((r + dt) / TEJE.P) ? r + dt : 0; });
    c.oso('tallador', TEJE.x, TEJE.z, { alto: 3.0, ry: -1.42, guarda: true, pose: (t) => ({ manos: [{ capas: [[TOMA.reposa, 1]] }, { capas: [[TOMA.bandeja, 0.55 + 0.45 * tope(q0().s) ** 0.6]] }], gira: 0.5, baja: 0.3, mece: 0.3 * sin(t * 1.9 + 2) }) });
    c.vive(() => { const q = q0(), X = 3.1 * q.s; LG.position.set(X, y0 + 1.58, Z + 0.52); const de = q.n % 2 ? 2.6 : -2.6; hiloL.visible = q.va; hiloL.position.set((tope(X, -2.6, 2.6) + de) / 2, y0 + 1.56, Z + 0.2); hiloL.scale.x = max(0.01, abs(tope(X, -2.6, 2.6) - de)); pon(q.n + paso(0.74, 0.92, q.u)); });
    for (const s of [-1, 1]) { c.hal(s * 1.7, y0 + 4.4, Z + 0.6, 2.4); c.lamp(s * 2.6, y0 + 3.4, Z + 2.4, 6.5); }
    // El farolito del taller: cuelga del plegador, delante de los hilos, y alumbra las manos de los dos.
    { const xf = 0, yf = y0 + AL - 1.55, zf = Z + 0.95; m.tubo([[xf, yf + 1.2, Z], [xf, yf + 1.3, zf - 0.3], [xf, yf + 1.05, zf]], 0.05, FIERRO, { n: 6, tramos: 10 }).tubo([[xf, yf + 1.05, zf], [xf, yf + 0.5, zf]], 0.03, FIERRO, { n: 5, tramos: 2 }).cil(0.4, 0.08, 0.3, FIERRO, { x: xf, y: yf + 0.4, z: zf, n: 6 }).cil(0.24, 0.32, 0.1, FIERRO, { x: xf, y: yf - 0.38, z: zf, n: 6 }); for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * 2 * PI; m.tubo([[xf + cos(a) * 0.33, yf + 0.28, zf + sin(a) * 0.33], [xf + cos(a) * 0.23, yf - 0.34, zf + sin(a) * 0.23]], 0.028, FIERRO, { n: 4, tramos: 1 }); }
      v.cil(0.21, 0.3, 0.58, '#ffe2a4', { x: xf, y: yf - 0.03, z: zf, n: 6 }); c.hal(xf, yf, zf + 0.35, 3.4); c.lamp(-2.7, y0 + 3.2, Z + 3.0, 7.5); c.lamp(2.7, y0 + 3.2, Z + 3.0, 7.5); }
    // Lo que espera su turno: tablas apiladas y dos carretes.
    for (let i = 0; i < 9; i++) m.bloque(2.3, 0.12, 0.3, MD[i % 4], { x: 6.7 + ((i * 7) % 3) * 0.06, y: c.y(6.7, -0.9) + 0.1 + floor(i / 3) * 0.14, z: -1.2 + (i % 3) * 0.33, ry: 0.06 * ((i % 3) - 1), r: 0.03 }); carreteDeLuz(m, v, -6.5, c.y(-6.5, -0.6), -0.6, 1.25); carreteDeLuz(m, v, -5.5, c.y(-5.5, -1.7), -1.7, 0.9);
  },
};
