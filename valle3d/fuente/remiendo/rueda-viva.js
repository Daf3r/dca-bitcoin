// (803) Lo que se escapa cuesta abajo, en el mundo remendado: el ovillo. Se desenrolla por todo el camino y deja su hilo tendido; y al llegar no se acaba: el hilo tendido vuelve, vuelta a vuelta, y con él se teje solo un osito.
import * as T from 'three';
import { arma } from './enseres.js';
import { mate } from './materiales.js';
import { rodando } from './rueda-comun.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, max, min } = Math, TONOS = ['#f0609f', '#fa86b8', '#d94a8a'];
function ovillo() {
  const m = new Modelo(), az = semilla(9), v = new T.Vector3(), e = new T.Euler();
  m.esfera(0.93, '#c93f7c', { n: 24 });
  // Las vueltas del hilo, por tandas: unas cruzan a las otras.
  for (let k = 0; k < 7; k++) {
    e.set(az() * PI, az() * PI, az() * PI);
    for (let j = -3; j <= 3; j++) {
      const y = j * 0.115, r = Math.sqrt(max(0.02, 0.985 ** 2 - y * y)) + 0.012 * (k % 3), P = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 2 * PI; return v.set(r * cos(a), y + 0.012 * sin(a * 3 + k), r * sin(a)).applyEuler(e).toArray(); });
      m.tubo(P, 0.056, TONOS[(k + j + 9) % 3], { n: 6, tramos: 44, cerrado: true });
    }
  }
  return arma(m);
}
/** El osito tejido, sentado. Sus triángulos van de abajo arriba: así se teje, enseñando cada vez más. */
function tejido() {
  const m = new Modelo(), vuelta = (y, a = TONOS[0], b = TONOS[2]) => (Math.floor(y / 0.105) % 2 ? a : b), punto = (geo, x, y, z, a, b) => {
    // Cada vuelta del tejido asoma un poquito, como un cordón.
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.018 * sin(((p.getY(i) + y) / 0.105) * PI) ** 2; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
    geo.computeVertexNormals();
    m.pon(geo, (_x, h) => vuelta(h + y, a, b), { x, y, z });
  }, bola = (r, sy = 1, sz = 1, n = 30) => new T.SphereGeometry(r, n, 40).scale(1, sy, sz), crema = ['#fff0d6', '#f3dcb6'], oscuro = '#3a2a26';
  punto(bola(1.3, 0.98), 0, 1.28, 0);
  punto(bola(1.18, 0.94, 0.96), 0, 3.3, 0.06);
  punto(bola(0.56, 0.95, 0.5, 20), 0, 2.98, 0.98, ...crema);
  for (const x of [-1, 1]) {
    punto(bola(0.4, 1, 0.55, 18), 0.86 * x, 4.18, 0);
    punto(bola(0.24, 1, 0.4, 14), 0.86 * x, 4.16, 0.17, ...crema);
    punto(bola(0.5, 0.86, 1.25, 18), 0.86 * x, 0.46, 1.05);
    punto(bola(0.3, 1, 0.35, 14), 0.86 * x, 0.48, 1.62, ...crema);
    punto(bola(0.36, 1.7, 1, 18), 1.24 * x, 1.75, 0.42);
    // Los ojos, dos botones con su hilo.
    m.en({ x: 0.46 * x, y: 3.5, z: 1.13, rx: PI / 2 - 0.1, ry: 0.32 * x }, () => m.cil(0.2, 0.2, 0.12, oscuro, { n: 18 }).torno([[0.14, 0.03], [0.21, 0.03], [0.21, 0.08], [0.16, 0.085]], '#5a4038', { n: 18 }).tubo([[-0.07, 0.06, 0], [0, 0.09, 0], [0.07, 0.06, 0]], 0.022, '#ffe6c8', { n: 5, tramos: 4 }));
  }
  m.esfera(0.16, oscuro, { y: 3.18, z: 1.25, sx: 1.25, sy: 0.85, sz: 0.6, n: 14 }).tubo([[0, 3.08, 1.27], [0, 2.92, 1.265]], 0.03, oscuro, { n: 5, tramos: 3 }).tubo([[-0.24, 2.93, 1.235], [-0.12, 2.85, 1.255], [0, 2.92, 1.265], [0.12, 2.85, 1.255], [0.24, 2.93, 1.235]], 0.03, oscuro, { n: 5, tramos: 12 });
  // Un parche cosido en la barriga, del verde del mapa.
  m.en({ x: 0.42, y: 1.35, z: 1.24, rx: -0.05, ry: 0.32, rz: 0.12 }, () => { m.bloque(0.72, 0.66, 0.07, '#2b8f6c'); for (const [a, b, g] of [[0, 0.33, 0], [0, -0.33, 0], [0.36, 0, 1], [-0.36, 0, 1]]) for (const k of [-0.2, 0, 0.2]) m.bloque(0.05, 0.15, 0.04, '#fff0d6', { x: a + (g ? 0 : k), y: b + (g ? k : 0), z: 0.05, rz: g ? PI / 2 : 0 }); });
  const o = arma(m), g = /** @type {any} */ (o.children[0]).geometry, p = g.attributes.position, ix = g.index.array, n = ix.length / 3, orden = Array.from({ length: n }, (_, i) => i), alto = (i) => p.getY(ix[i * 3]) + p.getY(ix[i * 3 + 1]) + p.getY(ix[i * 3 + 2]), H = orden.map(alto);
  orden.sort((a, b) => H[a] - H[b]);
  const nuevo = new ix.constructor(ix.length);
  orden.forEach((i, j) => { for (let k = 0; k < 3; k++) nuevo[j * 3 + k] = ix[i * 3 + k]; });
  g.setIndex(new T.BufferAttribute(nuevo, 1));
  delete g.userData.grandes;
  /** Hasta qué triángulo llega cada vuelta. */
  const hasta = (y) => { let a = 0, b = n; while (a < b) { const c = (a + b) >> 1; if (H[orden[c]] / 3 < y) a = c + 1; else b = c; } return a * 3; };
  return { o, g, hasta, alto: 4.62 };
}
export function rueda() {
  const G = new T.Group(), o = ovillo(), C = 6;
  /** @type {any} */
  let oso = null;
  let hilo = null, N = 0;
  G.add(o);
  return {
    piso: 0.13, grupo: G, polvo: '#ffc9e0', salta: 0.6, texto: 'ovillo',
    radio: (k) => mezcla(2.5, 1.0, k ** 1.3),
    /** `via`: los puntos del camino por donde va a pasar, de arriba abajo. El hilo se tiende entero y se enseña lo desenrollado. */
    alista(via) {
      hilo?.geometry.dispose();
      hilo?.removeFromParent();
      const c = new T.CatmullRomCurve3(via.map((p, i) => new T.Vector3(p.x + 0.34 * sin(i * 0.9), p.y + 0.22, p.z + 0.30 * cos(i * 0.73)))), n = min(1500, via.length * 3), g = new T.TubeGeometry(c, n, 0.17, C, false), k = new Float32Array(g.attributes.position.count * 3), q = new T.Color(), r = new T.Color();
      q.set(TONOS[0]); r.set('#ffd3e6');
      for (let i = 0; i < k.length / 3; i++) { const u = Math.floor(i / (C + 1)) + (i % (C + 1)); const w = u % 3 ? q : r; k.set([w.r, w.g, w.b], i * 3); }
      g.setAttribute('color', new T.BufferAttribute(k, 3));
      hilo = new T.Mesh(g, mate());
      hilo.castShadow = false;
      hilo.receiveShadow = true;
      hilo.frustumCulled = false;
      N = n;
      g.setDrawRange(0, 0);
      G.add(hilo);
      oso ??= tejido();
      oso.o.visible = false;
      if (!oso.o.parent) G.add(oso.o);
      return [o, oso.o, hilo];
    },
    rueda(p, rumbo, d, r, k) { o.visible = hilo.visible = true; o.position.copy(p); o.scale.setScalar(r); rodando(o, rumbo, d, r); hilo.geometry.setDrawRange(0, Math.floor(k * N) * C * 6); },
    /** Se queda dando vueltas en su sitio y teje: el hilo del camino vuelve desde arriba, y sube el osito. */
    remata(w, p, y, mira) {
      const TEJE = 4.4, k = tope((w - 0.35) / TEJE), u = k * k * (3 - 2 * k), alto = u * oso.alto, S = 1.18, acabo = w - 0.35 - TEJE, giro = w * 7.5, ancho = 1.75 * sin(PI * tope(0.16 + 0.72 * (alto / oso.alto))) + 0.55;
      oso.o.visible = k > 0;
      oso.g.setDrawRange(0, oso.hasta(alto));
      // Mientras se teje va girando despacio; al cerrar el último punto se sacude y se presenta.
      const e = acabo > 0 ? Math.exp(-4 * acabo) * sin(acabo * 13) : 0;
      oso.o.scale.set(S * (1 + 0.10 * e), S * (1 - 0.12 * e), S * (1 + 0.10 * e));
      oso.o.position.set(p.x, y - 0.1, p.z);
      oso.o.rotation.set(0, mira + (1 - u) * 5.5, acabo > 0.5 ? 0.09 * sin((acabo - 0.5) * 4.4) * (1 - paso(2.2, 3.2, acabo)) : 0);
      const r = mezcla(1.0, 0.34, u) * (1 - paso(0.0, 0.35, acabo));
      o.visible = r > 0.02;
      o.scale.setScalar(max(0.01, r));
      const a = paso(0, 0.35, w);
      o.position.set(p.x + a * ancho * S * sin(giro), y + mezcla(1.0, 0.25 + alto * S, a), p.z + a * ancho * S * cos(giro));
      o.rotation.set(giro * 1.3, giro, 0);
      const va = Math.floor(u * N);
      hilo.visible = va < N - 1;
      hilo.geometry.setDrawRange(va * C * 6, (N - va) * C * 6);
    },
    quita() { o.visible = false; if (oso) oso.o.visible = false; if (hilo) hilo.visible = false; },
  };
}
