// «El último regalo». Cada plano: { de, a, cine(t, u) → cámara, actua(t, u) }. Los tiempos van en compases de 2.5 s.
(() => {
const { T, animal, EN_MANO, chisporroteo, mesa, V, LAMPARAS, U, ARBOL, regalo, oso, cohetes, PISO, altura, enLargo, largos, rellanos, mezcla, Modelo, paso, semilla, tope, v, e, r, cam, osos, al } = K;
const { sin, cos, PI, max, min, floor, atan2, hypot, abs } = Math, C = 2.5, L = largos.at(-1);
const suave = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
const mix3 = (a, b, k) => a.map((n, i) => mezcla(n, b[i], k));
/** Pasa por varios puntos sin quiebres. */
const ruta = (pts) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = c.getLength(); return { n, en: (d) => { const u = tope(d / n), p = c.getPointAt(u), q = c.getTangentAt(u); return [p.x, p.z, atan2(q.x, q.z)]; } }; };

// ── El reparto ──
const gente = new Map(), usados = new Set();
const PRENDAS = { osezno: [['gorro'], ['bufanda', '#d9382f', '#fff1dc']], abuela: [['bufanda', '#2f8f5b', '#fff1dc']], panadera: [['bufanda', '#d9382f', '#fff1dc']], cartero: [['bufanda', '#2f8f5b', '#fff1dc']], maestra: [['bufanda', '#d9382f', '#fff1dc']], globero: [['bufanda', '#3f7fd0', '#fff1dc']], pescador: [['bufanda', '#3f7fd0', '#fff1dc']], musico: [['bufanda', '#ffc53a', '#d9382f']], osezna: [['bufanda', '#2f8f5b', '#fff1dc']], guia: [['bufanda', '#c93635', '#fff1dc']], camisita: [], chiquitin: [['bufanda', '#c93635', '#fff1dc']] };
const FASE = { osezno: 1.1, abuela: 2.3, panadera: 0.4, cartero: 3.6, maestra: 5.1, globero: 1.9, pescador: 4.4, musico: 2.9, osezna: 0.8, guia: 0.2, camisita: 2.6, chiquitin: 4.9 };
const quien = (q) => {
  if (!gente.has(q)) { const o = oso(q, { alto: 3, fase: FASE[q] }); for (const p of PRENDAS[q] ?? []) o.viste(...p); if (!['musico', 'maestra'].includes(q)) o.guarda(true); o.manos = new Map(); e.add(o.obj); gente.set(q, o); }
  return gente.get(q);
};
/** Pone a un oso: `p` = [x, y | null, z], y su postura. */
function pon(q, p, ry, alto, t, pose = {}) {
  const o = quien(q);
  usados.add(o.obj);
  o.obj.position.set(p[0], p[1] ?? altura(p[0], p[2]), p[2]);
  o.obj.rotation.set(0, ry, 0);
  o.obj.scale.setScalar(alto / 100);
  for (const g of o.manos.values()) g.visible = false;
  o.anima(t, pose);
  return o;
}
/** Le deja algo en una mano mientras dura el plano. */
function lleva(o, k, lado, hace, toma) { if (!o.manos.has(k)) o.manos.set(k, o.da(lado, hace(lado ? 1 : -1), toma)); const g = o.manos.get(k); g.visible = true; return g; }
const BRINDA = { en: [47, 63, 27], dedos: [-0.3, 0.15, 0.95], palma: [-0.95, 0, -0.25], polo: [48, 38, 0] };
const copa = (o) => lleva(o, 'copa', 1, () => { const g = EN_MANO.copa(); g.scale.setScalar(1.45); g.position.set(-2.5, 3.5, 3); return g; }, V.vaso);
const ancla = (o) => lleva(o, 'ancla', 1, () => new T.Object3D(), V.caja);
const perros = { sentado: animal('perro', { alto: 1.9, fase: 1.3 }), anda: animal('perroAnda', { alto: 1.9, fase: 1.3 }) };
for (const p of Object.values(perros)) e.add(p.obj);
function perro(p, ry, alto, t, { anda = 0, zanco = 0, sienta = 0 } = {}) {
  const a = sienta >= 1 ? perros.sentado : perros.anda;
  usados.add(a.obj);
  a.obj.position.set(p[0], p[1] ?? altura(p[0], p[2]), p[2]);
  a.obj.rotation.y = ry;
  a.obj.scale.setScalar(alto / 100);
  a.anima(t, { anda, zanco, sienta });
}

// ── El regalo: la caja hueca, su tapa con lazo y la luz de dentro ──
const mate = (() => { let m; perros.sentado.obj.traverse(() => 0); return (g) => { m ??= EN_MANO.caja('#fff', '#fff').children[0].material; const h = new T.Mesh(g, m); h.castShadow = h.receiveShadow = true; h.layers.set(1); return h; }; })();
const REG = new T.Group(), tapa = new T.Group();
{
  const m = new Modelo(), c = '#d93a32', o = '#ffc94d', X = -10.7, w = 21, d = 17, h = 14;
  for (const s of [-1, 1]) {
    m.bloque(1.2, h, d, c, { x: X + s * (w / 2 - 0.6), y: h / 2 - 9, r: 0.3 }).bloque(w, h, 1.2, c, { x: X, y: h / 2 - 9, z: s * (d / 2 - 0.6), r: 0.3 });
    m.caja(w * 0.17, h, 0.5, o, { x: X, y: h / 2 - 9, z: s * (d / 2 + 0.05) }).caja(0.5, h, d * 0.17, o, { x: X + s * (w / 2 + 0.05), y: h / 2 - 9 });
  }
  m.caja(w - 1, 0.6, d - 1, '#ffe39a', { x: X, y: -8.6 });
  REG.add(mate(m.geometria()));
  const q = new Modelo();
  regalo(q, 0, 0, 0, w + 1.6, 4, d + 1.6, c, o, 0);
  tapa.add(mate(q.geometria()));
  tapa.position.set(X, 4.4, 0);
  REG.add(tapa);
  e.add(REG);
}
const BOCA = new T.Vector3(-10.7, 3, 0), M1 = new T.Matrix4(), P1 = new T.Vector3(), P2 = new T.Vector3(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), S1 = new T.Vector3(), S2 = new T.Vector3();
/** La caja en unas manos, en otras, o a medio camino. */
function enManos(a, b, k = 0) {
  usados.add(REG);
  a.updateWorldMatrix(true, false);
  a.matrixWorld.decompose(P1, Q1, S1);
  if (b) { b.updateWorldMatrix(true, false); b.matrixWorld.decompose(P2, Q2, S2); P1.lerp(P2, k); P1.y += sin(PI * k) * 0.12; Q1.slerp(Q2, k); S1.lerp(S2, k); }
  REG.position.copy(P1); REG.quaternion.copy(Q1); REG.scale.copy(S1);
  abreTapa(0);
}
function enSuelo([x, y, z], ry, s, abierta = 0) {
  usados.add(REG);
  REG.scale.setScalar(s);
  REG.rotation.set(0, ry, 0);
  REG.position.set(x, y + 9 * s, z).add(new T.Vector3(10.7 * s, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), ry));
  abreTapa(abierta);
}
/** La tapa salta, gira y se posa detrás. */
function abreTapa(k) {
  const u = tope(k), y = 4.4 + 34 * u * (1 - u) * 1.9 - 12.6 * u * u;
  tapa.position.set(-10.7 - 25 * u, k ? y : 4.4, -5 * u);
  tapa.rotation.set(0.35 * sin(PI * u), 0.5 * u, 0.9 * sin(PI * u) + 0.12 * u);
}
const nuevaLuz = (vs, fs, uni) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: uni, vertexShader: vs, fragmentShader: fs });
const uL = { f: { value: 0 }, t: { value: 0 }, alto: { value: al }, edad: { value: 0 }, de: { value: new T.Vector3() }, k: { value: 1 }, col: { value: 0 } };
// El resplandor, siempre de cara a la cámara.
const halo = new T.Mesh(new T.PlaneGeometry(1, 1), nuevaLuz('uniform vec3 de; uniform float k; varying vec2 q; void main(){ q = position.xy*2.; vec4 p = viewMatrix*vec4(de, 1.); p.xy += position.xy*k*9.; p.z += .6*k; gl_Position = projectionMatrix*p; }',
  'varying vec2 q; uniform float f; void main(){ float d = max(1. - length(q), 0.); gl_FragColor = vec4((vec3(1.,.66,.26)*pow(d, 2.6)*.5 + vec3(1.,.9,.62)*pow(d, 9.)*.6)*f, 1.); }', uL));
