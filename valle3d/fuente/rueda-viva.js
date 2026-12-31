// (803) Lo que se escapa cuesta abajo, en el valle: una bola de nieve de la cumbre. Rueda, crece mientras hay nieve, se le pegan ramitas, y al pie del camino se deshace… y queda un osito de nieve.
// Cada mapa echa a rodar lo suyo (reino/, remiendo/), con las mismas manos: `radio`, `rueda`, `remata` y `quita`.
import * as T from 'three';
import { arma } from './enseres.js';
import { rodando } from './rueda-comun.js';
import { mezcla, Modelo, paso, ruido, semilla } from './util.js';

const { sin, cos, PI, abs } = Math;

export function rueda() {
  const G = new T.Group(), m = new Modelo(), az = semilla(31), bulto = (x, y, z) => 1 + 0.10 * (ruido(x * 2.3 + 9, y * 2.3 + z * 2.1) - 0.5) + 0.05 * (ruido(x * 6 + z * 4, y * 6 + 3) - 0.5);
  const b = new T.IcosahedronGeometry(1, 5), p = b.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = bulto(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  // Lisa de lejos: la luz de cada punto es la de una esfera, y los bultos los da la silueta.
  { const N = b.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); N.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l); } }
  // Un surco de nieve apretada y lo que recoge por el camino: así se ve que rueda.
  m.pon(b, (x, y, z) => { const s = ruido(x * 3.1 + 4, y * 3.1 + z * 2.7), k = abs(sin(Math.atan2(y, z) * 1.5 + x * 2.2)); return s > 0.72 ? '#c9dcf0' : k < 0.13 ? '#d5e4f3' : '#f7fbff'; });
  for (let i = 0; i < 15; i++) {
    const a = az() * 2 * PI, c = az() * 2 - 1, s = Math.sqrt(1 - c * c), n = [cos(a) * s, c, sin(a) * s], t = [n[1], -n[0], n[2] * 0.4], l = 0.14 + 0.12 * az();
    if (i % 3) m.tubo([-1, 0, 1].map((k) => n.map((v, j) => v * (1.0 + 0.03 * (1 - k * k)) + t[j] * l * k)), 0.028, i % 2 ? '#7a5230' : '#5c7a3a', { n: 5, tramos: 4 });
    else m.esfera(0.09, i % 2 ? '#c8502e' : '#d98a2e', { x: n[0] * 0.99, y: n[1] * 0.99, z: n[2] * 0.99, sx: 1, sy: 0.7, sz: 1, n: 8 });
  }
  const bola = arma(m);
  G.add(bola);
  let oso = null;
  const nieve = () => {
    const h = new Modelo(), N = ['#dfeaf6', '#fbfdff'], negro = '#2b2f3a';
    h.esfera(1.42, N, { y: 1.12, sy: 0.86, n: 26 }).esfera(1.02, N, { y: 2.75, n: 26 });
    for (const x of [-1, 1]) {
      h.esfera(0.36, N, { x: 0.72 * x, y: 3.52, n: 16 }).esfera(0.2, '#c3d6ea', { x: 0.72 * x, y: 3.52, z: 0.24, n: 12 });
      h.esfera(0.105, negro, { x: 0.36 * x, y: 2.94, z: 0.92, n: 10 }).esfera(0.13, '#f3b7b0', { x: 0.62 * x, y: 2.62, z: 0.80, sz: 0.4, n: 10 });
      h.esfera(0.5, N, { x: 0.68 * x, y: 0.42, z: 1.0, n: 16 });
    }
    h.esfera(0.38, N, { y: 2.56, z: 0.86, sz: 0.7, n: 16 }).esfera(0.13, negro, { y: 2.68, z: 1.13, sx: 1.25, n: 10 });
    h.tubo([[-0.17, 2.46, 1.1], [0, 2.4, 1.13], [0.17, 2.46, 1.1]], 0.03, negro, { n: 5, tramos: 6 });
    h.torno([[0.8, -0.16], [1.0, -0.1], [1.04, 0.04], [0.9, 0.16], [0.74, 0.12]], '#d8433a', { y: 2.0, n: 26 });
    // Lo que cuelga de la bufanda se acuesta sobre la panza, tramo por tramo.
    const panza = (x, y) => Math.sqrt(1.42 ** 2 - x * x - ((y - 1.12) / 0.86) ** 2);
    for (let i = 0; i < 7; i++) { const y = 1.9 - 0.15 * i, x = 0.42 + 0.03 * i, z = panza(x, y); h.en({ x, y, z: z + 0.045, rx: -Math.atan2((y - 1.12) / 0.74, z), ry: Math.atan2(x, z) }, () => (i === 5 ? h.bloque(0.45, 0.13, 0.16, '#fff4de') : h.bloque(0.44, 0.2, 0.13, '#d8433a'))); }
    for (const y of [1.5, 1.14, 0.78]) h.esfera(0.1, negro, { y, z: panza(0, y), n: 10 });
    // Los bracitos, con dos ramitas: el derecho va arriba, que está saludando.
    for (const [x, d] of [[1, 0.35], [-1, -0.35]]) h.tubo([[1.15 * x, 1.5, 0.2], [1.75 * x, 1.6 + d, 0.35], [2.2 * x, 1.75 + 2 * d, 0.4]], (t) => 0.075 - 0.03 * t, '#7a5230', { n: 6, tramos: 8 }).tubo([[1.95 * x, 1.68 + 1.5 * d, 0.38], [2.3 * x, 1.62 + 1.4 * d, 0.5]], 0.032, '#7a5230', { n: 5, tramos: 3 });
    return arma(h);
  };
  return {
    piso: 0.2, grupo: G, polvo: '#f4faff', salta: 0.9, texto: 'nieve',
    /** El radio según lo andado, de 0 a 1. */
    radio: (k) => mezcla(1.35, 2.35, paso(0, 0.42, k)),
    alista() { oso ??= nieve(); oso.visible = false; if (!oso.parent) G.add(oso); return [bola, oso]; },
    rueda(p, rumbo, d, r) { bola.visible = true; bola.position.copy(p); bola.scale.setScalar(r); rodando(bola, rumbo, d, r); },
    /** Lo que pasa al llegar: `w`, segundos desde que se paró en `p`, con el suelo en `y`. Devuelve si en este instante estalla. */
    remata(w, p, y, mira) {
      // Se encoge un poco, como quien toma aire, y se abre.
      const antes = w < 0.55, u = w - 0.55;
      bola.visible = antes;
      if (antes) { const k = 1 - 0.16 * sin((w / 0.55) * PI) ** 2, r = 2.35; bola.scale.set(r * (2 - k), r * k, r * (2 - k)); bola.position.set(p.x, y + r * k, p.z); }
      oso.visible = !antes;
      const e = 1 - Math.exp(-5.2 * u) * cos(9.5 * u), S = 1.24; // llega y rebota
      oso.scale.set(S * mezcla(1.25, 1, e) * Math.min(1, u * 9 + 0.2), S * Math.max(0.05, e), S * mezcla(1.25, 1, e) * Math.min(1, u * 9 + 0.2));
      oso.position.set(p.x, y - 0.12, p.z);
      oso.rotation.set(0, mira + 0.10 * sin(u * 2.1) * paso(1, 2, u), 0.05 * sin(u * 4.2) * paso(1, 1.8, u) * (1 - paso(4.4, 5.6, u)));
    },
    quita() { bola.visible = false; if (oso) oso.visible = false; },
  };
}
