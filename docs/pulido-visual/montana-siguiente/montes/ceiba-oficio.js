// ── El oficio del pueblo de la ceiba (boceto 56). Se cose al final de guiones.js. La abuela teje en el telar del rancho y otro vecino mueve el tinte de la tina grande.
// No hay nadie de más: de lunes a viernes por la mañana (`clases`) y todas las tardes (`trompo`) los dos solo miraban. Las manos mandan: el peine, la lanzadera y la paleta salen de donde están ellas. ──
/** El puesto de cada uno, a la altura de su suelo: [x, z, giro, qué hace, { y }]. */
const enPuesto = (cual, hace) => { const [x, z, ry, y] = PUESTO[cual](); return [x, z, ry, hace, { y }]; };
const AFUERA = new T.Vector3(), ABAJO = new T.Vector3(0, -1, 0);
/** De las medidas del oso (100 de alto) al mundo. */
const alMundo = (s, x, y, z) => AFUERA.set(x, y, z).applyMatrix4(s.obj.matrix);
/** Una patita que toma algo: `d`, hacia dónde van los dedos; `c`, hacia dónde mira la palma. Se guarda una vez y solo se le mueve el sitio. */
const garra = (i, d, c, polo) => ({ en: [0, 0, 0], dedos: [d[0] * (i ? 1 : -1), d[1], d[2]], palma: [c[0] * (i ? 1 : -1), c[1], c[2]], polo, d, c, l: i ? 1 : -1 });
const pone = (g, x, y, z) => { g.en[0] = (x - g.d[0] * 4.6 - g.c[0] * 4.8) * g.l; g.en[1] = y - g.d[1] * 4.6 - g.c[1] * 4.8; g.en[2] = z - g.d[2] * 4.6 - g.c[2] * 4.8; };
const TEJE = [0, 1].map((i) => garra(i, [i ? -0.2 : 0.2, 0, 0.98], [0, -1, 0], [40, 26, 2])), PASADA = 3.8, SEIS = 6 * PASADA, DESCANSA = 4.4, TARIMA = 0.36;
/** Tejer: una mano suelta la lanzadera por delante de los hilos y la otra la recibe; las dos suben al peine, lo jalan hacia abajo y lo devuelven. La cabeza sigue a la lanzadera. Cada seis pasadas levanta la cara y descansa. */
function teje(_u, s, t) {
  const v = ((t % (SEIS + DESCANSA)) + SEIS + DESCANSA) % (SEIS + DESCANSA), para = paso(SEIS, SEIS + 0.8, v) * (1 - paso(SEIS + DESCANSA - 0.8, SEIS + DESCANSA, v)), w = Math.min(v, SEIS - 0.001), k = Math.floor(w / PASADA), u = v >= SEIS ? PASADA : w - k * PASADA, de = k % 2 ? -1 : 1;
  // `coge`, la mano que tira toma impulso; `tira`, suelta; `va`, la lanzadera cruza; `recibe`, la otra cede un poco; `sube`, las dos en el peine; `jala`, lo aprietan.
  const coge = paso(0, 0.34, u) * (1 - paso(0.34, 0.62, u)), tira = paso(0.42, 0.66, u) * (1 - paso(0.8, 1.2, u)), va = paso(0.54, 1.24, u), recibe = paso(1.1, 1.32, u) * (1 - paso(1.4, 1.8, u)), sube = paso(1.5, 2.05, u) * (1 - paso(3.05, 3.65, u)), jala = paso(2.12, 2.4, u) * (1 - paso(2.55, 2.98, u));
  const e = s.obj.scale.x, H = 1.4, regla = mezcla(1.72, 1.34, jala), alto = (mezcla(H, regla, sube) - TARIMA) / e, fondo = (VIVO.fondo + 0.04) / e, orilla = 0.84 / e;
  s.obj.rotation.order = 'YXZ'; s.obj.rotation.x = 0.03 * jala; s.obj.updateMatrix();
  const X = de * (orilla + 2.4 * coge - 4.5 * tira), R = -de * (orilla + 2.2 * recibe - 1.2 * paso(0.4, 0.8, u) * (1 - paso(1.05, 1.25, u)));
  pone(TEJE[de > 0 ? 1 : 0], X, alto, fondo); pone(TEJE[de > 0 ? 0 : 1], R, alto, fondo);
  const { peine: P, lanzadera: L } = VIVO;
  P.position.y = PUESTO.teje()[3] - TARIMA + regla;
  L.position.copy(alMundo(s, mezcla(X, R, va), alto - 1.6 * sube, fondo + 1.4));
  const mira = mezcla(X, R, paso(0.5, 1.3, u)) / orilla;
  return { manos: TEJE, baja: (0.85 - 0.25 * sube) * (1 - para), gira: 0.42 * mira * (1 - 0.75 * sube) * (1 - para) - 0.05 * para, ladea: -0.05 * mira * (1 - para), cielo: 0.12 * para, mece: 0.25 * mira * (1 - para) };
}
const PALO = new T.Vector3(-13, -40, 19).normalize(), TINTE = [0, 1].map((i) => { const q = new T.Vector3(i ? -1 : 1, 0, 0), c = q.addScaledVector(PALO, -q.dot(PALO)).normalize(), d = new T.Vector3().crossVectors(PALO, c); if (d.z < 0) d.negate(); return garra(i, d.toArray(), c.toArray(), [40, 24, i ? 4 : -2]); }), PUNTA = new T.Vector3(), FONDO = new T.Vector3();
/** Mover el tinte: las dos manos en el palo, que da la vuelta a la tina; el cuerpo va con él. Cada medio minuto lo deja quieto y mira a la plaza. */
function tine(_u, s, t) {
  const v = ((t % 29) + 29) % 29, para = paso(22, 23.4, v) * (1 - paso(27.4, 29, v)), a = t * 1.75, r = 1 - para, co = Math.cos(a) * r, se = Math.sin(a) * r, u1 = s.obj.scale.x;
  s.obj.rotation.order = 'YXZ'; s.obj.rotation.x = 0.045 + 0.035 * se; s.obj.rotation.y += 0.07 * co; s.obj.updateMatrix();
  // El palo pasa por las dos manos: arriba apenas se mueve; abajo da la vuelta a la tina.
  PUNTA.set(13 + 3 * co, 51 + 0.8 * se, 25.5 + 2.4 * se); FONDO.set(11.5 * co, 0.42 / u1, 1.62 / u1 + 9 * se);
  const n = FONDO.sub(PUNTA).normalize();
  TINTE.forEach((g, i) => { const l = i ? 7 : 21; pone(g, PUNTA.x + n.x * l, PUNTA.y + n.y * l, PUNTA.z + n.z * l); });
  const P = VIVO.pala; P.quaternion.setFromUnitVectors(ABAJO, n); P.quaternion.premultiply(GIRO.setFromRotationMatrix(MAT.extractRotation(s.obj.matrix))); P.position.copy(alMundo(s, PUNTA.x, PUNTA.y, PUNTA.z));
  return { manos: TINTE, baja: 0.75 * (1 - para), gira: 0.2 * co - 0.1 * para, mece: 0.5 * co, ladea: -0.04 * co, cielo: 0.1 * para };
}
const GIRO = new T.Quaternion(), MAT = new T.Matrix4();