// El haz que sale de la caja hacia arriba.
const haz = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 24).translate(0, 0.5, 0), nuevaLuz(`uniform vec3 de; uniform float k, col; varying vec2 q; void main(){ q = vec2(position.x*2., position.y); vec4 p = viewMatrix*vec4(de + vec3(0., position.y*mix(7., 60., col)*k, 0.), 1.); p.x += position.x*k*mix(1.5, 1.5 + 5.5*position.y, 1. - col*.6); gl_Position = projectionMatrix*p; }`,
  'varying vec2 q; uniform float f, t, col; void main(){ float x = abs(q.x), a = pow(max(1. - x, 0.), 1.6)*pow(1. - q.y, 1.7)*(.85 + .15*sin(q.x*9. + t*1.3)); gl_FragColor = vec4(vec3(1.,.78,.4)*a*f*mix(.26, .6, col), 1.); }', uL));
// Las motas: suben en espiral, cada una a su paso.
const N = 900, kk = new Float32Array(N * 4), az = semilla(2412);
for (let i = 0; i < N * 4; i++) kk[i] = az();
const gm = new T.BufferGeometry();
gm.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
gm.setAttribute('w', new T.BufferAttribute(kk, 4));
const motas = new T.Points(gm, nuevaLuz(`attribute vec4 w; uniform vec3 de; uniform float edad, k, alto, t, col; varying float a; varying vec3 c; void main(){
  float s = edad - w.x*w.x*6.5, vive = 3.6 + w.y*3.4, u = clamp(s/vive, 0., 1.), g = w.z*6.2832 + u*(3. + 3.*w.w), R = (.12 + (1.1 + 3.4*w.y)*pow(u, .62))*mix(1., 1.5, col);
  vec3 p = de + k*vec3(cos(g)*R, u*mix(5. + 5.*w.w, 34. + 20.*w.w, col) + .1, sin(g)*R*.8);
  a = step(0., s)*smoothstep(0., .06, u)*(1. - smoothstep(.6, 1., u))*(.6 + .4*sin(t*(3. + 5.*w.w) + w.z*40.)); c = mix(vec3(1.,.62,.2), vec3(1.,.93,.7), w.w);
  vec4 q = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(alto*projectionMatrix[1][1]*k*(.05 + .13*w.y*w.y)*mix(1., 2.6, col)/-q.z, 1.6, 60.); }`,
  'varying float a; varying vec3 c; uniform float f; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4((c*pow(max(1. - r, 0.), 1.6)*1.6 + vec3(1.)*smoothstep(.35, 0., r)*.7)*a*f, 1.); }', uL));
