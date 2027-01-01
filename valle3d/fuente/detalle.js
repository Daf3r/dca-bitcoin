// (490) Cada pieza, con los triángulos que se ven. El cálculo está en app/static/detalle-3d.js y va en un hilo aparte; aquí se decide qué pieza lo
// merece, con cuánta holgura, y cuál de las dos toca según lo cerca que esté la cámara. No falta ninguna pieza ni ningún color: es la misma forma con
// menos puntos. Al acercarse, vuelve la entera.
import * as T from 'three';
import { simplifica } from '../../app/static/detalle-3d.js';

/** Cuánto se puede apartar la forma, en puntos de la pantalla: con el suavizado de bordes, no llega a verse. En los ositos, un tercio: el cachete y el
 * botón van a menos de un punto de la piel, y con más holgura la piel los tapa. */
const HOLGURA = 0.6, HOLGURA_OSO = 0.2;
const M = new T.Matrix4(), V = new T.Vector3();
const crudo = (a) => (a.isInterleavedBufferAttribute ? null : a.array);
/** (810) Quien tira una pieza llama a `dispose` de la forma que tiene puesta, y muchas veces es la de lejos: la entera se quedaba en la tarjeta para siempre. En la tele, cada recuerdo dejaba así su
 * letrero, y el teleférico, cada cabina de la que alguien se bajó. Si se tira una de las dos, se van las dos. Uno solo para todos los valles, y no los sujeta: una forma puede ser de varios. */
const abiertos = new Set();
const alTirar = (ev) => { for (const f of abiertos) f(ev.target); };

/** (879) De `piel` (util.js), lo que separa una pieza de otra: su material y su veta. El canto y la altura sobre el suelo cambian poco a poco y van con el vértice que se queda; si contaran, no se juntaría nada.
 * En un oso, además, en qué parte de la vuelta de la manga cae cada punto. @returns {[Float32Array, number]} */
function deQueEs(s, oso) {
  const w = oso ? 2 : 1, d = new Float32Array((s.length / 4) * w);
  for (let i = 0, j = 0; i < s.length; i += 4, j += w) { d[j] = s[i] + 256 * s[i + 1]; if (oso) d[j + 1] = s[i + 2] / 255; }
  return [d, w];
}
/** Lo que hace falta de una pieza para calcularla, o `null` si no se puede: sin forma propia, o demasiado chica para que se note.
 * (819) Tampoco lo que se dobla a cada rato, como la caña del pescador: la de lejos se calculó con ella derecha y, al tirarla, la tarjeta borraba los puntos que comparten las dos. La entera seguía
 * dibujándose con una copia vieja, tiesa, y el sedal salía del aire. */
function pieza(g) {
  const { position: p, normal, color, skinIndex, skinWeight, ...mas } = g.attributes, m = g.index?.count ?? p?.count ?? 0;
  if (!p || p.usage !== T.StaticDrawUsage || p.itemSize !== 3 || !crudo(p) || m < 90 || g.groups.length || Object.keys(g.morphAttributes).length || g.drawRange.start || Number.isFinite(g.drawRange.count)) return null;
  const otras = [];
  for (const [k, a] of Object.entries(mas)) if (k !== 'uv' && !a.isInstancedBufferAttribute) { if (!crudo(a)) return null; otras.push(k === 'piel' ? deQueEs(a.array, Boolean(skinIndex)) : [a.array, a.itemSize]); }
  return { pos: p.array, indice: g.index?.array ?? null, nor: normal && crudo(normal), col: color && crudo(color), cw: color?.itemSize, ck: color?.normalized ? 1 / 255 : 1, si: skinIndex && crudo(skinIndex), sw: skinWeight && crudo(skinWeight), otras };
}
/** A qué distancia de la cámara está lo más cercano de una pieza, medida en sus propias unidades: la holgura va en esas. */
function lejos(q, ojo) {
  const { o, s } = q;
  if (o.isInstancedMesh) {
    const van = `${o.instanceMatrix.version} ${o.count}`;
    if (q.van !== van) {
      q.van = van;
      q.sitios = new Float32Array(o.count * 4);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M);
        M.premultiply(o.matrixWorld);
        V.copy(s.center).applyMatrix4(M).toArray(q.sitios, i * 4);
        q.sitios[i * 4 + 3] = M.getMaxScaleOnAxis();
      }
    }
    let d = 1e9;
    for (let i = 0, l = q.sitios; i < l.length; i += 4) if (l[i + 3] > 1e-6) d = Math.min(d, Math.hypot(l[i] - ojo.x, l[i + 1] - ojo.y, l[i + 2] - ojo.z) / l[i + 3]);
    return d - s.radius;
  }
  const esc = o.matrixWorld.getMaxScaleOnAxis() || 1;
  return ojo.distanceTo(V.copy(s.center).applyMatrix4(o.matrixWorld)) / esc - s.radius;
}

/**
 * @param {T.Scene} e @param {T.PerspectiveCamera} cam @param {(() => Worker) | undefined} abre cómo se abre el hilo; sin él se calcula aquí, a ratos
 * @returns {{ mira: (alto: number, ya?: boolean) => void, afloja: (n: number) => void, cierra: () => void, readonly cuenta: { piezas: number, faltan: number, ahorra: number } }}
 */
