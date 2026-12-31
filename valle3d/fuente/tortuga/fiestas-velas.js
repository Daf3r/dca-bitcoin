// (837) Las fiestas que se guardan con velas: Semana Santa y los difuntos. La alfombra es de arena de mar teñida y conchas, sube por el sendero hasta la aleta y todo queda quieto, sin luces de colores.
import { barrido, halos } from './camino.js';
import { afuera, altura, ARO, cae, camino, CREMA, hoja, LILA, MAR, mezcla, Modelo, MORADO, nace, normalDe, ORO, paso, pisa, porElSendero, T, velaEnConcha } from './fiestas-util.js';
import { mate, U } from './materiales.js';
import { valva } from './piezas-mar.js';
import { semilla } from './util.js';

const { abs, atan2, cos, floor, max, min, PI, sin } = Math;
export const TIERRA = { morado: '#5f2f92', morado2: '#7e4bb5', lila: '#c9a6ea', blanco: '#fff6e6', oro: '#f2b83a', poza: '#2b9ea6', coral: '#e8604e' };
/** Dibuja en un lienzo con los colores de la arena. */
export function pincel(x) {
  const tapa = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); }, disco = (a, b, r, c) => tapa(c, () => x.arc(a, b, r, 0, 7));
  const flor = (a, b, r, p, q, n = 8, c = TIERRA.oro) => { for (let i = 0; i < n; i++) { const t = (i / n) * ARO; tapa(i % 2 ? p : q, () => x.ellipse(a + cos(t) * r * 0.6, b + sin(t) * r * 0.6, r * 0.44, r * 0.25, t, 0, 7)); } disco(a, b, r * 0.3, c); disco(a, b, r * 0.14, TIERRA.coral); };
  const concha = (a, b, r, g, p, q) => {
    x.save(); x.translate(a, b); x.rotate(g);
    for (let i = -4; i <= 4; i++) tapa(i % 2 ? p : q, () => { x.moveTo(0, r * 0.62); const t = (i - 0.5) * 0.27, u = (i + 0.5) * 0.27, m = i * 0.27; x.lineTo(sin(t) * r * 1.15, r * 0.62 - cos(t) * r * 1.35); x.quadraticCurveTo(sin(m) * r * 1.32, r * 0.62 - cos(m) * r * 1.58, sin(u) * r * 1.15, r * 0.62 - cos(u) * r * 1.35); });
    tapa(q, () => { x.moveTo(-r * 0.34, r * 0.82); x.lineTo(0, r * 0.46); x.lineTo(r * 0.34, r * 0.82); });
    x.restore();
  };
  const pez = (a, b, r, g, p, q) => {
    x.save(); x.translate(a, b); x.rotate(g);
    tapa(p, () => x.ellipse(0, 0, r, r * 0.5, 0, 0, 7)); tapa(p, () => { x.moveTo(-r * 0.8, 0); x.lineTo(-r * 1.5, -r * 0.5); x.lineTo(-r * 1.35, 0); x.lineTo(-r * 1.5, r * 0.5); });
    for (const s of [0.35, 0, -0.35]) { x.strokeStyle = q; x.lineWidth = r * 0.12; x.beginPath(); x.arc(s * r - r * 0.3, 0, r * 0.42, -1, 1); x.stroke(); }
    disco(r * 0.62, -r * 0.12, r * 0.1, q); x.restore();
  };
  const ola = (a, b, r, c, l = 1) => { x.strokeStyle = c; x.lineWidth = r * 0.3; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - r * l, b + r * 0.5); x.bezierCurveTo(a - r * 0.2 * l, b + r * 0.5, a - r * 0.5 * l, b - r * 0.7, a + r * 0.25 * l, b - r * 0.6); x.bezierCurveTo(a + r * 0.75 * l, b - r * 0.5, a + r * 0.6 * l, b + r * 0.12, a + r * 0.18 * l, b); x.stroke(); };
  const rombo = (a, b, w, h, c) => tapa(c, () => { x.moveTo(a, b - h); x.lineTo(a + w, b); x.lineTo(a, b + h); x.lineTo(a - w, b); });
  return { tapa, disco, flor, concha, pez, ola, rombo };
}
/** La alfombra del sendero: cuatro dibujos que se repiten, del arranque hasta lo alto de la aleta. Se tiende desde la plaza. */
function alfombra(hasta, u) {
  const c = document.createElement('canvas'), W = 256, H = 1536, x = c.getContext('2d'), az = semilla(5), K = TIERRA, { tapa, flor, concha, pez, ola, rombo, disco } = pincel(x);
  c.width = W; c.height = H;
  tapa(K.blanco, () => x.rect(0, 0, W, H)); tapa(K.morado, () => x.rect(16, 0, W - 32, H));
  for (let i = 0; i < 32; i++) for (const a of [40, W - 40]) rombo(a, 24 + i * 48, 13, 20, i % 2 ? K.oro : K.blanco);
  for (let i = 0; i < 4; i++) {
    const b = i * 384, y = b + 192;
    tapa([K.morado2, K.poza, K.lila, '#f3dfb4'][i], () => x.rect(64, b + 14, W - 128, 356));
    [() => { flor(W / 2, y, 64, K.blanco, '#ead6fa', 10); ola(W / 2, b + 66, 30, K.oro); ola(W / 2, b + 322, 30, K.oro, -1); },
      () => { concha(W / 2, y, 56, 0, K.coral, K.blanco); pez(W / 2, b + 66, 28, 0, K.blanco, K.poza); pez(W / 2, b + 322, 28, PI, K.blanco, K.poza); },
      () => { rombo(W / 2, y, 58, 128, K.morado); rombo(W / 2, y, 40, 92, K.oro); flor(W / 2, y, 38, K.blanco, K.blanco, 8); disco(W / 2, b + 50, 16, K.coral); disco(W / 2, b + 336, 16, K.coral); },
      () => { flor(W / 2, y, 62, K.morado, K.morado2, 10); concha(W / 2, b + 66, 28, 0, K.coral, '#fff'); concha(W / 2, b + 322, 28, PI, K.coral, '#fff'); }][i]();
  }
  for (let i = 0; i < 6000; i++) { x.fillStyle = az() < 0.5 ? 'rgba(255,250,230,.22)' : 'rgba(50,20,30,.15)'; x.fillRect(az() * W, az() * H, 2.6, 2.6); }
  // Va entre los dos bordillos del sendero, apenas por encima de su arena; en las gradas, a la altura del escalón.
  let s = 0, fin = 0;
  while (fin < camino.length - 1 && s < hasta) { s += camino[fin].p.distanceTo(camino[fin + 1].p); fin++; }
  const g = barrido(camino, [[-0.71, 0.13], [-0.36, 0.155], [0, 0.165], [0.36, 0.155], [0.71, 0.13]], 0, fin, false), P = g.attributes.position, uv = g.attributes.uv, t = new T.CanvasTexture(c);
  for (let i = 0; i < uv.count; i++) { const l = uv.getY(i); P.setY(i, P.getY(i) + 0.17 * paso(58, 62, l) * paso(76, 70, l)); uv.setXY(i, uv.getX(i) / 1.42 + 0.5, l / 11.4); }
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapT = T.RepeatWrapping;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, ...u, uDib: { value: t } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform sampler2D uDib; uniform vec3 uLuz; uniform float uFaroles, uEntra; float az(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23)))*43758.5); }
      void main(){ float o = min(vQ.x, 1. - vQ.x)*1.8, llega = uEntra*1.2*${(hasta / 11.4).toFixed(2)} - vQ.y; float a = smoothstep(.0, .10, o + (az(floor(vQ*vec2(620., 300.))) - .5)*.09)*smoothstep(.0, .12, llega);
      vec3 c = texture2D(uDib, vQ).rgb*(.94 + .10*az(floor(vQ*vec2(150., 900.)))); c *= mix(mix(vec3(1.), uLuz, .35)*.90, vec3(.44,.42,.60) + vec3(.62,.40,.16)*uFaroles, uNoche); gl_FragColor = vec4(c, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`.replace('varying vec2', 'uniform float uNoche; varying vec2') }));
  m.renderOrder = 1;
  m.frustumCulled = false;
  return m;
}
/** Hasta dónde sube la alfombra: lo alto de la aleta. */
const HASTA = 104;
/** Paños morados y blancos del barandal de las dos vueltas que da el sendero sobre el caparazón, como los balcones por donde pasa la procesión. */
function colgaduras(m) {
  for (const [de, a] of [[107, 163], [170, 213]]) {
    const q = [];
    porElSendero(4.6, (p, w) => { const l = afuera(p, w); q.push([p.x + w.x * 1.5 * l, p.y + 0.42, p.z + w.z * 1.5 * l, w.x * l, w.z * l]); }, { de, a });
    const sobraCara = (x) => de < 150 && x > -4.5 && x < 17.5; // ahí está la cabeza
    for (let i = 0; i < q.length - 1; i++) {
      const A = q[i], B = q[i + 1];
      if (sobraCara(max(A[0], B[0])) || sobraCara(min(A[0], B[0]))) continue;
      const c = i % 3 === 1 ? [CREMA, '#e3d6f0'] : [MORADO, '#8a5cc2'], NU = 9, NV = 5, P = [], I = [], C = [], K = new T.Color(), H = [], cuando = 0.1 + 0.5 * (i / q.length);
      for (let v = 0; v <= NV; v++) for (let u = 0; u <= NU; u++) {
        const s = u / NU, r = v / NV, baja = 0.55 + 2.7 * sin(PI * s) ** 0.75, nx = mezcla(A[3], B[3], s), nz = mezcla(A[4], B[4], s), Y = mezcla(A[1], B[1], s) - 0.18 * sin(PI * s) - r * baja, sale = 0.35 + 0.13 * sin(r * 15 + s * 2) * sin(PI * s);
        let x = mezcla(A[0], B[0], s) + nx * sale, z = mezcla(A[2], B[2], s) + nz * sale;
        for (let k = 0; k < 14 && altura(x, z) > Y - 0.25; k++) { x += nx * 0.3; z += nz * 0.3; }
        P.push(x + nx * 1.55 * r, Y, z + nz * 1.55 * r);
        H.push(0.32 * r);
        K.set(v === NV || v === 0 ? ORO : v % 2 ? c[0] : c[1]).toArray(C, C.length);
      }
      for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) { const k = v * (NU + 1) + u, b = k + NU + 1; I.push(k, b, k + 1, k + 1, b, b + 1); }
      cae(m, (_x, _y, _z, h) => cuando + h, () => hoja(m, P, I, new Float32Array(C), H));
    }
    q.forEach(([x, y, z, nx, nz], i) => {
      if (sobraCara(x)) return;
      nace(m, [x, y - 1.8, z], 0.5 * (i / q.length), () => {
        m.cil(0.09, 0.09, 2, MAR.tronco2, { x, y: y - 0.85, z, n: 6, de: 'palo' });
        m.en({ x: x + nx * 0.5, y: y - 0.55, z: z + nz * 0.5, ry: atan2(nx, nz) }, () => valva(m, { alto: 1.2, rayos: 5, filas: 3, n: 2, orejas: false, C: [LILA, CREMA, CREMA, CREMA] }));
      });
    });
  }
}
/** Velas en su concha a las dos orillas del sendero. */
function velas(m, lu, cada, { de, a, k = 1.62, s = 0.46, alta = 1.25, tonos, poste = true }) {
  porElSendero(cada, (p, w, i, va) => { for (const l of [-1, 1]) {
    const x = p.x + w.x * k * l, z = p.z + w.z * k * l, y = pisa(x, z, p, va), en = [x, y - 0.1, z];
    if (abs(y - p.y) > 1.1) continue;
    nace(m, en, 0.75 * (va / a), () => {
      const [q, r, t] = velaEnConcha(m, x, y + 0.02, z, s, tonos[i % 2], alta);
      if (poste) { const h = max(1, y - altura(x, z) + 0.5); m.cil(0.13, 0.2, h, '#e2c394', { x, y: y + 0.04 - h / 2, z, n: 7 }); } // su estaca llega al suelo
      lu.push([q, r, t, 0.05, '#ffb04a', 30]);
    });
  } }, { de, a });
}
/** De Ramos al miércoles: los paños y las velas. */
export function santa(m, lu) { colgaduras(m); velas(m, lu, 3.2, { de: 1.5, a: HASTA, tonos: [[MAR.rosa2, CREMA], [MORADO, '#e9d6f7']] }); }
/** Jueves y Viernes: además, la alfombra. */
export function calla(m, lu, x) { santa(m, lu); x.mas = [alfombra(HASTA, x.u)]; }
/** Los difuntos: velas en su concha que se van flotando hacia la bahía, y flores anaranjadas y moradas por donde suben las almas: el sendero y la orilla. Sin nada más. */
export function difuntos(m, lu, x) {
  const az = semilla(9), TO = ['#ff9420', '#ffb02e', '#ff7a1c', '#8a52c0', '#ffcf5a'], van = [], F = [];
  // La fila que se va: sale de detrás de la aleta y se abre hacia la bahía, a la izquierda, y otra a la derecha. De lejos son puntos de luz sobre el agua.
  for (let i = 0; i < 88; i++) { const a = ((i + 0.5) / 88) ** 0.85; const X = mezcla(-46, -112, a) + 15 * sin(a * 5) + (az() - 0.5) * (6 + 26 * a), Z = mezcla(-58, -210, a) + (az() - 0.5) * 16; if (altura(X, Z) < -0.6) van.push([X, Z, 1.05 + az() * 0.5, a]); }
  for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, a = mezcla(84, 150, u) + (az() - 0.5) * (6 + 22 * u), c = mezcla(-22, -170, u) + (az() - 0.5) * 14; if (altura(a, c) > -0.6) continue; van.push([a, c, 1.05 + az() * 0.5, u]); }
  const q = new Modelo(), M = new T.Matrix4(), E = new T.Quaternion(), G = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
  velaEnConcha(q, 0, 0, 0, 1, [MAR.rosa, CREMA], 0.9);
  const o = new T.InstancedMesh(q.geometria(), mate({}, { cabezaV: 'attribute float hueso; varying float vH;', vertice: 'vH = hueso;', cabeza: 'varying float vH;', brillo: 'outgoingLight = vH > 2.5 ? mix(outgoingLight, vec3(1.45, .95, .42), uNoche) : outgoingLight + diffuseColor.rgb*vec3(1., .62, .30)*uNoche*.55;' }), van.length), ha = halos(van.map(([a, c, s]) => [a, 1.5 * s, c, 2.2 * s]), '#ffa63f', 0.6);
  o.frustumCulled = false;
  let entra = 1;
  const mece = (t) => {
    van.forEach(([a, c, s, u], i) => { E.setFromEuler(G.set(0.07 * sin(t * 0.9 + i), i * 2.4 + 0.1 * sin(t * 0.3 + i), 0.07 * cos(t * 0.8 + i * 1.7))); o.setMatrixAt(i, M.compose(V.set(a + 0.35 * sin(t * 0.21 + i), 0.03 + 0.06 * sin(t * 1.1 + i * 2), c + 0.3 * cos(t * 0.17 + i)), E, S.setScalar(max(1e-4, s * paso(0, 0.3, entra * 1.3 - u))))); });
    o.instanceMatrix.needsUpdate = true;
  };
  x.mas = [o, ha];
  x.pasa = (k) => { entra = k; ha.material.uniforms.uF.value = 0.6 * paso(0.5, 1, k); mece(2); };
  x.mueve = (t) => mece(t);
  // Una vereda de flores a cada lado del sendero hasta lo alto de la aleta, y otra al pie de la cara, en la arena.
  porElSendero(0.46, (p, w, i, s) => { for (const l of [-1, 1]) {
    const k = 1.75 + az(), a = p.x + w.x * k * l, c = p.z + w.z * k * l, y = pisa(a, c, p, s);
    if (abs(y - p.y) > 1.2) continue;
    const n = normalDe(a, c);
    n.y += 0.4;
    F.push([a, y + 0.14, c, n.normalize(), 0.42 + az() * 0.3, TO[(i + (l > 0 ? 2 : 0)) % 5], 0.8 * (s / 126)]);
  } }, { de: 1, a: 126 });
  for (let i = 0; i < 150; i++) { const a = mezcla(-7, 24, i / 149) + (az() - 0.5), c = 53 + 3.4 * cos((i / 149 - 0.5) * 2.4) + az() * 1.7; F.push([a, altura(a, c) + 0.12, c, normalDe(a, c), 0.5 + az() * 0.36, TO[floor(az() * 5)], 0.3 + 0.4 * (i / 149)]); }
  x.flores = F;
  x.petalo = { n: 9, copa: 0.34, capas: 3 };
  velas(m, lu, 5.6, { de: 3, a: 126, k: 1.7, s: 0.5, alta: 1.2, poste: false, tonos: [['#a077cc', '#eadcf6'], ['#ffb36a', CREMA]] });
}
