// (803) Lo que se escapa cuesta abajo, en el reino: el queso de la despensa. Rueda de canto por toda la calzada, al llegar baila como una moneda, se acuesta… y de la cuña que le falta sale quien iba adentro.
import * as T from 'three';
import { arma } from './enseres.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI } = Math, R = 2.3, GRUESO = 1.4, CUNA = 0.62;
/** El queso: su eje es la y, acostado. Le falta una cuña, y tiene su corteza roja y sus hoyos. */
function queso() {
  const m = new Modelo(), az = semilla(12), n = 64, a0 = CUNA / 2, a1 = 2 * PI - CUNA / 2, P = [], C = [];
  const pone = (l, tono) => { for (const q of l) P.push(...q); for (let i = 0; i < l.length; i++) C.push(tono); };
  const pt = (a, r, y) => [r * cos(a), y, r * sin(a)], h = GRUESO / 2, b = 0.12;
  for (let i = 0; i < n; i++) {
    const a = mezcla(a0, a1, i / n), d = mezcla(a0, a1, (i + 1) / n), capa = [[0, h], [R - b, h], [R, h - b], [R, -h + b], [R - b, -h], [0, -h]];
    for (let j = 0; j < capa.length - 1; j++) {
      const [r0, y0] = capa[j], [r1, y1] = capa[j + 1], A = pt(a, r0, y0), B = pt(d, r0, y0), D = pt(a, r1, y1), E = pt(d, r1, y1), tono = j === 0 || j === 4 ? '#ffd266' : '#d8472f';
      pone([A, B, E], tono);
      pone([A, E, D], tono);
    }
  }
  for (const [a, s] of [[a0, 1], [a1, -1]]) {
    const A = pt(a, 0, h), B = pt(a, R, h - 0.05), D = pt(a, R, -h + 0.05), E = pt(a, 0, -h), t = '#ffe28c';
    pone(s > 0 ? [A, B, D] : [A, D, B], t);
    pone(s > 0 ? [A, D, E] : [A, E, D], t);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => C[i]);
  // Los hoyos de las dos caras y el sello de la despensa: tres puntas, de oro.
  for (const y of [h, -h]) {
    for (let i = 0; i < 9; i++) { const a = mezcla(a0 + 0.3, a1 - 0.3, (i + az() * 0.6) / 9), r = 0.7 + 1.2 * az(), k = 0.14 + 0.15 * az(); m.cil(k, k, 0.02, '#e0a63a', { x: r * cos(a), y: y * 1.006, z: r * sin(a), n: 14 }); }
  }
  for (let i = 0; i < 3; i++) { const a = PI * (0.55 + 0.45 * i); m.en({ ry: -a }, () => m.bloque(0.05, 0.56, 0.7, '#ffd98a', { x: R + 0.005 })); }
  return arma(m);
}
/** La ratoncita de la despensa: gris perla, con su pañoleta. */
function raton() {
  const m = new Modelo(), gris = ['#b9b4c2', '#dcd8e2'], negro = '#2b2536';
  m.esfera(0.42, gris, { y: 0.36, sy: 1.05, n: 18 }).esfera(0.36, gris, { y: 0.98, z: 0.05, n: 18 }).esfera(0.2, gris, { y: 0.9, z: 0.34, sz: 1.2, n: 14 }).esfera(0.065, '#e98a94', { y: 0.95, z: 0.58, n: 10 });
  for (const x of [-1, 1]) m.esfera(0.24, gris, { x: 0.29 * x, y: 1.3, sz: 0.4, n: 16 }).esfera(0.16, '#f2b9bd', { x: 0.29 * x, y: 1.3, z: 0.07, sz: 0.3, n: 14 }).esfera(0.055, negro, { x: 0.14 * x, y: 1.06, z: 0.36, n: 8 }).esfera(0.11, gris, { x: 0.2 * x, y: 0.5, z: 0.4, n: 10 });
  m.torno([[0.3, -0.06], [0.38, -0.02], [0.36, 0.06], [0.27, 0.07]], '#5b3a9c', { y: 0.7, n: 18 }).tubo([[0, 0.12, -0.36], [0.3, 0.06, -0.62], [0.12, 0.26, -0.86]], (t) => 0.055 - 0.03 * t, '#e3a3ab', { n: 6, tramos: 12 });
  return arma(m);
}
export function rueda() {
  const G = new T.Group(), q = queso(), eje = new T.Group(), de = new T.Vector3(), a = new T.Quaternion(), b = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  let r = null, giro = 0, va = 0;
  eje.add(q);
  G.add(eje);
  /** Con su canto en el suelo: `rumbo`, hacia dónde mira; `echa`, cuánto se acuesta (0, de pie; un cuarto de vuelta, tumbado); `rod`, lo rodado. */
  const pon = (p, y, rumbo, echa, rod) => {
    // De pie, el eje del queso va de lado: se gira sobre z y después se rueda.
    eje.quaternion.setFromAxisAngle(Y, rumbo).multiply(a.setFromAxisAngle(Z, PI / 2 - echa)).multiply(b.setFromAxisAngle(Y, rod));
    const alto = R * cos(echa) + (GRUESO / 2) * sin(echa);
    eje.position.set(p.x, y + alto, p.z).add(de.set(-1, 0, 0).applyAxisAngle(Y, rumbo).multiplyScalar(R * sin(echa) * 0.5));
  };
  return {
    piso: 0.36, grupo: G, polvo: '#ffe3a0', salta: 0.75, texto: 'queso',
    radio: () => R,
    alista() { r ??= raton(); r.visible = false; if (!r.parent) G.add(r); return [q, r]; },
    rueda(p, rumbo, d) { eje.visible = true; giro -= d / R; va = rumbo; pon(p, p.y - R, rumbo, 0.10 * sin(giro * 0.35), giro); },
    remata(w, p, y, mira) {
      // Baila: la vuelta es cada vez más rápida y más baja, como una moneda, y se acuesta con la cuña hacia quien mira.
      const F = 3.1, k = tope(w / F), echa = w < F ? mezcla(0.1, PI / 2 - 0.02, k ** 1.7) - 0.05 * sin(w * 17) * (1 - k) * k : PI / 2, fin = mira - PI / 2, vueltas = fin + (va - fin + 4 * PI) * (1 - k) ** 2;
      eje.visible = true;
      pon(p, y, vueltas, echa, mezcla(giro % (2 * PI), 0, paso(0.2, 0.95, k)));
      const u = w - F - 0.35;
      r.visible = u > 0;
      if (u > 0) {
        const e = 1 - Math.exp(-4.6 * u) * cos(8 * u);
        r.scale.setScalar(2.1 * tope(e, 0.02, 1.2));
        // Sale por arriba del queso, que está medio radio atrás, y se sienta justo detrás de la cuña.
        const atras = R * 0.5 + 0.62;
        r.position.set(p.x - atras * sin(mira), y + mezcla(-0.2, GRUESO + 0.12, tope(e, 0, 1.12)), p.z - atras * cos(mira));
        r.rotation.set(0, mira + 0.55 * sin(u * 1.5) * paso(0.7, 1.2, u) * (1 - paso(4, 4.8, u)), 0);
      }
    },
    quita() { eje.visible = false; if (r) r.visible = false; },
  };
}
