// (686) Las cosas de los tres hermanos en el mundo remendado, donde todo es de tela: la boca del bolsillo de arriba, sus dos solapas y los bolsillos por donde salen. Lo demás es de ../tres-cosas.js.
import * as T from 'three';
import { RUIDO } from './materiales.js';
import { ARCO, HUECO, radioDelRellano } from '../tres-cosas.js';

export * from '../tres-cosas.js';

const { PI, abs, cos, sin } = Math;
export const TELA = ['#c4423a', '#a93229', '#d9574c'], HEBRA = '#f7e8c2', LATON = '#e9b95a';
/** (862) La tela de su casa: sarga en diagonal, gastada donde roza. */
export const PANO = {
  cabeza: RUIDO,
  color: `{ vec3 P = vMundo; vec2 w = abs(nm.y) > .7 ? P.xz : vec2(dot(P.xz, normalize(vec2(-nm.z, nm.x) + 1e-4)), P.y); float cer = smoothstep(48., 14., distance(cameraPosition, P)), s = fract((w.x*.8 + w.y)*9.5), h = ruido(w*vec2(41., 9.))*.5 + ruido(w*vec2(9., 41.))*.5, g = fbm(w*1.15 + P.z*.3);
    diffuseColor.rgb *= (.80 + .34*g)*(1. + cer*(.30*smoothstep(.0, .35, s)*smoothstep(1., .65, s) - .17 + (h - .5)*.34)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.35 + .025, smoothstep(.56, .70, g)*.45); }`,
};
/** Una puntada, a lo largo de `x`: una caja sin redondear, que de tan delgada no se le nota y pesa mucho menos. */
const puntada = (m, o, l = 0.3) => m.caja(l, 0.07, 0.09, HEBRA, o);
/** Una fila de puntadas de `a` a `b`, [x, y, z]; `rz`, `ry`: cómo va cada una. */
const hilera = (m, a, b, n, o) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; puntada(m, { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, ...o }); } };
/** Un botón de cuatro ojos, de cara a `z`. */
export const boton = (m, r, o) => m.en(o, () => { m.torno([[0, 0], [r, 0], [r * 1.02, r * 0.16], [r * 0.9, r * 0.3], [r * 0.72, r * 0.2], [0, r * 0.2]], LATON, { rx: PI / 2, n: 20 }); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.cil(r * 0.12, r * 0.12, 0.03, '#7a4a1c', { x: x * r * 0.24, y: y * r * 0.24, z: r * 0.21, rx: PI / 2, n: 8 }); });

/** La boca del bolsillo de arriba, cosida en la hombrera: un ribete gordo alrededor de lo oscuro. */
export function boca(m, r = HUECO) {
  const W = r + 0.24;
  m.bloque(r * 2, 0.03, r * 2, '#1a1020', { y: 0.05, r: 0.01 });
  for (const l of [-1, 1]) m.bloque(0.5, 0.32, W * 2 + 0.5, TELA[1], { x: l * W, y: 0.1, r: 0.14 }).bloque(W * 2, 0.3, 0.5, TELA[1], { y: 0.1, z: l * W, r: 0.14 });
  for (const l of [-1, 1]) { hilera(m, [-W, 0.27, l * W], [W, 0.27, l * W], 8, {}); hilera(m, [l * W, 0.28, -W], [l * W, 0.28, W], 8, { ry: PI / 2 }); }
}
/** Una de sus dos solapas (`l`: -1 o 1), contada desde donde dobla: acolchada, con su pespunte y su botón. */
export function hoja(m, l, r = HUECO) {
  m.bloque(r - 0.04, 0.17, r * 2 - 0.06, TELA[0], { x: -l * r * 0.5, r: 0.08 });
  for (const z of [-1, 1]) hilera(m, [-l * 0.16, 0.085, z * (r - 0.2)], [-l * (r - 0.18), 0.085, z * (r - 0.2)], 4, {});
  hilera(m, [-l * (r - 0.2), 0.085, -r + 0.2], [-l * (r - 0.2), 0.085, r - 0.2], 8, { ry: PI / 2 });
  boton(m, 0.27, { x: -l * (r - 0.62), y: 0.08, rx: -PI / 2 });
}
/**
 * Un bolsillo de parche, parado en la ladera: por aquí salen, ya de la talla de los vecinos. Lleva su dobladillo con pespunte, una solapa con botón encima de la entrada y, a un lado, un farolito (`luz`, su vidrio). Sus dos
 * cortinas van aparte (`porton`). `solo`: el de la playa, que no tiene ladera detrás.
 */
