// (803) Lo que se escapa cuesta abajo, en el mundo remendado: el ovillo. Se desenrolla por todo el camino y deja su hilo tendido; abajo queda el botón que llevaba en medio… y alguien, allá arriba, recoge el hilo.
import * as T from 'three';
import { arma } from './enseres.js';
import { mate } from './materiales.js';
import { rodando } from './rueda-comun.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, max, min } = Math, TONOS = ['#ff7a5c', '#ff8e6a', '#f2654c'];
function ovillo() {
  const m = new Modelo(), az = semilla(9), v = new T.Vector3(), e = new T.Euler();
  m.esfera(0.93, '#e8573f', { n: 24 });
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
function boton() {
  const m = new Modelo(), O = ['#e0a43a', '#ffdf8c'];
  m.torno([[0, -0.10], [0.72, -0.10], [0.86, -0.02], [0.86, 0.08], [0.74, 0.14], [0.64, 0.07], [0, 0.07]], O, { n: 36 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.cil(0.10, 0.10, 0.03, '#5a3a1a', { x: 0.2 * x, y: 0.075, z: 0.2 * z, n: 14 });
  m.tubo([[-0.2, 0.09, -0.2], [0, 0.13, 0], [0.2, 0.09, 0.2]], 0.045, TONOS[0], { n: 6, tramos: 8 }).tubo([[0.2, 0.09, -0.2], [0, 0.14, 0], [-0.2, 0.09, 0.2]], 0.045, TONOS[1], { n: 6, tramos: 8 });
  return arma(m);
}
export function rueda() {
  const G = new T.Group(), o = ovillo(), b = boton(), C = 6;
  let hilo = null, N = 0;
  G.add(o, b);
  return {
    grupo: G, polvo: '#ffc4b2', salta: 0.6, texto: 'ovillo',
    radio: (k) => mezcla(1.95, 0.62, k ** 1.25),
    /** `via`: los puntos del camino por donde va a pasar, de arriba abajo. El hilo se tiende entero y se enseña lo desenrollado. */
    alista(via) {
      hilo?.geometry.dispose();
      hilo?.removeFromParent();
      const c = new T.CatmullRomCurve3(via.map((p, i) => new T.Vector3(p.x + 0.34 * sin(i * 0.9), p.y + 0.10, p.z + 0.30 * cos(i * 0.73)))), n = min(1500, via.length * 3), g = new T.TubeGeometry(c, n, 0.105, C, false), k = new Float32Array(g.attributes.position.count * 3), q = new T.Color(), r = new T.Color();
      q.set(TONOS[0]); r.set('#ffd0bf');
      for (let i = 0; i < k.length / 3; i++) { const u = Math.floor(i / (C + 1)) + (i % (C + 1)); const w = u % 3 ? q : r; k.set([w.r, w.g, w.b], i * 3); }
      g.setAttribute('color', new T.BufferAttribute(k, 3));
      hilo = new T.Mesh(g, mate());
      hilo.castShadow = false;
      hilo.receiveShadow = true;
      hilo.frustumCulled = false;
      N = n;
      g.setDrawRange(0, 0);
      G.add(hilo);
      b.visible = false;
      return [o, b, hilo];
    },
    rueda(p, rumbo, d, r, k) { o.visible = true; o.position.copy(p); o.scale.setScalar(r); rodando(o, rumbo, d, r); hilo.geometry.setDrawRange(0, Math.floor(k * N) * C * 6); },
    /** El botón da sus últimas vueltas y se acuesta; después el hilo se va para arriba, de una. */
    remata(w, p, y, mira) {
      o.visible = false;
      b.visible = true;
      const F = 2.3, k = tope(w / F), echa = mezcla(0.15, PI / 2, k ** 1.6), a = mira + 7 * (1 - k) ** 2;
      b.scale.setScalar(1.5);
      b.rotation.set(0, 0, 0);
      b.rotateY(a).rotateX(PI / 2 - echa + (k < 1 ? 0.06 * sin(w * 19) * (1 - k) : 0)).rotateY(w * 3 * (1 - k));
      b.position.set(p.x, y + 1.29 * cos(echa) + 0.16, p.z);
      const u = tope((w - 3.4) / 3.0), t = u * u * u;
      hilo.visible = t < 0.999;
      hilo.geometry.setDrawRange(0, Math.floor((1 - t) * N) * C * 6);
    },
    quita() { o.visible = b.visible = false; if (hilo) hilo.visible = false; },
  };
}
