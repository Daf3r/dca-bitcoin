import * as T from 'three';
import { banderines, EN_MANO_ANO, hilo } from './enseres-ano.js';
import { mate, U as UR } from './materiales.js';
import { Modelo } from './util.js';

let MATE;
const malla = (m) => { const h = new T.Mesh(m.geometria(), (MATE ??= mate())); h.castShadow = h.receiveShadow = true; return h; };
// ── Las cosas de la gente del mundo remendado. Este texto entra en utileria.js: todo en medidas de oso (100 = su altura). ──
const MADR = '#9a6234', MADO = '#6f4322', PIEDRA_R = '#6d7480', PIEDRA_RO = '#4f5661';
/** Los retazos con los que está cosido este mundo: salen en los cojines y en las colchas. */
const RETAZOS = ['#2f7a48', '#c9862c', '#8c3b3b', '#3a6c96', '#7a5aa0', '#d8c79a', '#4d8f86'];
const LUCES = (c, o, blending = T.AdditiveBlending) => new T.MeshBasicMaterial({ color: c, opacity: Math.min(1, o), transparent: true, blending, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide });
/** Todas las luces de una cosa, en una sola pieza: se suman, así que da igual el orden, y cada punto lleva su color y su fuerza. Se ve lo mismo y es un dibujo en vez de treinta y seis. Lo que no es luz se queda como está. */
const unaLuz = (g) => {
  const l = g.children.filter((m) => m.isMesh && m.material.blending === T.AdditiveBlending), P = [], C = [], I = [], v = new T.Vector3();
  if (l.length < 2) return g;
  for (const m of l) {
    m.updateMatrix();
    const { position: p } = m.geometry.attributes, x = m.geometry.index, n = P.length / 3, { color: c, opacity: o } = m.material;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b, o); }
    for (let i = 0; i < (x?.count ?? p.count); i++) I.push(n + (x ? x.getX(i) : i));
    m.removeFromParent(); m.geometry.dispose();
  }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('color', new T.Float32BufferAttribute(C, 4)); q.setIndex(I);
  const m = new T.Mesh(q, LUCES('#ffffff', 1)); m.material.vertexColors = m.material.forceSinglePass = true; m.renderOrder = l[0].renderOrder; g.add(m);
  return g;
};
const DEL_REMENDADO = {
  /** El estante de la panadería: seis tablas, más alto que nadie. `falta`: el frasco que ya no está. */
  estanteR(falta = -1) {
    const m = new Modelo(), W = 74, H = 214, F = 24, C = ['#e2a23a', '#c4522f', '#7fae5a', '#8a5fb0', '#e58aa0', '#4f9ab8'];
    for (const l of [-1, 1]) for (const z of [-1, 1]) m.bloque(5, H, 5, MADO, { x: l * (W / 2 - 1), y: H / 2, z: z * (F / 2 - 1), r: 1.2 });
    for (let k = 0; k < 6; k++) m.bloque(W + 4, 3.4, F + 3, MADR, { y: 6 + k * 40, r: 1 });
    m.bloque(W - 2, H - 4, 1.6, '#7f4f2a', { y: H / 2, z: -F / 2 + 1, r: 0.4 });
    m.tubo([[-W / 2 - 3, H, 2], [-W / 4, H + 7, 2], [0, H + 10, 2], [W / 4, H + 7, 2], [W / 2 + 3, H, 2]], 2.4, MADO, { n: 8, tramos: 20 });
    let n = 0;
    for (let k = 0; k < 5; k++) for (const x of k === 1 ? [-22, 20] : [-24, -8, 8, 24]) {
      const y = 7.8 + k * 40, c = C[(k * 2 + n) % 6]; n++;
      if (k === 4 && x === 8 && falta >= 0) continue;
      if (k === 1) { for (const [q, w] of [[-6, 5], [0, 5.6], [6, 5]]) m.bloque(w, 24, 17, C[(n + q + 6) % 6], { x: x + q, y: y + 12, z: 0, r: 0.8, rz: q ? 0 : 0.03 }); continue; }
      if (k === 2 && x > 0) { m.pon(new T.SphereGeometry(1, 16, 10), ['#b8702f', '#eab062'], { x: x === 8 ? 10 : 25, y: y + 6, sx: 6.6, sy: 6, sz: 10 }); continue; }
      m.en({ x, y }, () => frascoR(m, c));
    }
    return malla(m);
  },
  /** Un pedazo de suelo redondo, para que en el estudio nadie flote. */
  peanaR(r = 74, c = '#a9c78a', borde = '#7f9c66') { const m = new Modelo(); m.torno([[0, 0], [r - 2, 0], [r, -1.4], [r - 1, -7], [0, -7]].reverse(), (_x, y) => (y > -1 ? c : borde), { n: 72 }); return malla(m); },
  frascoR(c = '#e2a23a') { const m = new Modelo(); m.en({ y: -11 }, () => frascoR(m, c)); return malla(m); },
  /** El trono del rey: hierro oscuro y piedra, agujas detrás y luz verde en las ranuras. Y un cojín de retazos, que alguien le cosió. Quien se sienta apoya las botas en y = -18; el piso queda en y = -25. */
  tronoR() {
    const m = new Modelo(), { metal } = Modelo, FE = metal('#1d2227', '#343b42', '#4d5660', '#8b97a1'), FO = metal('#14181c', '#262c32', '#3a424a', '#6b7680'), P = ['#2f353c', '#4a525b'], luces = [], LU = (g, d) => luces.push([g, d]), ranura = (w, h) => { const f = new T.Shape(); f.moveTo(0, -h / 2); f.lineTo(w / 2, -h / 2 + w); f.lineTo(w / 2, h / 2 - w); f.lineTo(0, h / 2); f.lineTo(-w / 2, h / 2 - w); f.lineTo(-w / 2, -h / 2 + w); f.closePath(); return new T.ShapeGeometry(f); };
    // Dos gradas de piedra y el asiento, de hierro.
    m.bloque(132, 4.4, 104, P, { y: -22.8, z: 0, r: 1.2 }).bloque(118, 4, 90, ['#3a4149', '#59626c'], { y: -19.4, z: -1, r: 1.2 }).bloque(78, 17, 46, FO, { y: -9.4, z: -4, r: 1.6 }).bloque(82, 3, 50, FE, { y: -1.6, z: -4, r: 0.8 });
    for (const x of [-24, 24]) m.torno([[0, 1.2], [2.2, 0.8], [2.6, 0]].reverse(), FE, { x, y: -9, z: 19.2, rx: Math.PI / 2, n: 8 });
    LU(ranura(2.6, 34), { y: -9, z: 19.4, rz: Math.PI / 2 });
    // El cojín: gordo, de retazos, con sus puntadas y una borla en cada esquina. Asoma por los dos lados.
    const TELAS = ['#c94f4f', '#e2b04a', '#4f8fc0', '#8d6bb8', '#e6d8b0', '#5aa79a', '#d9824a'], nx = 5, nz = 3, an = 15.6, bulto = (x, z) => (1 - (Math.abs(x) / 42) ** 3) * (1 - (Math.abs(z) / 27) ** 3);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = (i - 2) * an, z = -1 + (k - 1) * 16.4; m.bloque(an + 0.7, 9.6, 17.2, TELAS[(i * 3 + k * 2) % 7], { x, y: 2.2 + 2.4 * bulto(x, z + 1), z, rz: -x * 0.005, rx: (k - 1) * 0.1, r: 3.4 }); }
    for (const x of [-1.5, -0.5, 0.5, 1.5]) m.tubo([[x * an, 0.6, 25.6], [x * an, 6, 24], [x * an, 8, 15]], 0.62, '#fff3d6', { n: 4, tramos: 7 });
    for (const l of [-1, 1]) for (const z of [24, -26]) m.en({ x: 38.4 * l, y: 1.4, z, rz: -0.4 * l, rx: z > 0 ? 0.6 : -0.6 }, () => m.esfera(2.4, '#a8353a', { n: 8 }).torno([[0, -8.6], [2.9, -8.2], [1.6, -2], [0, -1.4]].reverse(), '#a8353a', { n: 8 }));
    // El respaldo: una losa que sube en punta, con el marco de hierro y las ranuras encendidas a los lados de la cabeza.
    m.en({ y: -18, z: -27, rx: -0.13 }, () => {
      const losa = (w, y1, y2, c = 0) => { const f = new T.Shape(); f.moveTo(-w + c, 0); f.lineTo(w - c, 0); f.lineTo(w, y1 * 0.42); f.lineTo(w * 0.86, y1); f.lineTo(0, y2); f.lineTo(-w * 0.86, y1); f.lineTo(-w, y1 * 0.42); f.closePath(); return f; };
      m.placa(losa(54, 112, 150, 6), 8, FO, { bisel: 1.6, z: -9 }).placa(losa(45, 106, 138, 4), 3, ['#5b6570', '#7f8a95'], { bisel: 1, z: 0.4 });
      const l = [[-46, 1], [-49, 46], [-42.6, 108], [0, 143], [42.6, 108], [49, 46], [46, 1]]; for (let i = 0; i < 6; i++) m.tubo([[...l[i], 2.6], [...l[i + 1], 2.6]], 2.3, FE, { n: 5, tramos: 2 }); for (const [x, y] of l.slice(1, 6)) m.esfera(3.5, FE, { x, y, z: 2.8, n: 6, m: 4 });
      for (const q of [-1, 1]) for (const [x, y, h, a] of [[42.6, 47, 24, -0.06], [40.6, 78, 30, 0.1], [15.6, 119, 22, 0.86]]) { LU(ranura(3.8, h), { x: q * x, y, z: 5.7, rz: q * a }); m.en({ x: q * x, y, z: 4.9, rz: q * a }, () => m.bloque(6, h + 3, 1, FO, { r: 0.4 })); }
      LU(ranura(4.6, 27), { x: 0, y: 121, z: 5.7 }); m.bloque(7, 30, 1, FO, { y: 121, z: 4.9, r: 0.4 });
      // Las agujas, altas y afiladas, en abanico detrás.
      for (const [x, h, a, k] of [[0, 216, 0, 1.2], [-19, 194, 0.05, 1], [19, 194, -0.05, 1], [-37, 168, 0.1, 0.9], [37, 168, -0.1, 0.9], [-53, 136, 0.15, 0.8], [53, 136, -0.15, 0.8]]) m.en({ x: x * 0.93, y: -4, z: -13 - Math.abs(x) * 0.05, rz: a * 0.9 }, () => { m.torno([[0, 0], [5.4, 0], [5, h * 0.52], [3.5, h * 0.56], [5.6, h * 0.58], [4.4, h * 0.62], [0, h]].map(([r, y]) => [r * k, y]), FE, { n: 4, ry: Math.PI / 4 }); });
    });
    // Los brazos: bloques de hierro, con su losa y un filo al frente donde descansan los guanteletes.
    for (const l of [-1, 1]) {
      m.bloque(11, 34, 42, FO, { x: 45 * l, y: 0, z: -6, r: 1.4 }).bloque(13.6, 4.4, 47, FE, { x: 44.4 * l, y: 19, z: -4.4, r: 1 });
      m.en({ x: 45 * l, y: 8, z: 16.4 }, () => m.torno([[0, -22], [5.6, -20], [7.6, 6], [5.4, 9.4], [0, 9.6]], FE, { n: 4, ry: Math.PI / 4 }));
      LU(ranura(3, 17), { x: 45 * l, y: 2, z: 22.6 });
      m.torno([[0, 15], [2.6, 3], [3.4, 0], [0, -0.6]].reverse(), FE, { x: 45 * l, y: 20, z: -24, n: 4, ry: Math.PI / 4 });
    }
    // Las ranuras, en una sola pieza: de día, brasa apagada; el verde lleno, solo de noche, igual que los ojos.
    const g = new T.Group(), v = new Modelo(), c = Math.cos(0.13), s = Math.sin(0.13);
    for (const [q, { x = 0, y = 0, z = 0, rz = 0 }] of luces) v.pon(q, '#fff', y > 24 ? { x, y: -18 + y * c + z * s, z: -27 - y * s + z * c, rx: -0.13, rz } : { x, y, z, rz });
    const h = new T.Mesh(v.geometria(), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uNoche: UR.uNoche }, vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uNoche; void main(){ gl_FragColor = vec4(mix(vec3(.07,.27,.18), vec3(.24,.93,.52), uNoche), 1.); }' }));
    g.add(malla(m), h);
    return g;
  },
  /** El martillo: cabeza cuadrada de cantos matados y mango corto de cuero. Se agarra por el mango (el origen) y la cabeza queda arriba. */
  martilloR() {
    const m = new Modelo(), { metal } = Modelo, H = metal('#4f5861', '#828c96', '#b3bcc4', '#f4f7f9'), HO = metal('#3d454d', '#69727b', '#939da6', '#dfe5e9');
    m.en({ y: 19.6 }, () => {
      const f = new T.Shape(), a = 8.2, c = 3; // el canto matado, como un ocho lados
      for (const [k, [x, y]] of [[-a + c, -a], [a - c, -a], [a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c]].entries()) f[k ? 'lineTo' : 'moveTo'](x, y);
      f.closePath();
      m.placa(f, 22, H, { bisel: 1.3, x: -11, ry: Math.PI / 2 });
      for (const l of [-1, 1]) m.bloque(1.6, 11.4, 11.4, HO, { x: 12.6 * l, r: 0.8 }).torno([[8.4, -0.9], [9.8, -0.5], [9.8, 0.5], [8.4, 0.9]], HO, { x: 7.6 * l, rz: Math.PI / 2, n: 8, ry: 0 });
    });
    m.cil(3.1, 3.1, 3, HO, { y: 10, n: 14 }).cil(2.5, 2.6, 22, '#5a3820', { y: 0, n: 14 });
    for (let i = 0; i < 9; i++) m.torno([[2.3, -0.9], [3.15, -0.5], [3.15, 0.5], [2.3, 0.9]], i % 2 ? '#7a5230' : '#6a4526', { y: 7.6 - i * 2.2, rz: 0.12, n: 12 });
    m.torno([[0, -2.4], [2.6, -2], [3.6, 0], [2.8, 1.6], [0, 1.8]], HO, { y: -12, n: 14 });
    m.tubo([[0, -14, 0], [3.6, -17.4, 0.6], [2.6, -23, 1], [-2.6, -23, 1], [-3.6, -17.4, 0.6], [0, -14, 0]], 0.62, '#5a3820', { n: 6, tramos: 22 });
    return malla(m);
  },
  /** La mirada del visor: va por +z, del visor a lo que alumbra. `w`, lo ancho de la franja; `k`, cuánta fuerza. */
  rayoR(largo = 100, w = 30, k = 1) {
    const g = new T.Group(), capa = (a, b, c, o) => { const q = new T.CylinderGeometry(b, a, largo, 20, 1, true); q.rotateX(Math.PI / 2); q.translate(0, 0, largo / 2); const m = new T.Mesh(q, LUCES(c, o * k, T.NormalBlending)); m.scale.set(1, 0.24, 1); m.renderOrder = 22; g.add(m); };
    capa(w * 0.66, w * 0.4, '#ff1a10', 0.3); capa(w * 0.52, w * 0.26, '#ff1408', 0.85); capa(w * 0.24, w * 0.1, '#ffd9cc', 0.9);
    return g;
  },
  /** Un resplandor redondo que mira a la cámara. */
  destelloR(r = 40, c = '#ff5a2c', k = 1) {
    const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = l.height = 128;
    const d = x.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.18, 'rgba(255,255,255,.62)'); d.addColorStop(0.5, 'rgba(255,255,255,.16)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = d; x.fillRect(0, 0, 128, 128);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(l), color: c, opacity: k, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    s.scale.setScalar(2 * r); s.renderOrder = 23;
    return s;
  },
  /** Una chispa de la llave: una estrella que también se ve de día. */
  chispaR(r = 10, c = '#ff9a1f', k = 1) {
    const l = document.createElement('canvas'), x = l.getContext('2d'), pinta = (R, color, q) => { x.fillStyle = color; x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, w = i % 2 ? R * q : i % 4 ? R * 0.5 : R; x[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * w, 64 + Math.sin(a) * w); } x.closePath(); x.fill(); };
    l.width = l.height = 128; pinta(62, c, 0.24); pinta(44, '#ffe27a', 0.26); pinta(26, '#ffffff', 0.34);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(l), opacity: k, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.material.map.colorSpace = T.SRGBColorSpace;
    s.scale.setScalar(2 * r); s.renderOrder = 24;
    return s;
  },
  /** El relámpago: baja quebrado hasta el origen, desde `alto`, con dos ramas. `n`, cuál de sus formas. */
  relampagoR(alto = 700, n = 0, k = 1) {
    const g = new T.Group(), z = (i) => Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453 % 1, quiebra = (a, b, q, e) => Array.from({ length: q + 1 }, (_, i) => { const u = i / q, f = i && i < q ? e : 0; return new T.Vector3(a[0] + (b[0] - a[0]) * u + z(i * 3 + q) * f, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + z(i * 5 + q) * f * 0.4); });
    const tira = (l, r, c, o) => l.slice(1).forEach((b, i) => { const a = l[i], q = new T.CylinderGeometry(r * (1 - (0.6 * i) / l.length), r * (1 - (0.6 * (i + 1)) / l.length), a.distanceTo(b) + r * 0.6, 10, 1, true), m = new T.Mesh(q, LUCES(c, o * k)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(b).normalize()); m.renderOrder = 22; g.add(m); });
    const T0 = quiebra([alto * 0.16, alto, -alto * 0.1], [0, 0, 0], 17, alto * 0.04), R1 = quiebra(T0[4].toArray(), [T0[4].x - alto * 0.2, T0[4].y - alto * 0.24, T0[4].z], 5, alto * 0.03), R2 = quiebra(T0[7].toArray(), [T0[7].x + alto * 0.13, T0[7].y - alto * 0.15, T0[7].z], 4, alto * 0.02);
    for (const [l, r] of [[T0, 3], [R1, 1.7], [R2, 1.4]]) { tira(l, r * 2.6, '#3f7dff', 0.22); tira(l, r * 1.5, '#7fb8ff', 0.5); tira(l, r * 0.8, '#ffffff', 1); }
    return unaLuz(g);
  },
  /** El fuego de las botas y de las palmas: baja desde el origen. */
  llamaR(largo = 26, r = 5, k = 1) {
    const g = new T.Group(), capa = (a, h, c, o) => { const q = new T.LatheGeometry([[0.01, -h], [a * 0.3, -h * 0.72], [a * 0.75, -h * 0.34], [a, -h * 0.1], [a * 0.86, 0]].map(([x, y]) => new T.Vector2(x, y)), 18), m = new T.Mesh(q, LUCES(c, o * k)); m.renderOrder = 22; g.add(m); };
    capa(r, largo, '#3aa0ff', 0.45); capa(r * 0.72, largo * 0.72, '#8fdcff', 0.6); capa(r * 0.45, largo * 0.45, '#ffffff', 0.9);
    return unaLuz(g);
  },
  /** El escudo: vueltas de rojo y blanco, el centro azul y la montañita. Mira a +z; se lleva con las correas de atrás. */
  escudoR(r = 27) {
    const m = new Modelo(), { metal } = Modelo, C = [metal('#6f1218', '#a81d27', '#cf2f38', '#ff9a8f'), metal('#8f979f', '#d3d8dc', '#f3f5f6', '#ffffff'), metal('#6f1218', '#a81d27', '#cf2f38', '#ff9a8f'), metal('#101f4a', '#1f3f8c', '#3563bd', '#9cc0ff')], z = (q) => 5.4 * (1 - (q / r) ** 2);
    const A = [[1, 0.8], [0.8, 0.6], [0.6, 0.41], [0.41, 0]];
    A.forEach(([a, b], i) => m.torno(Array.from({ length: 6 }, (_, k) => { const q = r * (a + ((b - a) * k) / 5); return [q, z(q)]; }), C[i], { rx: Math.PI / 2, n: 48 }));
    m.torno([[r - 1.4, -1.6], [r + 0.9, -0.9], [r + 0.9, 0.7], [r - 1.4, 1.2]], C[0], { rx: Math.PI / 2, n: 48 }).torno([[0, -1.5], [r - 1, -1.2]], '#7b838b', { rx: Math.PI / 2, n: 40 });
    { const f = new T.Shape(), k = r / 27; f.moveTo(-8 * k, -5 * k); for (const [x, y] of [[-2.4, 5.6], [1, 0.8], [3, 3.2], [8, -5]]) f.lineTo(x * k, y * k); f.closePath(); m.placa(f, 1, '#fbf8ef', { bisel: 0.3, z: 5 }); }
    for (const y of [-7, 7]) m.tubo([[-9, y, -1.4], [-7, y, -5], [0, y, -6.6], [7, y, -5], [9, y, -1.4]], 1.3, '#6f4526', { n: 6, tramos: 14 });
    return malla(m);
  },
  /** Los círculos de luz del hechicero: dos vueltas, un cuadrado y sus marcas; miran a +z. `lejos` (menos de 1): solo el aro y un cuadrado, que con todo parece una dona. `n`, cuánto han girado; `k`, cuánta fuerza. */
  anilloR(r = 30, n = 0, k = 1, lejos = 1) {
    const g = new T.Group(), hilo = (l, w, c, o, cerrado) => { const q = new T.TubeGeometry(new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p)), cerrado, 'catmullrom', 0), l.length * 2, w, 6, cerrado), m = new T.Mesh(q, LUCES(c, o * k)); m.renderOrder = 22; g.add(m); };
    const aro = (R, w, c, o) => { const q = new T.TorusGeometry(R, w, 6, 64), m = new T.Mesh(q, LUCES(c, o * k)); m.renderOrder = 22; g.add(m); };
    for (const [R, w] of lejos < 1 ? [[r, 1]] : [[r, 0.7], [r * 0.84, 0.4], [r * 0.4, 0.5]]) { aro(R, w * 2.6, '#ff7a12', 0.35); aro(R, w, '#ffdf9a', 1); }
    for (const a0 of lejos < 1 ? [n] : [n, n + Math.PI / 4]) { const l = Array.from({ length: 5 }, (_, i) => { const a = a0 + (i * Math.PI) / 2; return [Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, 0]; }); for (let i = 0; i < 4; i++) { hilo([l[i], l[i + 1]], 0.95, '#ff7a12', 0.35); hilo([l[i], l[i + 1]], 0.36, '#ffdf9a', 1); } }
    for (let i = 0; i < (lejos < 1 ? 0 : 20); i++) { const a = -n * 1.4 + (i / 20) * 6.2832, b = i % 5 ? 0.9 : 0.86; hilo([[Math.cos(a) * r * b, Math.sin(a) * r * b, 0], [Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96, 0]], 0.42, '#ffc766', 1); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + n * 3, R = r * (1.02 + 0.2 * ((i * 0.37 + n) % 1)), s = 0.5 + 0.7 * (1 - ((i * 0.37 + n) % 1)), m = new T.Mesh(new T.SphereGeometry(s, 5, 4), LUCES('#ffb040', k)); m.position.set(Math.cos(a) * R, Math.sin(a) * R, Math.sin(i * 5) * 3); m.renderOrder = 22; g.add(m); }
    return unaLuz(g);
  },
  /** La sombra redonda de quien flota: va en el suelo, justo debajo, y es lo que cuenta que no pisa. `k`, cuánta; `tinte`, si la alumbra su propio fuego. */
  sombraR(r = 30, k = 0.5, tinte = '#1a1430') {
    const m = new T.Mesh(new T.CircleGeometry(r, 36), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { c: { value: new T.Color(tinte) }, k: { value: k } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy/%R%; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'.replace('%R%', r.toFixed(2)), fragmentShader: 'varying vec2 p; uniform vec3 c; uniform float k; void main(){ float d = 1. - smoothstep(.25, 1., length(p)); gl_FragColor = vec4(c, k*d); }' })), g = new T.Group();
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; g.add(m); return g;
  },
  /** La flor de los oseznos, de cinco pétalos. Se agarra por el tallo (el origen) y mira un poco hacia delante. */
  florR() {
    const m = new Modelo(), V = '#3f8f4a';
    m.tubo([[0, -9, 0], [0.4, 2, 0], [0, 13, 0.6], [0, 19, 1.6]], 0.85, V, { n: 7, tramos: 12 });
    for (const [l, y] of [[1, 6], [-1, 9.6]]) m.esfera(1, '#58ad5c', { x: 4.4 * l, y, z: 0.4, sx: 4.4, sy: 1, sz: 2, rz: 0.5 * l, n: 10, m: 6 });
    m.en({ y: 21, z: 2.4, rx: 0.95 }, () => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.esfera(1, ['#e2548a', '#ff9cc0'], { x: Math.cos(a) * 5.6, y: 0.9, z: Math.sin(a) * 5.6, sx: 4.9, sy: 1.5, sz: 4.4, ry: -a, rz: 0.22, n: 14, m: 8 }); } m.esfera(3, ['#d98a1c', '#ffd45e'], { y: 1.8, sy: 0.75, n: 14, m: 8 }); });
    return malla(m);
  },
  /** La hebra de luz con que se cose: va por +z, del origen a la puntada, y cuelga un poco. */
  hebraR(largo = 50, k = 1) {
    const g = new T.Group(), l = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return new T.Vector3(0, -largo * 0.07 * Math.sin(Math.PI * u), largo * u); });
    for (const [w, c, o] of [[1.6, '#ff8a1c', 0.35], [0.5, '#fff0c4', 1]]) { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l), 18, w, 6), LUCES(c, o * k)); m.renderOrder = 22; g.add(m); }
    return unaLuz(g);
  },
  /** Una rasgadura del mundo, de pie, que se cose de abajo hacia arriba: `hecho`, cuánto lleva (0 a 1). Mira a +z. `ancho`, cuánto está abierta, y `luz`, cuánto brilla: así se abre y, ya cosida, se borra. */
  costuraR(alto = 90, hecho = 0.5, ancho = 1, luz = 1) {
    const g = new T.Group(), N = 26, x0 = (y) => 5 * Math.sin(y * 0.09) + 2.4 * Math.sin(y * 0.23 + 1), abre = (u) => (u < hecho ? 0.25 : 1) * 9 * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)) * Math.min(1, Math.max(0.03, (u - hecho) * 5)) * (1 + 0.35 * Math.sin(u * 31)) * ancho, f = new T.Shape(), borde = (l) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, y = u * alto; return [x0(y) + l * abre(u), y]; }), I = borde(-1), D = borde(1);
    I.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); [...D].reverse().forEach(([x, y]) => f.lineTo(x, y)); f.closePath();
    const q = new T.Mesh(new T.ShapeGeometry(f), new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 p; float h(vec2 q){ return fract(sin(dot(q, vec2(12.9,78.2)))*43758.5); } void main(){ vec3 c = mix(vec3(.10,.03,.26), vec3(.42,.12,.62), .5+.5*sin(p.y*.11+p.x*.2)); vec2 g = floor(p*1.1); c += vec3(1.,.9,1.)*step(.965, h(g))*(1.-length(fract(p*1.1)-.5)*1.6); gl_FragColor = vec4(c,1.); }' })); if (ancho > 0.02 && hecho < 0.99) g.add(q);
    const hilo = (l, w, c, o) => { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))), l.length * 3, w, 6), LUCES(c, o * luz)); t.renderOrder = 22; g.add(t); };
    for (const l of [I, D]) { hilo(l.map(([x, y]) => [x, y, 0.4]), 1.5, '#b04cff', 0.4); hilo(l.map(([x, y]) => [x, y, 0.5]), 0.5, '#f0c8ff', 0.95); }
    for (let i = 0; i < 13; i++) { const u = (i + 0.7) / 13; if (u > hecho) break; const y = u * alto, x = x0(y), p = [[x - 5, y - 1.6, 0.8], [x, y, 2.4], [x + 5, y + 1.6, 0.8]]; hilo(p, 1.7, '#ff8a1c', 0.4); hilo(p, 0.62, '#ffe6ae', 1); }
    return unaLuz(g);
  },
  /** La aguja de tejer de la abuela, con la punta encendida. Se agarra por el origen y apunta hacia arriba. */
  agujaR() { const m = new Modelo(), { luz } = Modelo; m.cil(0.95, 0.95, 34, '#e9dcc0', { y: 8, n: 10 }).esfera(2.3, '#c9862c', { y: -10, n: 12 }).torno([[0.95, 0], [0.7, 3], [0, 6]], luz('#ffc060', 2), { y: 25, n: 10 }); return malla(m); },
  /** Un seto podado con forma de osito. `falta`: cuánto le queda sin podar (0 a 1). */
  setoR(falta = 0) {
    const m = new Modelo(), V = ['#2f6b34', '#4f9a45', '#3c8240'], mata = (x, y, z, r, k = 1) => { const n = Math.round(78 * k * (r / 20) ** 1.5) + 12; m.esfera(r * 0.95, V[0], { x, y, z, n: 14 }); for (let i = 0; i < n; i++) { const a = i * 2.39996, h = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - h * h), w = (1.5 + r * 0.12) * (1 + 0.2 * Math.sin(i * 7)); m.esfera(w, V[1 + (i % 2)], { x: x + q * Math.cos(a) * r * 0.9, y: y + h * r * 0.9, z: z + q * Math.sin(a) * r * 0.9, n: 7, m: 5 }); } };
    m.torno([[0, 0], [15, 0], [18, 3], [20, 16], [21.6, 17], [21.6, 20], [18, 20], [0, 19]], ['#a8532c', '#c96f3e'], { n: 26 }).cil(17.6, 17.6, 1.4, '#5a3a24', { y: 19.4, n: 24 }).cil(3, 3.6, 12, '#7a4f2c', { y: 25, n: 10 });