export function bolsillo(m, luz, solo = false) {
  const { w: W, h: H } = ARCO, A = 2.78, ALTO = 5.05, sil = (k, y0, y1) => { const s = new T.Shape(); s.moveTo(-(A - 0.75) * k, y0); s.lineTo((A - 0.75) * k, y0); s.quadraticCurveTo((A - 0.1) * k, y0 + 0.2, (A - 0.05) * k, y0 + 1.1); s.lineTo(A * k, y1 - 0.25); s.quadraticCurveTo(A * k, y1, (A - 0.25) * k, y1); s.lineTo(-(A - 0.25) * k, y1); s.quadraticCurveTo(-A * k, y1, -A * k, y1 - 0.25); s.lineTo(-(A - 0.05) * k, y0 + 1.1); s.quadraticCurveTo(-(A - 0.1) * k, y0 + 0.2, -(A - 0.75) * k, y0); return s; };
  // El frente, con la entrada recortada; y el relleno de atrás, más bajo cuanto más se mete en la ladera.
  const cara = sil(1, -0.9, ALTO), hueco = new T.Path();
  hueco.moveTo(-W, -0.6); hueco.lineTo(-W, H - W); hueco.absarc(0, H - W, W, PI, 0, true); hueco.lineTo(W, -0.6); hueco.closePath();
  cara.holes.push(hueco);
  m.pon(new T.ExtrudeGeometry(cara, { depth: 0.62, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 10 }), TELA[0], { z: -0.42 });
  for (const [k, y, z, d] of solo ? [[0.97, ALTO - 0.2, -1.6, 1.3], [0.86, ALTO - 0.75, -2.7, 1.2], [0.62, ALTO - 1.7, -3.5, 1]] : [[0.97, ALTO - 0.2, -1.6, 1.3], [0.88, ALTO - 0.6, -2.5, 1.1]]) m.pon(new T.ExtrudeGeometry(sil(k, -0.9, y), { depth: d, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.2, bevelSegments: 2, curveSegments: 5 }), TELA[1], { z });
  if (!solo) { // (864) Por detrás también es un bolsillo: su costura al medio, el pespunte de la orilla, un parche con su botón y la presilla de la que cuelga.
    const Z = -2.74, w = (A - 0.42) * 0.88, h = ALTO - 1.05;
    m.pegado(() => {
      for (const l of [-1, 1]) { hilera(m, [l * w, 0.5, Z], [l * w, h, Z], 8, { rz: PI / 2 }); hilera(m, [l * 0.12, 0.1, Z], [l * 0.12, h - 0.1, Z], 8, { rz: PI / 2 }); hilera(m, [l * (A * 0.97 + 0.14), 0.6, -1], [l * (A * 0.97 + 0.14), ALTO - 0.7, -1], 8, { rz: PI / 2 }); }
      hilera(m, [-w + 0.1, h, Z], [w - 0.1, h, Z], 10, {});
    });
    m.bloque(0.1, h + 0.5, 0.06, TELA[2], { y: h / 2, z: Z + 0.03, r: 0.02 });
    m.en({ x: -1.2, y: 1.75, z: Z - 0.02, rz: 0.14, ry: PI }, () => { m.bloque(1.5, 1.6, 0.12, '#4d6896', { r: 0.05 }); m.pegado(() => { for (const l of [-1, 1]) { hilera(m, [-0.62, l * 0.66, 0.07], [0.62, l * 0.66, 0.07], 4, {}); hilera(m, [l * 0.62, -0.6, 0.07], [l * 0.62, 0.6, 0.07], 4, { rz: PI / 2 }); } }); boton(m, 0.26, { z: 0.08 }); });
    m.tubo([[0.75, ALTO - 0.7, Z + 0.1], [0.75, ALTO - 0.1, Z - 0.35], [1.35, ALTO - 0.1, Z - 0.35], [1.35, ALTO - 0.7, Z + 0.1]], 0.09, LATON, { n: 7, tramos: 14 });
  }
  // Lo oscuro de adentro, y el piso de la entrada: un retazo.
  const fondo = new T.Shape(); fondo.moveTo(-W - 0.1, -0.4); fondo.lineTo(W + 0.1, -0.4); fondo.lineTo(W + 0.1, H - W); fondo.absarc(0, H - W, W + 0.1, 0, PI, false);
  m.pon(new T.ShapeGeometry(fondo, 12), '#1a1020', { z: -0.62 });
  // Dos gradas enteras, más anchas que la puerta: se ve por dónde se pisa.
  if (solo) m.bloque(W * 2 + 0.1, 0.9, 2.1, '#e9d3a0', { y: -0.34, z: 0.32, r: 0.08 });
  else m.bloque(W * 2 + 0.3, 0.9, 1.9, '#e9d3a0', { y: -0.34, z: 0.22, r: 0.07 }).bloque(W * 2 + 0.5, 0.8, 2.4, '#d9bd84', { x: 0.1, y: -0.48, z: 0.47, r: 0.07 });
  // El dobladillo de arriba, la solapa y su botón.
  m.bloque(A * 2 + 0.34, 0.62, 1, TELA[2], { y: ALTO - 0.22, z: -0.06, r: 0.16 });
  const sol = new T.Shape(); sol.moveTo(-1.5, 0); sol.lineTo(1.5, 0); sol.lineTo(1.42, -0.5); sol.lineTo(0, -1.12); sol.lineTo(-1.42, -0.5); sol.closePath();
  m.pon(new T.ExtrudeGeometry(sol, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 2 }), TELA[2], { y: ALTO - 0.28, z: 0.42, rx: -0.12 });
  boton(m, 0.34, { y: ALTO - 0.78, z: 0.66, rx: -0.12 });
  // El pespunte: por el dobladillo y por los dos lados.
  hilera(m, [-A + 0.1, ALTO - 0.06, 0.46], [A - 0.1, ALTO - 0.06, 0.46], 12, { rx: PI / 2 });
  for (const l of [-1, 1]) { hilera(m, [l * (A - 0.3), 0.2, 0.33], [l * (A - 0.3), ALTO - 0.7, 0.33], 9, { rz: PI / 2 }); hilera(m, [l * (A - 0.52), 0.2, 0.33], [l * (A - 0.52), ALTO - 0.7, 0.33], 9, { rz: PI / 2 }); }
  m.tubo([[A - 0.16, 3.7, 0.36], [A + 0.12, 3.86, 0.62], [A + 0.12, 3.56, 0.78]], 0.045, '#22323f', { n: 6 }).cil(0.18, 0.24, 0.1, '#22323f', { x: A + 0.12, y: 3.5, z: 0.78, n: 8 });
  luz.cil(0.16, 0.14, 0.34, '#ffe3a0', { x: A + 0.12, y: 3.28, z: 0.78, n: 8 });
}

