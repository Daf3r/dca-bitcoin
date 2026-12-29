// (776) Objetos del prado en metros. Las franjas siguen la curva del aro,
// las asas salen de la trama y las dos alas comparten el eje del cuerpo.
import * as T from 'three';
const { sin, cos, PI } = Math,
  v = (...x) => new T.Vector3(...x);
function taller(m) {
  function suma(g, tono, x = 0, y = 0, z = 0, rz = 0, rx = 0, ry = 0) {
    g.rotateX(rx).rotateZ(rz).rotateY(ry);
    m.pon(g, tono, { x, y, z });
  }
  function bola(c, x, y, z, a, b, d, rz = 0, rx = 0, ry = 0) {
    suma(new T.SphereGeometry(1, 12, 8).scale(a, b, d), c, x, y, z, rz, rx, ry);
  }
  function palo(a, b, r, c, p = r) {
    const A = v(...a),
      d = v(...b).sub(A),
      centro = A.addScaledVector(d, 0.5);
    suma(
      new T.CylinderGeometry(p, r, d.length(), 9).applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize())),
      c,
      centro.x,
      centro.y,
      centro.z
    );
  }
  return { suma, bola, palo };
}
const cielo = '#24999e',
  sol = '#ffb41f',
  coral = '#e4553b',
  lino = '#fff1cb',
  caoba = '#773d25';
export function pintaAro(m) {
  const o = taller(m);
  const R = 1.52,
    franjas = 20;
  for (let n = 0; n < franjas; n++)
    o.suma(new T.TorusGeometry(R, 0.094, 12, 14, (2 * PI) / franjas), [coral, lino, sol, cielo][n % 4], 0, 0, 0, (2 * PI * n) / franjas);
  for (const i of [-1, 1]) {
    o.palo([i * R, -1.5, 0], [i * R, -0.1, 0], 0.073, cielo);
    o.bola(sol, i * R, -0.12, 0, 0.146, 0.15, 0.15);
    o.bola(coral, i * R, -1.52, 0, 0.31, 0.125, 0.59);
    o.palo([i * R, -1.45, 0], [i * R, -1.22, 0], 0.13, sol, 0.083);
  }
}
export function picnic(m) {
  const o = taller(m);
  const madera = '#b56926',
    r = 0.555;
  o.suma(new T.CylinderGeometry(r, 0.417, 0.45, 30), madera, 0, -0.16, 0);
  for (let n = 0; n < 8; n++)
    o.suma(new T.TorusGeometry(0.425 + n * 0.018, 0.034, 7, 30), n % 2 ? '#db863c' : '#f1b561', 0, -0.359 + n * 0.058, 0, 0, PI / 2);
  for (let n = 0; n < 18; n++) {
    let a = (n * PI) / 9;
    o.palo([0.43 * cos(a), -0.355, 0.43 * sin(a)], [0.566 * cos(a), 0.035, 0.566 * sin(a)], 0.017, madera);
  }
  o.bola(lino, 0, 0.09, 0, 0.55, 0.084, 0.55);
  for (let i = -2; i <= 2; i++) o.bola(i % 2 ? lino : coral, 0.103 * i, 0.02, 0.55 - 0.011 * i * i, 0.059, 0.177, 0.027, -i * 0.04, 0, i * 0.2);
  for (const i of [-1, 1]) {
    const a = [
      [0.42, 0.015, -0.28],
      [0.56, 0.165, -0.22],
      [0.717, 0.23, -0.155],
      [0.717, 0.23, 0.155],
      [0.56, 0.165, 0.22],
      [0.42, 0.015, 0.28],
    ].map(([x, y, z]) => v(i * x, y, z));
    o.suma(new T.TubeGeometry(new T.CatmullRomCurve3(a), 36, 0.034, 8, false), caoba);
    o.bola(i === 1 ? '#df4930' : '#f8af15', 0.227 * i, 0.215, 0.133, 0.18, 0.165, 0.17);
    o.palo([i * 0.227, 0.35, 0.13], [i * 0.19, 0.442, 0.144], 0.016, caoba);
    o.bola('#4b9347', 0.235 * i, 0.403, 0.134, 0.091, 0.037, 0.042, i * 0.38);
  }
  o.bola('#e9902f', 0, 0.225, -0.185, 0.198, 0.196, 0.383, -0.55, 0.14, 1.38);
  for (let i = -1; i <= 1; i++) o.bola('#ffeaa8', 0.124 * i, 0.418 + 0.062 * i, -0.202, 0.027, 0.018, 0.092, -0.4, 0.1, 0.38);
}
export function mariposa(pieza) {
  const cuerpo = pieza(m => {
    const c = taller(m);
    c.bola('#362334', 0, 0.013, 0, 0.036, 0.131, 0.048);
    c.bola('#522d32', 0, 0.135, 0, 0.049, 0.052, 0.045);
    for (const l of [-1, 1]) {
      c.palo([0, 0.155, 0], [0.075 * l, 0.234, 0], 0.007, caoba);
      c.bola(sol, 0.075 * l, 0.234, 0, 0.014, 0.014, 0.014);
    }
  });
  const alas = [-1, 1].map(l =>
    pieza(m => {
      const o = taller(m);
      for (const [x, y, sx, sy, ang, tinte] of [
        [0.122, -0.061, 0.122, 0.094, 0.13, '#ff8a28'],
        [0.168, 0.118, 0.181, 0.116, 0.73, '#ffb31a'],
      ]) {
        o.bola('#543047', l * x, y, 0, sx, sy, 0.026, l * ang);
        o.bola(tinte, l * (x - 0.012), y, 0.001, sx * 0.824, sy * 0.793, 0.03, l * ang);
      }
      o.bola('#e64b27', l * 0.17, 0.108, 0, 0.097, 0.063, 0.032, l * 0.76);
      for (let [x, y, r] of [
        [0.235, 0.192, 0.031],
        [0.115, -0.065, 0.039],
        [0.208, -0.086, 0.016],
      ])
        o.bola(lino, x * l, y, 0, r, r, 0.035);
    })
  );
  cuerpo.name = 'Mariposa';
  alas[0].name = 'Ala izquierda';
  alas[1].name = 'Ala derecha';
  return [cuerpo, ...alas];
}
