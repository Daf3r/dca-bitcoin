// ── El añilar del prado (se cose en temporada.js): va en la parcela de la milpa y con sus mismas fechas. En mayo y junio, la mata tierna; en julio, en flor; de agosto a noviembre se corta y los panes azules se
// secan en su petate; en rastrojo, los manojos parados. El espantapájaros y quien trabaja la tierra son los de siempre. ──
const FOLIO = [['#3f8a7c', '#86cbb0'], ['#4a9a86', '#9ad6b8'], ['#36796e', '#74b9a0']], FLOR_A = ['#d873b4', '#f0a3cf', '#b95aa6'], AZUL_A = ['#2f55b8', '#4a78d8', '#2a4699'];
/** Una mata de añil: varas en ramillete, hojas chiquitas por pares y, en julio, espigas rosadas. */
function jiquilite(etapa) {
  const m = new Modelo(), az = semilla(83), tierna = etapa === 'siembra', V = tierna ? 5 : 9;
  // La hoja compuesta: una tira de rombos, por los dos lados.
  const g = new T.BufferGeometry(), p = [], ix = []; for (let i = 0; i < 4; i++) { const y = 0.1 + i * 0.17, w = 0.18 - i * 0.022, b = p.length / 3; for (const s of [-1, 1]) { p.push(0, y - 0.02, 0, s * w * 0.62, y + 0.16, 0.02, s * w * 1.28, y + 0.1, -0.03); const o = b + (s > 0 ? 3 : 0); ix.push(o, o + 1, o + 2); } } p.push(0, 0.72, 0, -0.07, 0.8, 0, 0.07, 0.8, 0); { const o = p.length / 3 - 3; ix.push(o, o + 2, o + 1); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  for (let v = 0; v < V; v++) {
    const a = v * 2.4, ab = v ? 0.3 + (v % 3) * 0.16 : 0.03, H = (tierna ? 0.62 : 1.5) * (1 - ab * 0.3), en = (t) => [cos_(a) * ab * t ** 1.3, H * t, sin_(a) * ab * t ** 1.3];
    m.tubo([en(0), en(0.5), en(1)], 0.026, '#7a8f52', { n: 3, tramos: 2, tapas: false });
    const N = tierna ? 4 : 7; for (let i = 0; i < N; i++) { const t = 0.24 + (0.76 * i) / (N - 1), [x, y, z] = en(t), b = a + i * 2.1; m.pon(g, FOLIO[(i + v) % 3], { x, y, z, ry: b, rx: 0.95 - t * 0.55, s: (tierna ? 0.55 : 0.86) * (1.12 - t * 0.35) }); }
    if (etapa === 'jilote' && v < 7) { const [x, y, z] = en(0.98); m.en({ x, y, z, rx: sin_(a) * 0.25, rz: -cos_(a) * 0.25 }, () => { for (let i = 0; i < 6; i++) m.pon(new T.OctahedronGeometry(0.085 - i * 0.008, 0), FLOR_A[(i + v) % 3], { x: cos_(i * 2.4) * 0.045, y: 0.06 + i * 0.085, z: sin_(i * 2.4) * 0.045, sy: 1.2 }); }); }
  }
  void az; return m.geometria();
}
const cos_ = Math.cos, sin_ = Math.sin;
/** Un manojo de lo cortado, con su amarre. */
const manojo_ = (m, o, seco = false) => m.en(o, () => { for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 0.2 + (i % 3) * 0.04; m.tubo([[cos_(a) * r * 1.5, 0, sin_(a) * r * 1.5], [cos_(a) * r * 0.55, 0.72, sin_(a) * r * 0.55], [cos_(a) * r * 1.9, 1.5 + (i % 4) * 0.07, sin_(a) * r * 1.9]], (t) => 0.035 + 0.05 * paso(0.5, 0.9, t), seco ? ['#a08a56', '#cdb67c'] : [FOLIO[i % 3][0], FOLIO[i % 3][1]], { n: 5, tramos: 6 }); } m.torno([[0.15, -0.05], [0.19, 0], [0.15, 0.05]], '#d9b26a', { y: 0.72, n: 12 }); });
/** Lo cosechado: dos manojos y el petate con los panes de añil, que se secan al sol. */
const cosechaDeAnil = () => {
  const m = new Modelo(), az = semilla(6);
  const px = 3.2; m.bloque(2.9, 0.05, 1.5, '#e6cd96', { x: px, y: 0.06, r: 0.02 }); for (let i = 0; i < 11; i++) m.caja(0.04, 0.012, 1.5, i % 3 ? '#cfae70' : '#b0824e', { x: px - 1.3 + i * 0.26, y: 0.092 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if (!(i === 3 && j === 2) && !(i === 5 && j === 0)) m.bloque(0.36, 0.22, 0.33, AZUL_A[floor_(az() * 3)], { x: px - 1.14 + i * 0.46, y: 0.2, z: -0.48 + j * 0.47, ry: (az() - 0.5) * 0.3, r: 0.06 });
  for (const [x, z] of [[-0.92, -0.26], [-0.44, -0.3], [-0.68, 0.14]]) m.bloque(0.35, 0.22, 0.32, AZUL_A[1], { x: px + x, y: 0.42, z, ry: az(), r: 0.06 });
  manojo_(m, { x: 0, z: 0.05, s: 0.95 }); manojo_(m, { x: -0.62, z: -0.5, s: 0.85, ry: 1 });
  const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; o.scale.setScalar(1.15); return o;
};
const floor_ = Math.floor;
/** El nido de luz del añilar: cuelga de una vara inclinada, a la derecha de la parcela. */
const NIDO_A = (() => { const [x, z] = aqui(MILPA.an / 2 + 0.75, -1.0); return [x, altura(x, z) + 2.05, z]; })();
const AL_FAROL = { brillo: `if (uFaroles > .01) { float dF = distance(vMundo, vec3(${NIDO_A.map((n) => n.toFixed(2)).join(', ')})), aF = max(1. - dF/8.5, 0.); outgoingLight += diffuseColor.rgb*vec3(1., .60, .26)*aF*aF*uFaroles*(.55 + 1.5*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(${NIDO_A.map((n) => n.toFixed(2)).join(', ')}) - vMundo)), 0.)); }` };
function palo_(m) {
  const [x, y, z] = NIDO_A, y0 = altura(x, z);
  m.tubo([[x + 0.75, y0 - 0.2, z - 0.1], [x + 0.62, y0 + 1.4, z - 0.06], [x + 0.36, y0 + 2.5, z], [x, y0 + 2.95, z]], (t) => 0.085 - 0.04 * t, '#8a6a42', { n: 6, tramos: 9 }).tubo([[x, y0 + 2.95, z], [x, y + 0.5, z]], 0.02, '#8a6a42', { n: 4, tramos: 1, tapas: false });
  m.torno([[0.3, 0.14], [0.34, 0.22], [0.24, 0.42], [0.08, 0.56], [0, 0.56]], ['#a87a3c', '#e0ba74'], { x, y, z, n: 10 }).torno([[0, -0.4], [0.16, -0.38], [0.28, -0.26], [0.3, -0.2]], '#b98a48', { x, y, z, n: 10 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047; m.tubo([[x + cos_(a) * 0.29, y - 0.22, z + sin_(a) * 0.29], [x + cos_(a) * 0.35, y - 0.02, z + sin_(a) * 0.35], [x + cos_(a) * 0.31, y + 0.16, z + sin_(a) * 0.31]], 0.026, '#a87a3c', { n: 4, tramos: 2, tapas: false }); }
}
function luzDelAnilar() { const [x, y, z] = NIDO_A, G = new T.Group(); G.add(new T.Mesh(new T.SphereGeometry(0.25, 10, 7).translate(x, y - 0.02, z), brillo({ dia: '#fff1d0' })), halos([[x, y, z, 2.8]], '#ff9a3c', 0.5)); return G; }
