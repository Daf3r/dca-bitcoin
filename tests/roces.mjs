// (815) Lo que la cámara tiene cerca, medido con los triángulos del valle y no con una lista de sitios: una casa, un tronco, un farol o lo que se añada mañana. Lo usa tomas_tele.mjs.
// Las pruebas corren sin tarjeta gráfica, y ahí tapado.js no puede dibujar el valle desde arriba: `estorbos` le hace ese mapa a mano, para que las tomas busquen su camino con lo que de veras hay.

/** Deja en la página `window.__roces`. Se pasa entera a `p.addInitScript`. */
export function roces() {
  const BAJO = 1.15;
  /** Las piezas quietas que estorban: lo mismo que cuenta tapado.js. Ni osos, ni agua, ni luces, ni lo que se ve a través. */
  const piezas = (/** @type {any} */ e, /** @type {boolean} */ suelo) => { const l = /** @type {any[]} */ ([]); e.traverseVisible((/** @type {any} */ o) => { const m = [o.material].flat()[0]; if (o.isMesh && !o.isSkinnedMesh && !m.transparent && !m.isShaderMaterial && m.side !== 1 && o.geometry.attributes.position && Boolean(o.userData.suelo) === suelo) l.push(o); }); return l; };
  /** Cada triángulo, en metros del valle. `cabe` dice, con el centro y el radio de la pieza, si vale la pena mirarla. */
  function trozos(/** @type {any} */ o, /** @type {(x: number, y: number, z: number, r: number) => boolean} */ cabe, /** @type {(a: Float64Array, i: number, j: number, k: number) => void} */ da) {
    const g = o.geometry, pos = g.attributes.position, ind = g.index, n = pos.count, P = new Float64Array(n * 3), M = o.matrixWorld, H = M.clone();
    if (!g.boundingSphere) g.computeBoundingSphere();
    const { center: c, radius: r } = g.boundingSphere, de = g.drawRange.start, a = Math.min(ind ? ind.count : n, de + g.drawRange.count);
    for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) {
      if (o.isInstancedMesh) { o.getMatrixAt(q, H); H.premultiply(M); }
      const m = H.elements, x = (/** @type {number} */ i, /** @type {number} */ u, /** @type {number} */ v, /** @type {number} */ w) => m[i] * u + m[4 + i] * v + m[8 + i] * w + m[12 + i];
      if (!cabe(x(0, c.x, c.y, c.z), x(1, c.x, c.y, c.z), x(2, c.x, c.y, c.z), r * Math.sqrt(Math.max(m[0] ** 2 + m[1] ** 2 + m[2] ** 2, m[4] ** 2 + m[5] ** 2 + m[6] ** 2, m[8] ** 2 + m[9] ** 2 + m[10] ** 2)))) continue;
      for (let i = 0; i < n; i++) { const u = pos.getX(i), v = pos.getY(i), w = pos.getZ(i); P[3 * i] = x(0, u, v, w); P[3 * i + 1] = x(1, u, v, w); P[3 * i + 2] = x(2, u, v, w); }
      for (let i = de; i + 2 < a; i += 3) da(P, 3 * (ind ? ind.getX(i) : i), 3 * (ind ? ind.getX(i + 1) : i + 1), 3 * (ind ? ind.getX(i + 2) : i + 2));
    }
  }
  /** Los cuadritos que pisa un triángulo visto desde arriba, y a qué altura. */
  function pisa(/** @type {any} */ { N, X0, Z0, PASO }, /** @type {Float64Array} */ P, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {(n: number, y: number) => void} */ da) {
    const ax = (P[a] - X0) / PASO - 0.5, az = (P[a + 2] - Z0) / PASO - 0.5, bx = (P[b] - X0) / PASO - 0.5, bz = (P[b + 2] - Z0) / PASO - 0.5, cx = (P[c] - X0) / PASO - 0.5, cz = (P[c + 2] - Z0) / PASO - 0.5, D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    if (!D) return;
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))), j1 = Math.min(N - 1, Math.max(az, bz, cz)); j <= j1; j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(N - 1, Math.max(ax, bx, cx)); i <= i1; i++) {
      const u = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / D, v = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / D;
      if (u >= 0 && v >= 0 && u + v <= 1) da(j * N + i, P[a + 1] * (1 - u - v) + P[b + 1] * u + P[c + 1] * v);
    }
  }
  /** El punto del triángulo que quedó más cerca, visto desde el que se midió. */
  let punto = [0, 0, 0];
  /** Lo que hay de un punto a un triángulo. */
  function falta(/** @type {number[]} */ p, /** @type {Float64Array} */ P, /** @type {number} */ i, /** @type {number} */ j, /** @type {number} */ k) {
    const s = (/** @type {number[]} */ u, /** @type {number[]} */ v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], a = [P[i], P[i + 1], P[i + 2]], ab = [P[j] - a[0], P[j + 1] - a[1], P[j + 2] - a[2]], ac = [P[k] - a[0], P[k + 1] - a[1], P[k + 2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const aa = s(ab, ab), bb = s(ab, ac), cc = s(ac, ac), d = s(ap, ab), e = s(ap, ac), D = aa * cc - bb * bb;
    let m = Infinity;
    const prueba = (/** @type {number} */ u, /** @type {number} */ v) => { const q = [0, 1, 2].map((i) => ab[i] * u + ac[i] * v - ap[i]), l = Math.hypot(...q); if (l < m) { m = l; punto = q; } };
    const u = (cc * d - bb * e) / D, v = (aa * e - bb * d) / D, t = (/** @type {number} */ x) => Math.min(1, Math.max(0, x || 0));
    if (D > 1e-12 && u >= 0 && v >= 0 && u + v <= 1) { prueba(u, v); return m; }
    prueba(t(d / aa), 0); prueba(0, t(e / cc));
    const w = t((s(ap, ac) - s(ap, ab) + aa - bb) / (aa + cc - 2 * bb));
    prueba(1 - w, w);
    return m;
  }
  /** El nombre de una pieza, o el de aquello de lo que es parte. */
  const llama = (/** @type {any} */ o) => { const de = o.geometry.type; while (o && !o.name) o = o.parent; return o?.name || de; };
  const escena = (/** @type {any} */ v) => { let e = v.tele.mirones.gente[0].s.obj; while (e.parent) e = e.parent; return e; };
  /** @type {{ puesto: any }} */
  const hecho = { puesto: null };
  /** Las que andan de un lado a otro (un pájaro, lo que alguien lanza): dónde quedaron al final no dice por dónde pasaron, así que al medir no cuentan. @type {Map<any, number[]>} */
  const visto = new Map(), andan = new Set();
  /** @type {any} */ (window).__roces = {
    escena,
    /** Le pone a tapado.js su mapa, si lo acaba de rehacer. */
    estorbos(/** @type {any} */ v) {
      if (!v.tele.mirones?.gente.length) return; // la tele todavía no ha pedido lo que mira a la gente
      for (const o of piezas(escena(v), false)) { const m = o.matrixWorld.elements, l = visto.get(o); if (!l) visto.set(o, [m[12], m[13], m[14]]); else if (Math.hypot(m[12] - l[0], m[13] - l[1], m[14] - l[2]) > 0.3) andan.add(o); }
      const q = v.tele.mirones?.tapa.mapa;
      if (!q || q.l === hecho.puesto) return;
      // (818) De nuevo cada vez que la app lo rehace: con la copia de la primera vez, la cámara no sabía de lo que se puso después.
      const e = escena(v), S = new Float32Array(q.N * q.N).fill(-99), l = new Float32Array(q.N * q.N * 2).fill(NaN), todo = () => true;
      for (const o of piezas(e, true)) trozos(o, todo, (P, a, b, c) => pisa(q, P, a, b, c, (n, y) => { S[n] = Math.max(S[n], y); }));
      const deToma = (/** @type {any} */ o) => { for (let x = o; x; x = x.parent) if (x.userData.deToma) return true; return false; }; // (819) tapado.js tampoco cuenta lo que una toma pone y quita
      for (const o of piezas(e, false).filter((o1) => !deToma(o1))) trozos(o, todo, (P, a, b, c) => pisa(q, P, a, b, c, (n, y) => { if (y < S[n] + BAJO) return; if (!(l[2 * n] < y)) l[2 * n] = y; if (!(l[2 * n + 1] > y)) l[2 * n + 1] = y; }));
      q.l.set(l);
      hecho.puesto = q.l;
    },
    /** (819) En cada cuadro: entre que la app lo rehace, vacío, y que aquí se llena, la cámara creería que no hay nada en todo el valle. Eran dos o tres segundos, y justo cuando una toma busca su camino. */
    alDia(/** @type {any} */ v) { const q = v.tele.mirones?.tapa.mapa; if (q && q.l !== hecho.puesto) this.estorbos(v); },
    /** Si un punto, visto desde la cámara, se vería y queda delante de su plano cercano: ahí la imagen lo corta. @param {number[]} q @param {{ d: number[], cerca: number, t: number, as: number }} c hacia dónde mira, su plano cercano, la tangente de medio ángulo y su forma */
    corta(q, { d, cerca, t, as }) {
      const z = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], l = Math.hypot(d[0], d[2]), x = Math.abs(q[0] * d[2] - q[2] * d[0]) / l, y = Math.abs(q[1] - z * d[1]) / l;
      return z > 0.02 && z < cerca && y < z * t && x < z * t * as;
    },
    /** Lo más cerca que pasa de algo un camino de la cámara: `[segundo, x, y, z, mira]` en cada cuadro. Lo que le queda por debajo de la cintura no cuenta: es el suelo, unas flores, una banca. Y en `corte`, lo primero que se vio cortado por el plano cercano. */
    mide(/** @type {any} */ v, /** @type {number[][]} */ camino, hasta = 1.2) {
      const L = 2, dan = new Map(), r = { corte: '', m: Infinity, s: 0, que: '', donde: /** @type {number[]} */ ([]) }, ll = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => `${x},${y},${z}`;
      let ult = [1e9, 0, 0];
      let caja = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (const [s, x0, y0, z0, mira] of /** @type {any[]} */ (camino)) {
        const p = [x0, y0, z0];
        if (Math.hypot(p[0] - ult[0], p[1] - ult[1], p[2] - ult[2]) < 0.06) continue;
        ult = p;
        caja = caja.map((x, i) => (i < 3 ? Math.min(x, p[i]) : Math.max(x, p[i - 3])));
        const k = ll(Math.floor(p[0] / L), Math.floor(p[1] / L), Math.floor(p[2] / L));
        if (!dan.has(k)) dan.set(k, []);
        dan.get(k).push([s, p, mira]);
      }
      for (const o of piezas(escena(v), false).filter((o1) => !andan.has(o1))) trozos(o, (x, y, z, q) => Math.hypot(x - Math.min(caja[3], Math.max(caja[0], x)), y - Math.min(caja[4], Math.max(caja[1], y)), z - Math.min(caja[5], Math.max(caja[2], z))) < q + hasta, (P, a, b, c) => {
        const de = [0, 1, 2].map((i) => Math.min(P[a + i], P[b + i], P[c + i]) - hasta), al = [0, 1, 2].map((i) => Math.max(P[a + i], P[b + i], P[c + i]) + hasta);
        if (al[0] < caja[0] || al[1] < caja[1] || al[2] < caja[2] || de[0] > caja[3] || de[1] > caja[4] || de[2] > caja[5]) return;
        for (let x = Math.floor(de[0] / L); x <= Math.floor(al[0] / L); x++) for (let y = Math.floor(de[1] / L); y <= Math.floor(al[1] / L); y++) for (let z = Math.floor(de[2] / L); z <= Math.floor(al[2] / L); z++) for (const [s, p, mira] of dan.get(ll(x, y, z)) ?? []) {
          const bajo = al[1] - hasta < p[1] - 0.75;
          if (bajo && (!mira || r.corte)) continue;
          const d = falta(p, P, a, b, c);
          if (mira && !r.corte && d < mira.cerca * 1.6 && [punto, ...[a, b, c].map((i) => [P[i] - p[0], P[i + 1] - p[1], P[i + 2] - p[2]])].some((q) => this.corta(q, mira))) r.corte = `${llama(o)}, en ${[P[a], P[a + 1], P[a + 2]].map((x) => x.toFixed(1))}, a los ${s.toFixed(1)} s`;
          if (bajo) continue;
          if (d < r.m) Object.assign(r, { m: d, s, que: llama(o), donde: [P[a], P[a + 1], P[a + 2]].map((x) => +x.toFixed(1)) });
        }
      });
      return r;
    },
  };
}