mata(0, 44, 0, 19); mata(0, 78, 0, 18.4); for (const l of [-1, 1]) { mata(14.6 * l, 93.4, 0, 6); mata(20 * l, 49, 5, 6.4); mata(9 * l, 28, 6, 7.4); } mata(0, 73, 15, 7.6); m.sin(() => { m.esfera(3, '#3a2418', { y: 76.4, z: 23, sx: 1.25, n: 12 }); for (const l of [-1, 1]) m.esfera(2.3, '#22160e', { x: 7.6 * l, y: 82.6, z: 17.4, sy: 1.3, n: 12 }); });
    if (falta > 0) for (let i = 0; i < 16 * falta; i++) { const a = i * 2.2 + 0.4, y = 40 + ((i * 17) % 58), r = 19 + 4 * Math.sin(i * 3); m.en({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, rz: -Math.cos(a) * 1.1, rx: Math.sin(a) * 1.1 }, () => { m.cil(0.5, 0.7, 13, '#6b7a35', { y: 5, n: 6 }); m.esfera(1, V[1], { y: 9, x: 2.4, sx: 3.4, sy: 2, sz: 1.2, n: 7 }).esfera(1, V[1], { y: 12.6, x: -1.6, sx: 3.2, sy: 2.2, sz: 1.2, n: 7 }); }); }
    return malla(m);
  },
  /** Hojas recién cortadas, en el aire. `n`, cuántas; `s`, en qué segundo. */
  hojasR(n = 12, s = 0, r = 34) { const m = new Modelo(), V = ['#4f9a45', '#7cb552', '#3c8240']; for (let i = 0; i < n; i++) { const a = i * 2.39 + 0.5, u = (i * 0.37 + s * 0.6) % 1, q = r * (0.35 + 0.65 * u); m.esfera(1, V[i % 3], { x: Math.cos(a) * q, y: 26 * Math.sin(Math.PI * Math.min(1, u * 1.1)) - 30 * u * u, z: Math.sin(a) * q * 0.7, sx: 3, sy: 0.6, sz: 1.8, rz: a + s * 3 + i, rx: i, n: 7, m: 5 }); } return malla(m); },
  /** La llave del de la armadura. Se agarra por el origen. */
  /** Una carta de las que van por el aire: grande y con su orilla de colores, para que se vea desde la portada. */
  sobreR() {
    const m = new Modelo(), W = 34, H = 23, C = ['#c9402c', '#2f6fb0'];
    m.bloque(W, H, 1.5, '#fffaf0', { r: 0.7 });
    m.sin(() => {
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) m.bloque(W / 8 - 0.9, 2.5, 1.9, C[i % 2], { x: (i - 3.5) * (W / 8), y: s * (H / 2 - 1.3), r: 0.3 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) m.bloque(2.5, (H - 5) / 4 - 0.9, 1.9, C[(i + (s > 0 ? 0 : 1)) % 2], { x: s * (W / 2 - 1.3), y: (i - 1.5) * ((H - 5) / 4), r: 0.3 });
      for (const s of [-1, 1]) m.tubo([[s * 13.6, 7.4, 1], [0, -1.4, 1.1]], 0.5, '#d3b98a', { n: 5, tramos: 2 });
    });
    m.cil(3.4, 3.7, 1.4, '#c9402c', { y: -1.4, z: 1.2, rx: Math.PI / 2, n: 18 });
    return malla(m);
  },
  llaveR() { const m = new Modelo(), A = Modelo.metal('#5d666f', '#9aa4ad', '#c4ccd2', '#ffffff'); m.bloque(3.4, 26, 1.8, A, { y: 4, r: 0.6 }).torno([[2.2, -1.2], [4.4, -1.2], [4.4, 1.2], [2.2, 1.2]], A, { y: -10.6, rx: Math.PI / 2, n: 18 }); for (const l of [-1, 1]) m.en({ x: 3.6 * l, y: 20.6, rz: -0.34 * l }, () => m.bloque(3, 8.4, 2, A, { r: 0.7 })); m.bloque(8, 4, 2, A, { y: 17, r: 0.8 }); return malla(m); },
  /** El hilo del que trepa: del origen hacia arriba, con sus nuditos. */
  hiloR(largo = 60) { const m = new Modelo(); m.tubo([[0, 0, 0], [0.3, largo * 0.5, 0], [0, largo, 0]], 0.62, '#fbf7ec', { n: 6, tramos: 12 }); for (let y = 7; y < largo; y += 11) m.torno([[0.5, -0.9], [1.15, 0], [0.5, 0.9]], '#e9e2cf', { y, n: 8 }); return malla(m); },
  /** El café del rey: la taza de la casa, y una pajilla que le cabe entre las barras. */
  cafeR(paja = 1) {
    const m = new Modelo();
    m.en({ y: -7 }, () => {
      m.torno([[0, 0], [5.8, 0], [6.6, 0.8], [7, 6], [7.1, 13], [6.6, 13.5], [6, 13], [5.8, 10.8], [0, 10.8]], '#fff6e6', { n: 26 }).cil(6, 6, 0.4, '#5a3019', { y: 11.3, n: 22 });
      m.torno([[6.9, 0.4], [7.05, 0.8], [7.2, 2.2], [7, 2.4]], '#24603a', { n: 26 });
      const c = [[-4, 4.6], [-1, 9.4], [0.8, 6.8], [2, 8.2], [4.2, 4.6]];
      for (let i = 0; i < 4; i++) { const [a, b] = [c[i], c[i + 1]]; m.tubo([a, b].map(([x, y]) => [Math.sin(x / 7.2) * 7.25, y, Math.cos(x / 7.2) * 7.25]), 0.62, '#e8792b', { n: 6, tramos: 4 }); }
      m.tubo([[Math.sin(-4 / 7.2) * 7.25, 4.6, Math.cos(4 / 7.2) * 7.25], [0, 4.5, 7.3], [Math.sin(4.2 / 7.2) * 7.25, 4.6, Math.cos(4.2 / 7.2) * 7.25]], 0.55, '#e8792b', { n: 6, tramos: 8 });
      if (paja) { const l = [[2.6, 1.6, 1.6], [-0.6, 13, -0.4], [-2, 19.4, -1.6], [-4.4, 21.6, -4.4], [-8.2, 22.8, -8.4]]; m.tubo(l, 1.15, (_x, _y, _z, i) => (Math.floor(i / 21) % 2 ? '#d8402f' : '#fffaf0'), { n: 6, tramos: 34 }); }
    });
    return malla(m);
  },
  // ── Lo de las fiestas: poco peso, que en Navidad el valle ya va cargado ──
  /** Las esferas que los oseznos le cuelgan a los cuernos (su molde: cuernosR). Va en las medidas de la cabeza. */
  esferasR() {
    const m = new Modelo(), C = [['#b3201c', '#f0564a'], ['#2f6fb0', '#7fb6ee'], ['#c98a1c', '#ffd868']];
    for (const l of [-1, 1]) [[22.4, 114, 25.4, 5], [27.6, 131, 15, 5.4], [26.6, 144.6, 0.4, 4.6]].forEach(([x, y, z, r], i) => {
      const X = (x + 2.6) * l, Z = z + 1.4; m.torno([[3.9, -0.6], [4.6, 0], [3.9, 0.6]], '#e9dcc0', { x: x * l, y: y - 0.4, z: Z, rx: 0.4, n: 12 }).cil(0.5, 0.5, 4, '#e9dcc0', { x: X, y: y - 5, z: Z, n: 5 }).cil(1.5, 1.8, 1.8, '#e2a93a', { x: X, y: y - 7.4, z: Z, n: 8 }).esfera(r, C[(i + (l > 0 ? 1 : 0)) % 3], { x: X, y: y - 7.8 - r, z: Z, n: 14, m: 9 });
    });
    return malla(m);
  },
  /** Una sola, en la patita: se toma por su hilo. */
  esferaR() { const m = new Modelo(); m.cil(0.4, 0.4, 6, '#e9dcc0', { y: 1, n: 5 }).cil(1.6, 1.9, 2, '#e2a93a', { y: -2.4, n: 8 }).esfera(5.6, ['#c98a1c', '#ffd868'], { y: -8.6, n: 16, m: 10 }); return malla(m); },
  /** El ribete de peluche de la capucha del rey, igual al que se pone su estatua: sigue la orilla de `capuchaR`. */
  ribeteR() {
    const m = new Modelo(), orilla = (u) => 9 + 9.5 * Math.exp(-(((u - 0.5) / 0.2) ** 2));
    const f = (u) => { const z = orilla(u) + 0.6, A = 3.17 + (2.5 - 3.17) * Math.min(1, (z + 14) / 30), a = -A + 2 * A * u, r = 1 - 0.07 * Math.min(1, z / 20), b = Math.abs(a), p = 5.4 * Math.exp(-((a / 0.27) ** 2)); return [(35.6 + 1.8 * Math.max(0, b - 1.5)) * r * Math.sin(a), 71 + (31.4 + p) * r * Math.cos(a) - 3 * Math.max(0, b - 1.5), z - 1.4]; };
    m.tubo(Array.from({ length: 41 }, (_, i) => f(i / 40)), (t) => 3.7 + 0.5 * Math.sin(t * 96), '#fffaf0', { n: 8, tramos: 90 });
    return malla(m);
  },
  /** Una tira de foquitos en su hilo: del origen hacia arriba. */
  foquitosR(largo = 62) {
    const m = new Modelo(), { luz } = Modelo, C = ['#ff5a48', '#ffc23c', '#5fd08a', '#6fb4ff'];
    m.tubo([[0, 0, 0], [0.4, largo * 0.5, 0], [0, largo, 0]], 0.7, '#2f5a40', { n: 5, tramos: 10 });
    for (let i = 0, y = 6; y < largo - 2; i++, y += 7.4) m.esfera(1, luz(C[i % 4], 1.5), { x: i % 2 ? 2 : -2, y, sx: 1.7, sy: 2.3, sz: 1.7, n: 8, m: 6 });
    return malla(m);
  },
  /** El escudo de bandeja: boca arriba, con los racimos de las doce encima. Se lleva con las dos patitas por el borde. */
  bandejaR() {
    const g = DEL_REMENDADO.escudoR(25), m = new Modelo(), V = [['#7fae3c', '#cfe884'], ['#5d2350', '#a85a86']];
    for (const [k, [x, z, n]] of [[-12, -3, 9], [1, -11, 9], [12, -1, 9], [-2, 6, 8]].entries()) for (let i = 0; i < n; i++) { const c = i / n, a = i * 2.4 + k, r = 5.4 * Math.sqrt(1 - c); m.esfera(2.35, V[k % 2], { x: x + Math.cos(a) * r, y: 6.6 + 5 * c - 0.012 * (x * x + z * z), z: z + Math.sin(a) * r, n: 8, m: 6 }); }
    g.rotation.x = -Math.PI / 2;
    const G = new T.Group(); G.add(g, malla(m)); return G;
  },
  /** Un montón de hojas secas, recién juntado. */
  montonR() {
    const m = new Modelo(), V = ['#b9762e', '#d9a441', '#8f5a2a', '#c9562c', '#7f9a45'];
    for (let i = 0; i < 64; i++) { const c = i / 64, a = i * 2.4, r = 27 * Math.sqrt(1 - c) * (0.9 + 0.2 * Math.sin(i * 7)); m.esfera(1, V[i % 5], { x: Math.cos(a) * r, y: 1.2 + 13 * c ** 1.3, z: Math.sin(a) * r * 0.8, sx: 4.4, sy: 0.7, sz: 2.8, rz: 0.5 * Math.sin(i * 3), rx: 0.4 * Math.cos(i * 5), ry: a, n: 7, m: 4 }); }
    return malla(m);
  },
  /** El trapo de limpiar, doblado en la patita. */
  trapoR(c = '#f3e2b8') { const m = new Modelo(); m.esfera(1, c, { y: 2, sx: 8.4, sy: 6.2, sz: 2.6, n: 14, m: 9 }); for (const [x, r] of [[-5, 0.4], [1, -0.2], [6, -0.6]]) m.en({ x, y: -4.4, rz: r }, () => m.bloque(4.6, 7, 1.6, c, { r: 0.7 })); m.tubo([[-7.6, 3, 1.6], [0, 5.4, 2.7], [7.6, 3, 1.6]], 0.6, '#c8453a', { n: 5, tramos: 8 }); return malla(m); },
  /** Una tira de papel picado de `a` a `b` (en metros del valle), que cuelga `cae`: la misma de los faroles en agosto (enseres-ano.js). */
  picadoR(a, b, cae = 0.5) { return banderines(['#f2712a', '#2f9c95', '#f0bd45', '#ef7fa0', '#4fae62', '#8a5fb0'], [[a, b, cae]], { picado: true }); },
  /** La banderita azul y blanca de los oseznos, para la patita de ese lado (enseres-ano.js). */
  banderitaR(lado = 1) { return EN_MANO_ANO.banderita()(lado); },
  /** El pan largo, recién salido. */
  panR() { const m = new Modelo(); m.tubo([[-19, 0, 0], [0, 1.4, 0], [19, 0, 0]], (t) => 5.4 * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.6, ['#b8702f', '#efb869'], { n: 16, tramos: 22 }); for (const x of [-10, -3.4, 3.4, 10]) m.tubo([[x - 2.4, 5.2, -2.6], [x, 6.3, 0], [x + 2.4, 5.4, 2.6]], 0.9, '#ffe2ac', { n: 6, tramos: 6 }); return malla(m); },
};
function frascoR(m, c) {
  m.torno([[0, 0], [6.4, 0], [7.2, 1.4], [7.2, 12], [5.6, 15.4], [5.4, 17], [0, 17]], (_x, y) => (y < 11.4 ? c : '#dfeef0'), { n: 22 }).torno([[0, 21], [5.4, 21], [6.6, 20.4], [6.6, 17], [0, 16.6]].reverse(), '#c98a45', { n: 22 });
  m.bloque(8.4, 6, 0.8, '#fff4de', { y: 6.6, z: 6.9, r: 0.6 });
}
export { DEL_REMENDADO as COSAS };