for (const o of [halo, haz, motas]) { o.frustumCulled = false; o.renderOrder = 30; o.layers.set(1); e.add(o); }
/** Enciende la luz en `de`: `f` cuánto, `k` a qué tamaño, `edad` desde cuándo salen motas; `col`: 1, la columna que se ve de lejos. */
function luzRegalo(de, f, k, edad, t, col = 0) { for (const o of [halo, haz, motas]) usados.add(o); uL.de.value.copy(de); uL.f.value = f; uL.k.value = k; uL.edad.value = edad; uL.t.value = t; uL.col.value = col; }

const chis = chisporroteo(4), MESA = mesa();
chis.userData.alto.value = al;
e.add(chis, MESA);
MESA.position.set(-34.6, PISO, 104.4);
const propios = [REG, halo, haz, motas, chis, MESA, ...Object.values(perros).map((p) => p.obj)];
const LUZ16 = new T.Vector4(0, -99, 0, 1), LUZ14 = new T.Vector4(0, -99, 0, 1);
// Justo antes de pintar: los del valle no salen (aquí actúan los nuestros) y las lámparas son las del plano.
let TT = 40;
// Los animales del valle tampoco: todo lo que tiene esqueleto y no es de nuestro reparto.
const nuestros = (o) => { for (let p = o; p; p = p.parent) if (propios.includes(p) || [...gente.values()].some((g) => g.obj === p) || p === osos.grupo) return true; return false; };
let animales = null;
const deLaPlaza = () => animales ??= (() => { const l = []; e.traverse((o) => { if (o.isSkinnedMesh && !nuestros(o)) l.push(o); }); return l; })();
e.onBeforeRender = () => {
  for (const s of osos.todos) s.obj.visible = false;
  for (const c of osos.grupo.children) if (!osos.todos.some((s) => s.obj === c)) c.visible = false;
  for (const o of deLaPlaza()) o.visible = false;
  LAMPARAS[16].copy(LUZ16);
  LAMPARAS[14].copy(LUZ14);
};
let dicho = '';
const dia = (d) => { const c = JSON.stringify(d); if (c !== dicho) { dicho = c; v.ponDia({ navidad: true, ...d }); } };

// ── Los planos ──
const O = rellanos.osos, yO = O.y, ALTA = K.an < K.al, forma = (h, a) => (ALTA ? a : h);
const chispa = (o, q) => { const g = lleva(o, 'chispa', 1, EN_MANO.chispa, V.chispa); q.push(g.children[0].userData.punta); };
const PASO = 1.53; // metros por vuelta de patas, para un oso de 2.65
const mano = (i, d) => [i, d], par = (a, b, k) => [[a, b, k], [a, b, k]];
const planos = [];
const plano = (nombre, compases, f) => { const de = planos.length ? planos.at(-1).a : 0; planos.push({ nombre, de, a: de + compases * C, f }); };
const APAGADO = 0.012;

