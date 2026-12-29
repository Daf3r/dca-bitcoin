// (779) El retablo de la plaza. Medidas en metros, frente hacia +Z.
// Una vez modelado se agrupan las piezas que comparten eje, con el
// mismo material y la misma bruma que el resto de los enseres del pueblo.
import * as T from 'three';
import { arma } from './enseres.js';
import { Modelo } from './util.js';

const paleta = {
  nogal: '#713f2d',
  cacao: '#442b26',
  miel: '#dc9045',
  canela: '#aa592f',
  crema: '#ffedbd',
  laton: '#da9535',
  oro: '#ffd579',
  cobre: '#bf7033',
  sombra: '#663631',
  rojo: '#d3433a',
  coral: '#f47754',
  tinta: '#202b41',
  noche: '#202d56',
  azul: '#34549c',
  anil: '#213a7d',
  agua: '#2d9797',
  menta: '#89dad0',
  lago: '#115466',
  junco: '#6b983e',
  lima: '#b3cf60',
  rosa: '#db677d',
  carmin: '#8a2746',
  lino: '#f8d9a7',
  blanco: '#fffaf0',
  rubor: '#f59984',
  ojo: '#251b24',
  verde: '#2a735d',
};
export const tau = Math.PI * 2,
  PI = Math.PI;
export function taller(nombre) {
  const root = new T.Group();
  root.name = nombre;
  const P = paleta,
    V = p => new T.Vector3(...p);

  const mat = c => P[c] || c;
  const oro = mat('oro'),
    bronce = mat('laton'),
    cobre = mat('cobre');

  function pon(h, n, p, o, r) {
    h.name = n;
    h.position.fromArray(p || [0, 0, 0]);
    if (r) h.rotation.set(...r);
    (o || root).add(h);
    return h;
  }
  const grupo = (n, p, o, r) => pon(new T.Group(), n, p, o, r);
  const forma = (n, g, c, p, o, r) => {
    const m = new T.Group();
    m.userData.pieza = { g, color: mat(c) };
    return pon(m, n, p, o, r);
  };
  function bola(n, p, radio, c, o, r, seg = 12, anillos = 7) {
    const h = forma(n, new T.SphereGeometry(1, seg, anillos), c, p, o, r);
    if (Array.isArray(radio)) h.scale.fromArray(radio);
    else h.scale.setScalar(radio);
    return h;
  }
  function caja(n, p, t, c, o, r) {
    return forma(n, new T.BoxGeometry(...t), c, p, o, r);
  }
  function palo(n, a, b, rad, c, o, fin = rad, seg = 10) {
    const ini = V(a),
      dif = V(b).sub(ini),
      long = dif.length();
    if (!long) throw Error(n + ' sin longitud');
    const h = forma(n, new T.CylinderGeometry(fin, rad, long, seg, 1, false), c, ini.addScaledVector(dif, 0.5).toArray(), o);
    h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dif.normalize());
    return h;
  }
  const disco = (n, p, rad, h, c, o, seg = 24, r) => forma(n, new T.CylinderGeometry(rad, rad, h, seg), c, p, o, r);
  const aro = (n, p, rad, tubo, c, o, r = [0, 0, 0], seg = 28, cara = 6) => forma(n, new T.TorusGeometry(rad, tubo, cara, seg), c, p, o, r);
  function hilo(n, pts, rad, c, o, tramos = 10, caras = 5, cierra = false) {
    const path = new T.CatmullRomCurve3(pts.map(V), cierra, 'centripetal');
    const g = new T.TubeGeometry(path, tramos, rad, caras, cierra);
    if (!cierra) {
      const idx = Array.from(g.index.array),
        offset = tramos * (caras + 1);
      for (let i = 1; i < caras - 1; i++) idx.push(0, i + 1, i, offset, offset + i, offset + i + 1);
      g.setIndex(idx);
    }
    return forma(n, g, c, [0, 0, 0], o);
  }
  function placa(n, p, pts, d, c, o, r, b = 0) {
    const path = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
    path.closePath();
    b = Math.min(b, d * 0.45);
    const ge = new T.ExtrudeGeometry(path, {
      steps: 1,
      depth: d - b * 2,
      bevelEnabled: b > 0,
      bevelSize: b * 0.77,
      bevelThickness: b,
      bevelSegments: 1,
      curveSegments: 3,
    });
    ge.translate(0, 0, -d / 2 + b);
    ge.clearGroups();
    return forma(n, ge, c, p, o, r);
  }
  function tabla(n, p, t, c, o, r, radio = 0.035) {
    const [w, h, d] = t;
    const x = w / 2,
      y = h / 2,
      v = Math.min(radio, x * 0.66, y * 0.66),
      b = Math.min(v * 0.57, d * 0.4);
    return placa(
      n,
      p,
      [
        [-x + v, -y],
        [x - v, -y],
        [x, -y + v],
        [x, y - v],
        [x - v, y],
        [-x + v, y],
        [-x, y - v],
        [-x, -y + v],
      ],
      d,
      c,
      o,
      r,
      b
    );
  }
  function torno(n, p, perfil, c, o, seg = 20, r) {
    const g = new T.LatheGeometry(
      perfil.map(([rad, y]) => new T.Vector2(rad, y)),
      seg
    );
    return forma(n, g, c, p, o, r);
  }
  function estrella(n, p, rad, c, o, r, razon = 0.44, puntas = 5, d = 0.03) {
    return placa(
      n,
      p,
      Array.from({ length: puntas * 2 }, (_, i) => {
        const a = (PI * i) / puntas,
          s = i % 2 ? rad * razon : rad;
        return [Math.sin(a) * s, Math.cos(a) * s];
      }),
      d,
      c,
      o,
      r,
      0.002
    );
  }
  const pie = (n, p, t, c, o, r) => tabla(n, p, [t[0], t[2], t[1]], c, o, [PI / 2, 0, r || 0], 0.045);
  return { root, oro, bronce, cobre, grupo, bola, caja, palo, disco, aro, hilo, placa, tabla, torno, estrella, pie };
}

// Los ejes permanecen en el árbol con su centro original. Cada geometría
// se copia una vez al sistema local del eje más próximo (o del cajón).
export function unir(root, ejes) {
  const lotes = new Map();
  function junta(nodo, eje, desde) {
    nodo.updateMatrix();
    const movil = ejes.has(nodo) || nodo === root;
    if (movil) eje = nodo;
    const local = movil ? new T.Matrix4() : desde.clone().multiply(nodo.matrix);
    const p = nodo.userData.pieza;
    if (p) {
      if (!lotes.has(eje)) lotes.set(eje, new Modelo());
      const m = lotes.get(eje);
      m.m.copy(local);
      m.pon(p.g, p.color);
      delete nodo.userData.pieza;
    }
    for (const h of [...nodo.children]) junta(h, eje, local);
    if (!movil && !nodo.children.length) nodo.removeFromParent();
  }
  junta(root, root, new T.Matrix4());
  for (const [eje, m] of lotes) eje.add(arma(m));
  root.traverse(o => o.layers.set(1));
}