export function detalles(e, cam, abre) {
  /** Una por malla: `g` es la entera, `l` la de lejos y `eps` lo que se aparta esa de la entera. */
  const sabe = new WeakMap(), guardadas = new Map(), usos = new Map(), hechas = [], cola = [], dobladas = new Set(), ojo = new T.Vector3(1e9), espera = new Map();
  let hilo = null, roto = !abre, id = 0, alto = 0, k = 0, fov = 0, toca = 0, solo = null, viva = true, busca = 0, ocio = 0, activa = true, suelto = 1;

  /** Cuánto se puede apartar una pieza ahora mismo; a los ositos se les afloja menos, que son lo que más se mira. */
  const cede = (q) => (q.oso ? (q.o.userData.holgura ?? HOLGURA_OSO) * Math.min(1.5, suelto) : HOLGURA * suelto);
  // Una versión lejana puede ser la de varias mallas. Antes de sustituirla
  // devolver la original solo a quien aún la tiene puesta. Un traje nuevo o
  // un cambio ajeno durante la espera del hilo se respeta.
  function suelta(q) {
    const l = q.l;
    if (!l) return;
    if (q.o.geometry === l) q.o.geometry = q.g;
    q.l = null;
    const van = usos.get(l);
    if (van > 1) { usos.set(l, van - 1); return; }
    if (guardadas.get(q.g)?.[0] === l) guardadas.delete(q.g);
    if (usos.delete(l)) l.dispose(); // si ya no estaba, la tiró otro (`tiran`)
  }
  function usa(q, l, eps) {
    if (q.l !== l) {
      suelta(q);
      q.l = l;
      usos.set(l, (usos.get(l) ?? 0) + 1);
    }
    q.eps = eps;
    q.v = q.g.attributes.position.version;
    guardadas.set(q.g, [l, eps]);
    ojo.x = 1e9;
    l.addEventListener('dispose', alTirar);
  }
  function retira(q) {
    q.fuera = true;
    suelta(q);
    sabe.delete(q.o);
    if (solo?.[0] === q) solo = null;
    for (const [n, x] of espera) if (x === q) espera.delete(n);
  }
  /** Alguien tiró esta forma. La de lejos que se suelta aquí ya no está en `usos`. */
  function tiran(g) {
    if (g.userData.entera) { if (usos.delete(g)) g.userData.entera.dispose(); return; }
    let cambio = false;
    for (const q of hechas) if (q.g === g && !q.fuera) { retira(q); cambio = true; }
    if (cambio) limpia();
  }
  abiertos.add(tiran);
  const limpia = () => {
    for (const l of [hechas, cola]) for (let i = l.length - 1; i >= 0; i--) if (l[i].fuera) l.splice(i, 1);
  };
  const pon = (q, I) => {
    q.va = false;
    q.eps = q.pide;
    if (!I) { suelta(q); return; }
    const l = new T.BufferGeometry();
    for (const [n, a] of Object.entries(q.g.attributes)) l.setAttribute(n, a); // los mismos datos: en la gráfica no ocupan dos veces
    // (690) También en esta lo chico va al final. Los puntos son los mismos: se mira de cuál de las dos mitades es cada triángulo.
    const { grandes } = q.g.userData;
    if (grandes) {
      const x = q.g.index.array, es = new Uint8Array(q.g.attributes.position.count), chicos = [];
      for (let i = 0; i < grandes; i++) es[x[i]] = 1;
      let v = 0;
      for (let i = 0; i < I.length; i += 3) if (es[I[i]]) { I[v++] = I[i]; I[v++] = I[i + 1]; I[v++] = I[i + 2]; } else chicos.push(I[i], I[i + 1], I[i + 2]);
      if (v && v < I.length) l.userData.grandes = v;
      I.set(chicos, v);
    }
    l.setIndex(new T.BufferAttribute(q.g.attributes.position.count < 65536 ? Uint16Array.from(I) : I, 1));
    l.boundingSphere = q.g.boundingSphere;
    l.boundingBox = q.g.boundingBox;
    l.userData.entera = q.g;
    usa(q, l, q.pide);
  };
  function sinHilo() {
    roto = true;
    hilo?.terminate();
    hilo = null;
    for (const q of espera.values()) {
      q.va = false;
      if (!cola.includes(q)) cola.push(q);
    }
    espera.clear();
  }
  function manda(q, eps) {
    const p = pieza(q.g);
    if (!p) { q.no = true; return; }
    const [l, de] = guardadas.get(q.g) ?? [];
    if (l && de <= eps * 1.04 && de > eps * 0.55) { usa(q, l, de); return; }
    q.va = true;
    q.pide = eps;
    if (!roto) {
      try {
        if (!hilo) {
          hilo = abre();
          hilo.onmessage = ({ data: [n, I] }) => { const x = espera.get(n); espera.delete(n); if (viva && x && !x.fuera) pon(x, I); };
          hilo.onerror = sinHilo;
        }
        espera.set(++id, q);
        hilo.postMessage([id, p, eps]);
        return;
      } catch {
        espera.delete(id);
        sinHilo();
      }
    }
    solo = [q, simplifica(p, eps)];
  }
  /** Apunta lo que haya nuevo en la escena: los trajes, las visitas y lo de temporada llegan cuando toca. */
  function apunta() {
    e.traverseVisible((o) => {
      if (!o.isMesh) return;
      const q = sabe.get(o), g = o.geometry;
      if (q && (q.g === g || q.l === g)) return;
      if (q) retira(q);
      if (!g?.attributes || g.userData.entera) return;
      const n = (g.index?.count ?? g.attributes.position?.count ?? 0) / 3;
      if (n * (o.isInstancedMesh ? o.count : 1) < 600 || o.userData.entera) return;
      g.computeBoundingSphere();
      const nueva = { o, g, s: g.boundingSphere, n, oso: Boolean(o.isSkinnedMesh), l: null, eps: 0, pide: 0, v: 0, va: false, no: false, fuera: false, van: '', sitios: null };
      g.addEventListener('dispose', alTirar);
      sabe.set(o, nueva);
      hechas.push(nueva);
      cola.push(nueva);
    });
    limpia();
  }

  return {
    /** Una vez por cuadro. `h`: el alto del dibujo, en puntos. `ya`: no espera a que toque. */
    mira(h, ya = false) {
      if (!activa) return;
      if (h !== alto || cam.fov !== fov) { alto = h; fov = cam.fov; k = (2 * Math.tan((fov * Math.PI) / 360)) / h; ojo.x = 1e9; }
      if (ya || busca-- <= 0) { busca = 90; apunta(); }
      if (solo) {
        const [q, g] = solo, r = g.next();
        if (r.done) { solo = null; pon(q, r.value); }
      } else if (cola.length && !cola[0].va && espera.size < 2) {
        const q = cola.shift(), d = lejos(q, cam.position);
        if (q.fuera) return;
        if (d > 0) manda(q, d * k * cede(q)); else q.eps = 1e-9; // está encima: cuando la cámara se aparte, volverá a la cola
      }
      if (cola.length || espera.size) ocio = 0; else if (hilo && ++ocio > 900) { hilo.terminate(); hilo = null; } // ya no hace falta
      const quieta = ojo.distanceToSquared(cam.position) < 0.04;
      if (!ya && quieta && ++toca % 30) return;
      ojo.copy(cam.position);
      for (const q of hechas) {
        const d = q.no || q.va || (!q.l && !quieta) ? 0 : lejos(q, cam.position) * k;
        // Con la cámara parada más lejos que cuando se calculó, sobra detalle: se vuelve a calcular.
        if (quieta && q.eps && d * cede(q) > q.eps * 1.9 && !cola.includes(q)) cola.push(q);
        if (!q.l || q.va) continue;
        if (q.g.attributes.position.version !== q.v) { dobladas.add(q.g); continue; }
        if (q.o.geometry !== q.g && q.o.geometry !== q.l) continue; // le cambiaron la forma: `apunta` lo verá
        const cabe = d * cede(q) * (q.o.geometry === q.l ? 1.12 : 1.04) >= q.eps, g = cabe ? q.l : q.g;
        if (q.o.geometry !== g) q.o.geometry = g;
      }
      // Una que se creía quieta cambió de forma: se tiran las dos, se vuelve a subir entera y así se queda.
      for (const g of dobladas) { dobladas.delete(g); g.attributes.position.usage = T.DynamicDrawUsage; g.dispose(); }
    },
    /** (506) Con menos calidad, lo lejano se simplifica `n` veces más; al volver a subir, se calcula otra vez más fino. */
    afloja(n) {
      if (n === suelto) return;
      if (n < suelto) for (const q of hechas) if (!cola.includes(q)) cola.push(q);
      suelto = n;
      ojo.x = 1e9;
    },
    /** (517) Lo que cuelga de `raiz` se va a tirar: cada pieza recupera su forma entera y no se guarda nada suyo. Las que usa también otro se quedan. */
    olvida(raiz) {
      let cambio = false;
      raiz.traverse((o) => { const q = sabe.get(o); if (q) { retira(q); cambio = true; } });
      if (cambio) limpia();
    },
    /** `false`: todas enteras, como antes. Lo usa la prueba de la gráfica. */
    usa(si) { activa = si; ojo.x = 1e9; if (!si) for (const q of hechas) if (q.o.geometry === q.l) q.o.geometry = q.g; },
    cierra() {
      viva = activa = false;
      abiertos.delete(tiran);
      hilo?.terminate();
      hilo = null;
      for (const q of hechas) retira(q);
      hechas.length = cola.length = 0;
    },
    get cuenta() {
      let ahorra = 0;
      for (const q of hechas) if (q.l && q.o.geometry === q.l) ahorra += (q.n - q.l.index.count / 3) * (q.o.isInstancedMesh ? q.o.count : 1);
      return { piezas: hechas.length, faltan: cola.length + espera.size + (solo ? 1 : 0), ahorra: Math.round(ahorra) };
    },
  };
}