// 1. Anochece y el valle se enciende; el camino, todavía no.
plano('valle', 2, (t, u) => {
  const k = suave(-0.15, 1.1, u);
  return { ...forma({ p: mix3([-32, 25, 150], [-22, 11, 126], k), o: mix3([-7, 25, 60], [-11, 14, 80], k), fov: mezcla(41, 37, k) }, { p: mix3([-20, 24, 152], [-17, 11, 128], k), o: mix3([-4, 25, 60], [-8, 16.5, 80], k), fov: mezcla(60, 55, k) }), horas: ['tarde', 'noche', suave(0, 0.7, u)], altitud: APAGADO };
});
// 2. Junto al kiosco, la abuela le da la caja.
plano('encargo', 2, (t, u) => {
  const da = suave(1.5, 2.6, t), k = suave(-0.1, 1.1, u), deja = suave(2.6, 3.4, t);
  const a = pon('abuela', [-41.9, PISO, 103.0], 1.0, 3.2, t, { manos: par(V.caja, V.junta, deja), baja: 0.4, gira: 0.28, mece: 0.25 * sin(t * 2.5) });
  const h = pon('osezno', [-39.72, PISO, 103.45], -1.05, 2.65, t, { manos: par(V.junta, V.caja, suave(0.7, 1.5, t)), gira: -0.3, cielo: 0.7 - 0.6 * suave(2.0, 2.7, t) + 0.6 * suave(3.2, 3.8, t), brinca: t > 3.1 && t < 3.7 ? (t - 3.1) / 0.6 : 0, propio: true });
  enManos(ancla(a), ancla(h), da);
  perro([-37.1, PISO, 102.6], -1.2, 1.75, t, { sienta: 1 });
  LUZ16.set(-40.2, 3.6, 107.4, 9);
  return { ...forma({ p: mix3([-37.4, 2.6, 111.6], [-38.8, 2.5, 110.4], k), o: mix3([-40.7, 2.5, 102], [-40.8, 2.35, 102.4], k), fov: 36 }, { p: mix3([-39.2, 3.0, 112.6], [-39.7, 2.8, 111.6], k), o: mix3([-40.8, 3.3, 102], [-40.8, 3.0, 102.6], k), fov: 52 }), altitud: APAGADO };
});
// 3. Pasa junto a la mesa; todos levantan la copa.
const R3 = ruta([[-43.6, 106.8], [-39, 106.7], [-32, 106.6], [-26, 106.2], [-22.6, 105.2]]);
plano('mesa', 2, (t, u) => {
  usados.add(MESA);
  const d = 3.2 + t * 1.72, [x, z, ry] = R3.en(d), k = u;
  const h = pon('osezno', [x, PISO, z], ry, 2.65, t, { anda: 1, zanco: d / PASO, manos: mano(V.caja, V.caja), gira: 0.35 * suave(0.3, 1, t) * (1 - suave(2.6, 3.6, t)) });
  enManos(ancla(h));
  const [x2, z2, r2] = R3.en(max(0, d - 2.7));
  perro([x2, PISO, z2 + 0.3], r2, 1.75, t, { anda: 1, zanco: d / 1.3 });
  const brinda = (q, X, Z, ry0, a) => { const w = suave(a, a + 0.6, t), b = w > 0.6 ? 0.04 * sin(t * 9) : 0; copa(pon(q, [X, PISO, Z], ry0 + (atan2(x - X, z - Z) - ry0) * 0.45, 3.5, t, { manos: mano(null, [V.vaso, BRINDA, w * (1 + b)]), mece: 0.5 * sin(t * 2.51 + a) })); };
  brinda('panadera', -37.5, 102.7, 0.1, 0.5); brinda('cartero', -34.9, 102.5, 0.05, 1.0); brinda('maestra', -32.2, 102.6, -0.05, 1.6); brinda('globero', -29.2, 104.0, -0.5, 2.3);
  pon('musico', [-40.7, PISO, 103.2], 0.6, 3.5, t, { toca: 1, mece: sin(t * 2.51) });
  LUZ16.set(-34.6, 4.2, 106.2, 12);
  return { ...forma({ p: [mezcla(-37.6, -31.6, k), 4.0, 113.4], o: [mezcla(-36.9, -32.0, k), 2.6, 103], fov: 44 }, { p: [mezcla(-39.4, -32.6, k), 4.4, 114.6], o: [mezcla(-39.1, -32.9, k), 3.2, 103], fov: 53 }), altitud: APAGADO };
});
// 4. El árbol, y el camino que empieza, a oscuras.
plano('camino', 2, (t, u) => {
  const s = 5.5 + t * 1.85, q = enLargo(s).p, q2 = enLargo(s + 0.6).p, ry = atan2(q2.x - q.x, q2.z - q.z), k = suave(-0.1, 1.1, u);
  const h = pon('osezno', [q.x, q.y, q.z], ry, 2.65, t, { anda: 1, zanco: s / PASO, manos: mano(V.caja, V.caja), cielo: 0.9 * suave(1.0, 2.2, t), gira: -0.25 });
  enManos(ancla(h));
  const z = enLargo(s - 2.6).p, z2 = enLargo(s - 2.1).p;
  perro([z.x, z.y, z.z], atan2(z2.x - z.x, z2.z - z.z), 1.75, t, { anda: 1, zanco: s / 1.3 });
  LUZ16.set(q.x + 1.5, 3.4, q.z + 2.6, 8);
  return { ...forma({ p: mix3([0.5, 2.3, 102.5], [1.5, 2.6, 98.5], k), o: mix3([-11.5, 3.6, 95.5], [-7.5, 3.3, 92.5], k), fov: 38 }, { p: mix3([-1.5, 2.6, 103.5], [0.5, 2.8, 100], k), o: mix3([-14, 5.0, 95], [-10.6, 4.4, 92], k), fov: 57 }), altitud: APAGADO };
});
// 5. Sube, y el camino se va encendiendo a su paso.
plano('subida', 2, (t, u) => {
  const s = mezcla(88, 98.5, u), q = enLargo(s).p, q2 = enLargo(s + 0.9).p, ry = atan2(q2.x - q.x, q2.z - q.z), alto = 4.2;
  const h = pon('osezno', [q.x, q.y, q.z], ry, alto, t, { anda: 1, zanco: s / 2.42, manos: mano(V.caja, V.caja), cielo: 0.3 });
  enManos(ancla(h));
  const z = enLargo(s - 3.4).p, z2 = enLargo(s - 2.7).p;
  perro([z.x, z.y, z.z], atan2(z2.x - z.x, z2.z - z.z), 2.8, t, { anda: 1, zanco: s / 2.08 });
  LUZ16.set(q.x + 0.6, q.y + 4, q.z + 3.4, 9);
  const k = suave(-0.1, 1.1, u);
  return { ...forma({ p: mix3([-6, 17, 84], [2, 23, 80], k), o: mix3([4.5, 14.6, 50], [7.5, 18.4, 46], k), fov: mezcla(31, 28, k) }, { p: mix3([-4, 17, 84], [3, 23, 82], k), o: mix3([6, 16.5, 50], [7, 21, 46], k), fov: mezcla(44, 41, k) }), porS: s + 1.5 };
});
// 6. Arriba lo esperan tres.
const TRES = [['guia', 23.34, 9.93, -0.06, 6.7], ['camisita', 20.1, 11.5, 0.12, 5.4], ['chiquitin', 26.14, 11.68, -0.2, 4.5]], CAJA = [22.6, yO, 14.6], HA = 4.7, HX = 16.3, HZ = 13.3;
const R6 = ruta([[12.6, 11.6], [14.4, 12.6], [HX, HZ]]), suelo6 = (x, z) => max(yO, altura(x, z));
plano('cumbre', 3, (t, u) => {
  const d = min(R6.n, t * 1.9), [x, z, ry0] = R6.en(d), llega = R6.n / 1.9, para = suave(llega - 0.15, llega + 0.5, t), k = suave(-0.05, 1, u);
  for (const [q, X, Z, r0, a] of TRES) pon(q, [X, yO, Z], r0, a, t, { gira: mezcla(0, q === 'chiquitin' ? -0.6 : -0.5, suave(0.5, 1.3, t)), saluda: q === 'chiquitin' ? suave(1.3, 1.8, t) * (1 - suave(4.4, 5, t)) : 0, brazo: 1, ladea: q === 'camisita' ? 0.12 * suave(3.4, 4.2, t) : 0, propio: true });
  const h = pon('osezno', [x, suelo6(x, z), z], mezcla(ry0, 0.75, para), HA, t, { anda: 1 - para, zanco: d / 2.7, manos: mano(V.caja, V.caja), cielo: 0.35 * para, gira: 0.55 * para, propio: true });
  enManos(ancla(h));
  LUZ16.set(20, yO + 5, 18, 13);
  return { ...forma({ p: mix3([21.4, yO + 6.2, 38], [21.4, yO + 4.6, 32.5], k), o: mix3([20.6, yO + 4.6, 11], [21.0, yO + 3.5, 11.5], k), fov: 33 }, { p: mix3([21.0, yO + 6.4, 43], [21.1, yO + 5.2, 39], k), o: mix3([20.8, yO + 6.6, 11], [21.0, yO + 5.6, 11.5], k), fov: 49 }), altitud: 0.97 };
});
// 7. Se abre: adentro solo había luz.
const boca = new T.Vector3(CAJA[0], yO + 0.85, CAJA[2]);
plano('luz', 4, (t, u) => {
  const abre = 0.95, f = suave(abre, abre + 1.0, t), k = suave(0, 1, u), sube = suave(4.2, 9.4, t), mira = suave(3.4, 5.2, t), ah = suave(abre + 0.2, abre + 0.9, t), T0 = t + 7.5;
  for (const [q, X, Z, r0, a] of TRES) { const hacia = tope(atan2(CAJA[0] - X, CAJA[2] - Z) - r0, -0.6, 0.6); pon(q, [X, yO, Z], r0, a, T0, { gira: hacia * 0.75 * (1 - mira), baja: 0.62 * (1 - ah * 0.35) * (1 - mira), cielo: mira, saluda: q === 'chiquitin' ? suave(4.2, 5, t) : q === 'camisita' ? suave(4.9, 5.7, t) : 0, brazo: 0, propio: true }); }
  pon('osezno', [HX, suelo6(HX, HZ), HZ], 0.75, HA, T0, { manos: mano(V.junta, V.junta), baja: 0.5 * (1 - mira), cielo: mira, gira: 0.55 * (1 - mira * 0.5), brinca: t > 5.6 && t < 8.1 && ((t - 5.6) % 1.25) < 0.62 ? ((t - 5.6) % 1.25) / 0.62 : 0, propio: true });
  enSuelo(CAJA, 0.12, 0.062, suave(abre, abre + 0.9, t));
  luzRegalo(boca, f * (0.93 + 0.07 * sin(t * 7)), 1.3, max(0, t - abre - 0.1), t);
  LUZ16.set(CAJA[0], yO + 2.4, CAJA[2] + 1.4, mezcla(7, 13, f));
  LUZ14.set(CAJA[0], yO + 9 + 5 * sube, CAJA[2] + 1, max(0.01, 9 * f));
  return { ...forma({ p: [mezcla(22.4, 21.6, k), yO + mezcla(5.4, 3.4, k), mezcla(28.6, 32.5, sube)], o: [mezcla(21.7, 21.4, k), yO + mezcla(2.6, 3.1, k) + sube * 4.2, 12], fov: mezcla(34, 38, sube) }, { p: [mezcla(21.6, 21.2, k), yO + mezcla(6.4, 4.4, k), mezcla(36.4, 38.5, sube)], o: [mezcla(21.2, 21.0, k), yO + mezcla(4.2, 5.0, k) + sube * 4.4, 12], fov: mezcla(50, 52, sube) }), altitud: 1 };
});
// Más cohetes, cerca y a los dos lados de la montaña.
const FC = { value: 0 }, CIELOS = [[-95, 95, 1.15, 34, 10], [95, -95, 1.0, 62, -4]].map(([a, b, s, z, y], i) => { const o = cohetes(FC, { value: new T.Vector2(a, b) }, 9); o.scale.set(i ? -s : s, s, s); o.position.set(i ? 6 : -2, y + (ALTA ? 20 : 0), z); o.userData.alto.value = al * 1.15; o.visible = false; e.add(o); return o; });
propios.push(...CIELOS);
// La tarima de la foto (solo en vertical): dos escalones de tabla con su faldón rojo, para que cada fila asome sobre la de delante.
const ESCALON = [0.95, 2.05], TARIMA = (() => {
  const m = new Modelo(), M = '#a5683a', H = '#8a5230', R = '#c8322b', O = '#ffc94d';
  for (const [z, d, h, w] of [[-3.55, 3.1, ESCALON[0], 13.2], [-6.65, 3.1, ESCALON[1], 10.4]]) {
    m.bloque(w, h + 1.2, d - 0.1, R, { y: (h - 1.2) / 2 - 0.12, z, r: 0.08 });
    for (let i = 0; i < 5; i++) m.bloque(w + 0.24, 0.2, d / 5 - 0.03, i % 2 ? M : H, { y: h - 0.1, z: z - d / 2 + (i + 0.5) * (d / 5), r: 0.05 });
    m.bloque(w + 0.04, 0.1, 0.05, O, { y: h - 0.42, z: z + d / 2 - 0.03, r: 0.02 });
  }
  const g = new T.Group(); g.add(mate(m.geometria())); e.add(g); return g;
})();
propios.push(TARIMA);
const fiesta = (f) => { dia({ cohetes: 1.6 }); FC.value = 1.7 * f; for (const o of CIELOS) usados.add(o); };
// 8. La luz sube y el cielo estalla. Son las doce.
plano('doce', 2, (t, u) => {
  const k = 1 - (1 - u) ** 2;
  fiesta(suave(0, 0.5, t));
  luzRegalo(new T.Vector3(CAJA[0], yO + 1, CAJA[2]), 1 - suave(2.2, 4.6, t), 2.2, t + 2.4, t, 1);
  LUZ16.set(CAJA[0], yO + 5, CAJA[2] + 2, 20);
  return { ...forma({ p: mix3([-12, 13, 140], [-16, 15, 152], k), o: mix3([-1, 36, 40], [-1, 37, 40], k), fov: 47 }, { p: mix3([-6, 13, 140], [-9, 15, 152], k), o: mix3([3, 38, 40], [2, 39, 40], k), fov: 62 }), altitud: 1 };
});
// 9. El pueblo entero, de espaldas, mirando al cielo.
plano('pueblo', 2, (t, u) => {
  fiesta(1);
  const q = [], k = suave(-0.1, 1.1, u), A = PI - 0.06, w = (f) => ((t * 1.45 + f) % 1), y = null, X = -8.4, Z = 106, g = forma(1, 0.8), P = { propio: true, cielo: 1 };
  pon('abuela', [X - 0.95 * g, y, Z], A - 0.14, 3.2, t, { ...P, manos: mano(V.reposa, V.rodea), ladea: -0.14 });
  pon('osezna', [X + 0.95 * g, y, Z + 0.1], A + 0.16, 2.55, t, { ...P, manos: mano(V.rodea, V.reposa), ladea: 0.14 });
  pon('panadera', [X - 4.3 * g, y, Z - 1.1], A - 0.05, 3.5, t, { ...P, saluda: suave(0.2, 0.8, t), brazo: 0, mece: 0.6 * sin(t * 2.5) });
  pon('cartero', [X + 4.3 * g, y, Z - 1.1], A + 0.05, 3.5, t, { ...P, saluda: suave(0.5, 1.1, t), brazo: 0, brinca: t > 1.2 ? w(0.2) : 0 });
  pon('osezno', [X - 2.75 * g, y, Z + 1.3], A - 0.05, 2.65, t, { ...P, saluda: 1, brazo: 0, brinca: w(0.55) });
  pon('camisita', [X + 2.8 * g, y, Z + 1.2], A + 0.05, 2.75, t, { ...P, saluda: 1, brazo: 0 });
  if (!ALTA) { pon('globero', [X - 7.4, y, Z - 0.3], A - 0.2, 3.5, t, { ...P, mece: 0.6 * sin(t * 2.5), saluda: suave(0.8, 1.4, t), brazo: -1 }); chispa(pon('pescador', [X + 7.4, y, Z - 0.3], A + 0.2, 3.5, t, { ...P, manos: mano(null, V.chispa) }), q); pon('maestra', [X - 10.3, y, Z + 0.4], A - 0.25, 3.4, t, { ...P, mece: 0.6 * sin(t * 2.5) }); pon('musico', [X + 10.4, y, Z + 0.4], A + 0.25, 3.5, t, { toca: 1, mece: sin(t * 2.5), cielo: 0.8 }); }
  perro([X + 0.2, y, Z + 2.6], A, 1.75, t, { sienta: 1 });
  if (q.length) usados.add(chis);
  LUZ16.set(X, 5, Z + 6, 15);
  return { ...forma({ p: mix3([X - 1, 2.6, 121], [X - 0.6, 3.5, 123.5], k), o: mix3([X + 6, 14, 80], [X + 6, 16.5, 80], k), fov: 47 }, { p: mix3([X + 0.2, 2.8, 123], [X + 0.2, 3.6, 125.5], k), o: mix3([X + 1.4, 17, 80], [X + 1.4, 19, 80], k), fov: 62 }), altitud: 1, brasas: q };
});
// 10. Todos juntos, con el regalo abierto delante.
plano('todos', 3, (t, u) => {
  fiesta(1);
  const k = 1 - (1 - tope(t / 5)) ** 3, hola = (a) => suave(a, a + 0.5, t), y = null, X = -7.6, Z = 105, P = { propio: true }, m = (x, j = 0.5) => ({ mece: j * sin(t * 2.51 + x) });
  const F = forma({
    abuela: [-11.3, -2.0, 3.2], pescador: [-8.8, -4.2, 3.5], maestra: [-5.25, -4.1, 3.4], panadera: [-1.5, -4.2, 3.5], cartero: [1.65, -4.2, 3.5], globero: [4.8, -4.1, 3.5], musico: [8.7, -4.0, 3.5],
    camisita: [-6.2, -0.1, 2.75], osezno: [-3.05, 0.4, 2.65], guia: [0.1, 0, 3.3], chiquitin: [3.25, 0.2, 2.35], osezna: [6.2, 0, 2.55], perro: [9.2, -0.2],
  }, {
    panadera: [-3.35, -6.5, 3.5, 2], cartero: [0, -6.6, 3.5, 2], musico: [3.45, -6.5, 3.5, 2], globero: [-4.85, -3.5, 3.5, 1], maestra: [-1.65, -3.6, 3.4, 1], abuela: [1.65, -3.6, 3.2, 1], pescador: [4.85, -3.5, 3.5, 1],
    osezno: [-4.6, 0.3, 2.65], camisita: [-2.45, 0.2, 2.75], guia: [0, -0.2, 3.3], chiquitin: [2.4, 0.2, 2.35], osezna: [4.4, 0.3, 2.55], perro: [3.4, 2.9],
  });
  const SUELO = altura(X, Z - 2);
  if (ALTA) { usados.add(TARIMA); TARIMA.position.set(X, SUELO, Z); }
  const de = (q, pose) => { const [x, z, a, esc] = F[q]; pon(q, [X + x, esc ? SUELO + ESCALON[esc - 1] : y, Z + z], -x * 0.03, a, t, { ...P, ...pose }); };
  de('pescador', { saluda: hola(0.3), brazo: -1, ...m(1) }); de('maestra', { saluda: hola(0.9), brazo: -1, ...m(2) }); de('panadera', { saluda: hola(0.5), brazo: -1, ...m(3) });
  de('cartero', { saluda: hola(0.7), brazo: 1, ...m(4) }); de('globero', { saluda: hola(0.2), brazo: 1, ...m(5) }); de('musico', { toca: 1, propio: false, mece: sin(t * 2.51) });
  de('abuela', { saluda: hola(0.8), brazo: forma(-1, 1), ...m(0, 0.4) }); de('guia', { saluda: hola(0.4), brazo: 0 }); de('camisita', { saluda: hola(0.6), brazo: -1 }); de('chiquitin', { saluda: hola(0.75), brazo: 1 });
  de('osezno', { saluda: hola(0.3), brazo: 0, brinca: t > 0.8 && t < 6 && t % 2.5 < 0.62 ? (t % 2.5) / 0.62 : 0 }); de('osezna', { saluda: hola(0.5), brazo: 1, brinca: t > 1.2 && t < 6 && (t + 1.25) % 2.5 < 0.62 ? ((t + 1.25) % 2.5) / 0.62 : 0 });
  perro([X + F.perro[0], y, Z + F.perro[1]], -0.35, 1.8, t, { sienta: 1 });
  const bx = X + forma(-1.4, 0), bz = Z + forma(3.4, 3.0), by = altura(bx, bz);
  enSuelo([bx, by, bz], 0.1, 0.034, 1);
  luzRegalo(new T.Vector3(bx, by + 0.5, bz), 0.62, 0.62, t + 6, t);
  LUZ16.set(X, 4.2, Z + 5.5, 14);
  return { ...forma({ p: [X - 0.4, mezcla(5.4, 6.4, k), mezcla(118.2, 123.8, k)], o: [X - 0.4, mezcla(2.6, 5.6, k), 98], fov: 42 }, { p: [X, mezcla(8.0, 9.4, k), mezcla(122, 128, k)], o: [X, mezcla(3.4, 7.0, k), 98], fov: 52 }), altitud: 1 };
});
window.sombrero = (q, prendas, n) => {
  const o = quien(q), X = -7.6, Z = 108, ry = [0, 0.8, 1.57, 2.6, PI, -0.8][n];
  for (const g of [...gente.values()]) g.obj.visible = false;
  for (const g of propios) g.visible = false;
  o.suyas ??= new Map();
  for (const g of o.suyas.values()) g.visible = false;
  if (!o.suyas.size) for (const h of o.obj.children) if (h.isGroup) h.visible = false;
  for (const p of prendas) { const k = p.join(); if (!o.suyas.has(k)) o.suyas.set(k, o.viste(...p)); o.suyas.get(k).visible = true; }
  pon(q, [X, null, Z], ry, 3.2, 1.2, { propio: true });
  o.obj.visible = true;
  const y = altura(X, Z);
  v.cuadro({ t: 41, p: [X, y + 3.4, Z + 6.2], o: [X, y + 2.45, Z], fov: 30, horas: ['dia'], altitud: 1 });
  return K.lienzo.toDataURL('image/jpeg', 0.95);
};
window.PLANOS = planos.map(({ nombre, de, a }) => ({ nombre, de, a }));
window.cuadro = (t, tipo = 'image/jpeg') => {
  const n = planos.findIndex((p) => t < p.a), P = planos[n < 0 ? planos.length - 1 : n], w = t - P.de;
  usados.clear();
  LUZ16.set(0, -99, 0, 1); LUZ14.set(0, -99, 0, 1);
  if (!['doce', 'pueblo', 'todos'].includes(P.nombre)) dia({ cohetes: 0 });
  FC.value = 0;
  const c = P.f(w, w / (P.a - P.de));
  for (const o of [...gente.values()].map((g) => g.obj).concat(propios)) o.visible = usados.has(o);
  let alt = c.altitud ?? 1;
  if (c.porS !== undefined) { const A = K.PARADAS, i = A.findIndex((x, j) => c.porS < (A[j + 1] ?? 1e9)); alt = (i + (c.porS - A[i]) / (A[i + 1] - A[i])) / 3; }
  TT = 40 + t;
  v.cuadro({ t: TT, p: c.p, o: c.o, fov: c.fov, horas: c.horas ?? ['noche'], altitud: tope(alt) });
  if (c.brasas) { chis.userData.sigue(c.brasas); }
  return K.lienzo.toDataURL(tipo, 0.96);
};
})();