/** La hombrera del rey: un cojín bordado con su cordón y sus flecos de oro, sobre el hombro de la capa. Da para los tres de pie. `A`, `F`: medio ancho y medio fondo. */
export function hombrera(m, [A, F]) {
  const N = 44, V = ['#2f8f66', '#1f7350', '#175a3f'];
  const borde = (i, k, y) => {
    const a = (i / N) * 2 * PI, c = cos(a), s = sin(a);
    const e = radioDelRellano(c, s, 2.6, y) * k;
    // El hilo de arriba y la cubierta se apoyan en el mismo plano que la manta.
    return [c * e * A, y + (y >= -0.08 ? 0.12 : 0), s * e * F];
  };
  const anillos = [[0.001, 0], [0.5, 0], [0.94, -0.005], [0.98, -0.08], [1.01, -0.34], [0.985, -0.66], [0.94, -1.7], [0.86, -3.4], [0.74, -5.6]], P = [], C = [], I = [], col = anillos.map((_, j) => new T.Color(V[j < 5 ? 0 : j < 7 ? 1 : 2]));
  anillos.forEach(([k, y], j) => { for (let i = 0; i < N; i++) { P.push(...borde(i, j > 5 ? k + 0.02 * sin(i * 1.7) : k, y)); C.push(col[j]); } if (j) for (let i = 0; i < N; i++) { const p = (j - 1) * N + i, q = (j - 1) * N + ((i + 1) % N); I.push(p, q, p + N, q, q + N, p + N); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => C[i]);
  const aro = (k, y, n = N) => Array.from({ length: n + 1 }, (_, i) => borde((i * N) / n, k, y));
  // El cordón, los flecos y un pespunte por encima.
  m.tubo(aro(1.015, -0.32), 0.17, ['#e9b95a', '#c8923a'], { n: 6, tramos: 88 });
  for (let i = 0; i < 88; i++) { const t = i / 2, [x, , z] = borde(t, 1.03, 0); if (z < -F * 0.62) continue; const l = 0.95 + 0.12 * sin(i * 2.4); m.cil(0.075, 0.12, l, i % 3 ? '#e9b95a' : '#f3d58a', { x, y: -0.42 - l / 2, z, n: 5 }); }
  for (let i = 0; i < 40; i++) { const [x, y, z] = borde((i + 0.5) * (N / 40), 0.9, 0), [u, , w] = borde((i + 0.6) * (N / 40), 0.9, 0); puntada(m, { x, y: y + 0.012, z, ry: -Math.atan2(w - z, u - x) }, 0.36); }
}
/** La escalera de cobijas: por cada grada, una pila de cobijas dobladas que baja hasta la tela; las de abajo, del verde de la capa. `e`: ../tres-cosas.js, `escalera`; `abajo(x, z)`: hasta dónde baja. */
export function cobijas(m, e, abajo) {
  const { c, L, piso, plano, huella, n } = e, C = ['#d9574c', '#f0a23a', '#f3dcb4', '#7a55b0', '#e9b95a', '#c4423a', '#86b9d0'], V = ['#2a8a60', '#1f7350', '#37a374'];
  for (let i = 0; i < n; i++) {
    const a = plano[0] + i * huella + huella * 0.86, d = Math.min(a + huella / 2 - 0.12, L), p = c.getPointAt(d / L), t = c.getTangentAt(d / L), y = piso(Math.min(L, a + 0.05)), ry = Math.atan2(t.x, t.z), hondo = Math.min(9, Math.max(1, Math.ceil((y - abajo(p.x, p.z) + 0.3) / 0.36)));
    for (let k = 0; k < hondo; k++) { const w = 2.72 + 0.12 * sin(i * 2.1 + k * 1.7), z = huella + 0.62 + 0.06 * sin(i + k * 2.3); if (k < 2) m.bloque(w, 0.35, z, k ? '#f7e8c2' : C[i % 7], { x: p.x, y: y - 0.18 - k * 0.36, z: p.z, ry, r: 0.16 }); else m.caja(w - 0.06, 0.34, z - 0.06, V[(i + k) % 3], { x: p.x, y: y - 0.18 - k * 0.36, z: p.z, ry }); }
  }
}
