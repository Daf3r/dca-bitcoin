// 774 · Los estudios 05, 06 y 10 a la escala del libro. Solo se usan para fotografiar las capas rígidas.
// Una unidad es un metro, +Y arriba y +Z hacia el frente. El punto de apoyo de cada objeto está en y = 0.
import * as T from 'three';

const paleta = {
  nogal: '#713f2d',
  cacao: '#442b26',
  miel: '#dc9045',
  canela: '#aa592f',
  crema: '#ffedbd',
  laton: '#da9535',
  oro: '#ffd579',
  cobre: '#bf7033',
  rojo: '#d3433a',
  noche: '#202d56',
  agua: '#2d9797',
  menta: '#89dad0',
  lago: '#115466',
  junco: '#6b983e',
  lima: '#b3cf60',
  rosa: '#db677d',
  lino: '#f8d9a7',
  blanco: '#fffaf0',
  verde: '#2a735d',
};
const tau = Math.PI * 2,
  PI = Math.PI;
function taller(nombre) {
  const root = new T.Group();
  root.name = nombre;
  const V = (p) => new T.Vector3(...p);
  const materias = new Map();
  const mat = (c, metal = 0) => {
    if (c?.isMaterial) return c;
    const color = paleta[c] || c;
    const key = [color, metal].join('/');
    if (!materias.has(key)) {
      const m = new T.MeshStandardMaterial({ color, metalness: metal, roughness: metal ? 0.37 : 0.74 });
      m.name = String(c).replace('#', 'tono-') + (metal ? ' satinado' : '');
      materias.set(key, m);
    }
    return materias.get(key);
  };
  const oro = mat('oro', 0.45),
    bronce = mat('laton', 0.5),
    cobre = mat('cobre', 0.36);
  function pon(h, n, p, o, r) {
    h.name = n;
    h.position.fromArray(p || [0, 0, 0]);
    if (r) h.rotation.set(...r);
    (o || root).add(h);
    return h;
  }
  const grupo = (n, p, o, r) => pon(new T.Group(), n, p, o, r);
  const forma = (n, g, c, p, o, r) => {
    const m = new T.Mesh(g, mat(c));
    m.castShadow = m.receiveShadow = true;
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
    const ge = new T.ExtrudeGeometry(path, { steps: 1, depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b * 0.77, bevelThickness: b, bevelSegments: 1, curveSegments: 3 });
    ge.translate(0, 0, -d / 2 + b);
    ge.clearGroups();
    return forma(n, ge, c, p, o, r);
  }
  function tabla(n, p, t, c, o, r, radio = 0.035) {
    // El bisel de ExtrudeGeometry crece hacia fuera. La medida pedida incluye ese canto.
    const [w, h, d] = t,
      v = Math.min(radio, w * 0.33, h * 0.33),
      b = Math.min(v * 0.57, d * 0.4);
    const x = w / 2 - b * 0.77,
      y = h / 2 - b * 0.77;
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
  function puntada(n, a, b, r, c, o) {
    return palo(n, a, b, r, c, o, r, 5);
  }
  return { root, oro, bronce, cobre, grupo, bola, caja, palo, disco, aro, hilo, placa, tabla, estrella, pie, puntada };
}
// Quitar los triángulos degenerados de los polos antes de exportar y normalizar cada cara.
function depurar(o) {
  o.traverse((h) => {
    if (!h.isMesh) return;
    const g = h.geometry,
      ps = g.attributes.position,
      ix = g.index?.array;
    const nx = ix ? ix.length : ps.count;
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      n = [];
    for (let i = 0; i < nx; i += 3) {
      const u = ix ? ix[i] : i,
        v = ix ? ix[i + 1] : i + 1,
        w = ix ? ix[i + 2] : i + 2;
      a.fromBufferAttribute(ps, u);
      b.fromBufferAttribute(ps, v);
      c.fromBufferAttribute(ps, w);
      if (b.sub(a).cross(c.sub(a)).lengthSq() > 1e-19) n.push(u, v, w);
    }
    if (n.length !== nx) {
      g.setIndex(n);
      g.clearGroups();
    }
    g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    g.normalizeNormals();
    const nor = g.attributes.normal;
    for (let i = 0; i < nor.count; i++) {
      if (a.fromBufferAttribute(nor, i).lengthSq() < 0.01) nor.setXYZ(i, 0, 1, 0);
    }
  });
  o.updateMatrixWorld(true);
  return o;
}

// Dos guías paralelas permiten guardar una página entera tras la otra, incluida la flor.
// La cámara sigue la normal del papel. Las dos caras se proyectan en el mismo lugar al cerrar.
function herbario(seca) {
  const { root, oro, bronce, grupo, bola, palo, hilo, tabla, estrella, pie, puntada } = taller('05 · Herbario del Diario');
  const base = grupo('Atril de nogal'),
    inclinacion = 0.19,
    alto = 1.283;
  pie('Base', [0, 0.086, 0], [3.2, 0.172, 0.87], 'nogal', base);
  pie('Canto', [0, 0.174, 0], [3.14, 0.04, 0.848], 'miel', base);
  const carriles = grupo('Correderas', [0, alto, 0], base, [-inclinacion, 0, 0]);
  const coral = '#d94a50',
    tinta = '#214266';
  const hojas = [];
  for (const s of [-1, 1]) {
    const delante = seca ? s === 1 : s === -1,
      z = delante ? 0.18 : -0.18;
    cajaCarril(z);
    const hoja = grupo(s < 0 ? 'Izote' : 'Maquilishuat', [0, alto, 0], root, [-inclinacion, 0, 0]);
    hojas.push(hoja);
    const g = grupo('Papel cosido', [-s * 0.749, 0, z], hoja);
    tabla('Cubierta', [s * 0.749, 0, -0.05], [1.501, 1.969, 0.083], 'lago', g, null, 0.064);
    tabla('Filo de las hojas', [s * 0.728, 0, 0.019], [1.459, 1.871, 0.071], 'lino', g, null, 0.032);
    tabla('Página', [s * 0.726, 0, 0.066], [1.443, 1.854, 0.024], '#f5dfad', g, null, 0.026);
    for (let j = 0; j < 4; j++)
      palo('Línea del papel', [s * 1.47, -0.846, -0.006 + j * 0.016], [s * 1.47, 0.846, -0.006 + j * 0.016], 0.003, j % 2 ? 'miel' : 'blanco', g, 0.003, 4);
    for (let a of [-1, 1]) {
      puntada('Marco', [s * 0.145, a * 0.814, 0.082], [s * 1.313, a * 0.814, 0.082], 0.006, tinta, g);
      puntada('Margen', [s * (0.722 + 0.591 * a), -0.8, 0.082], [s * (0.722 + 0.591 * a), 0.8, 0.082], 0.006, tinta, g);
      for (let b of [-1, 1]) estrella('Esquina', [s * (0.721 + b * 0.581), a * 0.799, 0.087], 0.046, 'canela', g, null, 0.47, 4, 0.012);
    }
    const n = grupo('Tallo', [s * 0.717, -0.048, 0.081], g);
    const foliolo = (x, y, r, w, h, c, z = 0.025) => bola('Hoja prensada', [x, y, z], [w, h, 0.035], c, n, [0, 0, r], 12, 5);
    hilo(
      'Vara',
      [
        [0.132, -0.611, 0.011],
        [0.002, -0.271, 0.011],
        [-0.017, 0.023, 0.011],
        [0, 0.471, 0.011],
        [0, 0.661, 0.011],
      ],
      0.019,
      'verde',
      n,
      12
    );
    for (const a of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        foliolo(a * 0.152, -0.337 + j * 0.243 + a * 0.058, -a * 0.921, 0.076, 0.209, j % 2 ? 'junco' : 'verde');
        palo('Nervio', [0.003, -0.448 + j * 0.217 + a * 0.051, 0.046], [a * 0.253, -0.248 + j * 0.235 + a * 0.049, 0.038], 0.005, 'lima', n, 0.004, 5);
      }
    }
    if (s === 1) {
      for (const [x, y, r] of [
        [-0.196, 0.317, 0.13],
        [0.194, 0.29, 0.141],
        [0.036, 0.529, 0.161],
        [0.041, 0.194, 0.119],
      ]) {
        const flor = grupo('Flor rosada', [x, y, 0.072], n);
        palo('Ramita', [-x, -0.145, -0.05], [0, 0, 0], 0.01, 'junco', flor, 0.008, 6);
        for (let j = 0; j < 5; j++) {
          const a = (j * tau) / 5;
          bola('Pétalo', [Math.sin(a) * r * 0.57, Math.cos(a) * r * 0.57, 0], [r * 0.425, r * 0.609, 0.026], j % 2 ? coral : 'rosa', flor, [0, 0, -a], 10, 5);
        }
        bola('Polen', [0, 0, 0.015], [0.041, 0.041, 0.028], oro, flor, null, 8, 4);
      }
    } else {
      for (let j = 0; j < 4; j++)
        for (const a of [-1, 1]) {
          const x = a * (0.247 - 0.059 * j),
            y = j * 0.15 + 0.102 + (a > 0 ? 0.057 : 0);
          palo('Brote', [0, y + 0.032, 0.017], [x, y, 0.054], 0.01, 'junco', n, 0.007, 6);
          const f = grupo('Campanilla del izote', [x, y, 0.067], n, [0, 0, a * 0.24]);
          for (const i of [-1, 0, 1])
            bola('Pétalo', [i * 0.047, -0.052, 0.011 * (1 - Math.abs(i))], [0.043, 0.079, 0.022], i ? '#fffef0' : '#ffe9c9', f, [0, 0, i * 0.43], 9, 5);
          bola('Estambre', [0, -0.103, 0.022], [0.014, 0.053, 0.015], bronce, f);
        }
    }
    for (let j = 0; j < 2; j++) {
      tabla('Cinta de papel', [0.011 + j * 0.119, -0.314 - j * 0.243, 0.027], [0.233, 0.066, 0.033], j ? 'miel' : 'menta', n, [0, 0, -0.076 + j * 0.164], 0.006);
    }
    tabla('Marcapáginas', [s * 0.08, -0.033, 0.098], [0.074, 1.926, 0.023], 'rojo', g, null, 0.008);
    estrella('Pespunte', [s * 0.08, -0.884, 0.12], 0.033, 'crema', g, null, 0.51, 4, 0.012);
  }
  function cajaCarril(z) {
    tabla('Guía forrada', [0, -1.0165, z - 0.05], [3.14, 0.064, 0.118], 'lago', carriles, null, 0.013);
    for (const x of [-1.41, 0, 1.41]) {
      const y = alto - 1.038 * Math.cos(inclinacion) + (z - 0.05) * Math.sin(inclinacion);
      const fondo = 1.038 * Math.sin(inclinacion) + (z - 0.05) * Math.cos(inclinacion);
      palo('Pie de la guía', [x, 0.19, fondo], [x, y, fondo], 0.031, bronce, base, 0.031, 12);
    }
  }
  return {
    root,
    capas: [base, ...hojas],
    mueven: [
      [hojas[0], -0.765, 0],
      [hojas[1], 0.765, 0],
    ],
    an: 3.4,
    al: 2.45,
    altura: 1.14,
    inclinacion,
    giro: 0,
    px: 408,
  };
}

function traslado(entre, derecha) {
  const { root, oro, bronce, cobre, grupo, palo, disco, aro, placa, tabla, estrella, pie, puntada } = taller('06 · Del bolsillo a la caja');
  const base = grupo('Vía entre los dos destinos'),
    anil = '#273c62',
    cara = '#e6af57';
  pie('Base de roble', [0, 0.0855, 0], [3.252, 0.171, 1.129], 'nogal', base);
  pie('Línea de latón', [0, 0.173, 0], [3.183, 0.038, 1.115], bronce, base);
  pie('Tapa', [0, 0.24, 0], [3.101, 0.113, 1.085], 'lago', base);
  for (const l of [-1, 1]) {
    pie('Podio', [l * 1.101, 0.337, 0], [0.794, 0.09, 0.917], 'canela', base);
    palo('Carril', [-0.712, 0.341, 0.175 * l], [0.712, 0.341, 0.175 * l], 0.028, oro, base, 0.028, 10);
  }
  for (let j = -2; j <= 2; j++) pie('Traviesa', [0.291 * j, 0.324, 0], [0.067, 0.056, 0.552], 'miel', base);
  function cartera(x, azul = false) {
    const bolsillo = grupo(azul ? 'Bolsillo azul' : 'Bolsillo de cuero', [x, 0.377, 0], base);
    tabla('Dorso', [0, 0.422, -0.102], [0.677, 0.826, 0.232], azul ? 'lago' : 'canela', bolsillo, null, 0.075);
    tabla('Bolsillo', [0, 0.343, 0.077], [0.689, 0.676, 0.183], azul ? 'agua' : 'miel', bolsillo, null, 0.049);
    for (let s of [-1, 1])
      for (let j = 0; j < 6; j++) puntada('Costura', [s * 0.297, 0.109 + 0.087 * j, 0.17], [s * 0.297, 0.152 + 0.087 * j, 0.17], 0.009, 'crema', bolsillo);
    for (let j = 0; j < 6; j++) puntada('Costura', [-0.271 + 0.095 * j, 0.068, 0.17], [-0.221 + 0.095 * j, 0.068, 0.17], 0.009, 'crema', bolsillo);
    for (let j = 0; j < 2; j++) tabla('Forro', [0, 0.79 - j * 0.092, 0.015 + j * 0.048], [0.527, 0.25, 0.048], j ? 'crema' : 'agua', bolsillo, [0, 0, -0.109 + 0.172 * j]);
    tabla('Correa', [0.184, 0.397, 0.211], [0.373, 0.171, 0.076], azul ? anil : 'cacao', bolsillo, null, 0.034);
    disco('Broche', [0.064, 0.396, 0.267], 0.051, 0.043, oro, bolsillo, 16, [PI / 2, 0, 0]);
  }
  cartera(-1.105);
  if (entre) cartera(1.105, true);
  else {
    const cajaF = grupo('Caja cerrada', [1.095, 0.369, 0], base);
    tabla('Cuerpo', [0, 0.44, -0.03], [0.734, 0.854, 0.597], anil, cajaF, null, 0.073);
    tabla('Puerta', [0, 0.445, 0.294], [0.62, 0.715, 0.087], 'agua', cajaF, null, 0.046);
    for (const x of [-0.252, 0.252]) for (const y of [0.151, 0.737]) disco('Remache', [x, y, 0.346], 0.021, 0.034, oro, cajaF, 9, [PI / 2, 0, 0]);
    for (const y of [0.244, 0.632]) palo('Bisagra', [-0.31, y - 0.071, 0.299], [-0.31, y + 0.071, 0.299], 0.033, cobre, cajaF, 0.033, 9);
    disco('Plato del dial', [0, 0.438, 0.349], 0.216, 0.053, anil, cajaF, 24, [PI / 2, 0, 0]);
    aro('Cerco del dial', [0, 0.438, 0.384], 0.159, 0.012, oro, cajaF);
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12;
      tabla('Índice', [0.18 * Math.cos(a), 0.438 + 0.18 * Math.sin(a), 0.382], [0.032, 0.011, 0.011], 'crema', cajaF, [0, 0, a], 0.002);
    }
    disco('Pomo', [0, 0.438, 0.398], 0.089, 0.102, bronce, cajaF, 12, [PI / 2, 0, 0]);
    tabla('Ceja', [0, 0.5, 0.45], [0.019, 0.048, 0.019], 'crema', cajaF);
  }
  // El carril de diez caras apoya sobre una cara plana y la rueda de doce sobre su vértice inferior.
  const carro = grupo(derecha ? 'Carro hacia la derecha' : 'Carro hacia la izquierda', [0, 0.341 + 0.028 * Math.cos(PI / 10) + 0.062 - 0.011, 0]);
  for (const x of [-0.185, 0.185])
    for (const z of [-0.178, 0.178]) {
      disco('Rueda', [x, 0.011, z], 0.062, 0.037, 'noche', carro, 12, [PI / 2, 0, 0]);
      disco('Eje', [x, 0.011, z + Math.sign(z) * 0.019], 0.026, 0.012, oro, carro, 9, [PI / 2, 0, 0]);
    }
  pie('Plataforma', [0, 0.1, 0], [0.538, 0.048, 0.476], 'lino', carro);
  disco('Ficha', [0, 0.373, -0.047], 0.276, 0.074, bronce, carro, 28, [PI / 2, 0, 0]);
  aro('Canto', [0, 0.373, -0.005], 0.226, 0.019, oro, carro, [0, 0, 0], 28, 6);
  estrella('Sello', [0, 0.373, -0.005], 0.166, 'crema', carro, null, 0.52, 6, 0.027);
  palo('Pie de la flecha', [0, 0.108, 0.228], [0, 0.28, 0.228], 0.021, bronce, carro);
  const giro = derecha ? null : [0, 0, PI];
  placa(
    'Borde de la flecha',
    [0, 0.318, 0.229],
    [
      [-0.446, -0.083],
      [0.09, -0.083],
      [0.09, -0.194],
      [0.466, 0],
      [0.09, 0.194],
      [0.09, 0.083],
      [-0.446, 0.083],
    ],
    0.062,
    'blanco',
    carro,
    giro,
    0.008
  );
  placa(
    'Sentido del traslado',
    [0, 0.318, 0.274],
    [
      [-0.428, -0.061],
      [0.11, -0.061],
      [0.11, -0.159],
      [0.421, 0],
      [0.11, 0.159],
      [0.11, 0.061],
      [-0.428, 0.061],
    ],
    0.03,
    '#c74724',
    carro,
    giro,
    0.008
  );
  // Las dos varillas y sus cuatro soportes se desplazan con el carro.
  // El lateral dorado de cada rueda conserva el tamaño y el eje originales.
  for (const x of [-0.185, 0.185]) {
    palo('Varilla de las ruedas', [x, 0.011, -0.192], [x, 0.011, 0.192], 0.012, bronce, carro, 0.012, 10);
    for (const z of [-0.141, 0.141]) tabla('Soporte de eje', [x, 0.041, z], [0.048, 0.084, 0.02], anil, carro, null, 0.008);
  }
  // Los dos ejes se apoyan en los carriles. Al invertir la flecha queda fija la base.
  const dx = derecha ? 0.14 : -0.14;
  carro.position.x = -dx;
  return { root, capas: [base, carro], mueven: [[carro, 2 * dx, 0]], an: 3.5, al: 1.575, altura: 0.653, inclinacion: 0.16, giro: 0, px: 420 };
}

function teatro() {
  const { root, oro, bronce, grupo, caja, palo, disco, hilo, placa, tabla, pie } = taller('10 · Entre las páginas');
  const base = grupo('Guardas del libro'),
    t = '#173952',
    az = '#20687c',
    menta = '#86c9b1',
    verde = '#2c7861',
    crema = '#ffebae',
    sol = '#ffca67',
    rojo = '#e06140';
  pie('Cubierta inferior', [0, 0.0525, 0], [3.74, 0.105, 2.79], t, base);
  pie('Papel', [0, 0.152, 0], [3.64, 0.113, 2.72], 'lino', base);
  pie('Página recién abierta', [0, 0.216, 0], [3.69, 0.034, 2.77], crema, base);
  const fondo = grupo('Plano 4 · cielo y sol', [0, 0.264, -0.33]);
  tabla('Cubierta de atrás', [0, 1.08, -0.043], [3.234, 2.149, 0.104], t, fondo, null, 0.075);
  tabla('Papel del cielo', [0, 1.017, 0.016], [3.076, 1.972, 0.035], '#97d9d6', fondo, null, 0.064);
  disco('Sol', [-0.422, 1.337, 0.05], 0.479, 0.045, sol, fondo, 36, [PI / 2, 0, 0]);
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15;
    placa(
      'Rayo',
      [-0.422 + 0.555 * Math.sin(a), 1.337 + 0.555 * Math.cos(a), 0.04],
      [
        [-0.026, 0],
        [0, 0.08],
        [0.026, 0],
        [0, -0.036],
      ],
      0.022,
      crema,
      fondo,
      [0, 0, -a]
    );
  }
  for (const [x, y, s] of [
    [-0.953, 1.14, 0.74],
    [0.828, 1.576, 0.96],
    [0.378, 1.338, 0.67],
  ]) {
    const g = grupo('Nube de papel', [x, y, 0.081], fondo);
    g.scale.setScalar(s);
    palo('Respaldo', [0, 0, -0.088], [0, 0, 0], 0.062, 'lino', g, 0.062, 8);
    for (const [a, r] of [
      [-0.189, 0.119],
      [0, 0.166],
      [0.147, 0.088],
    ])
      disco('Rizo', [a, 0, 0], r, 0.027, 'blanco', g, 14, [PI / 2, 0, 0]);
    tabla('Base de nube', [-0.039, -0.055, 0], [0.554, 0.122, 0.027], 'blanco', g, null, 0.044);
  }
  const montaña = grupo('Plano 3 · la cumbre', [0, 0.264, -0.11]);
  placa(
    'Volcán lejano',
    [0, 0, -0.041],
    [
      [-1.48, 0],
      [-1.48, 0.692],
      [-1.13, 1.134],
      [-0.655, 0.802],
      [-0.47, 1.025],
      [0.087, 0.652],
      [0.941, 1.14],
      [1.21, 0.826],
      [1.51, 0.915],
      [1.51, 0],
    ],
    0.057,
    menta,
    montaña
  );
  placa(
    'Volcán',
    [0, 0, 0.003],
    [
      [-1.49, 0],
      [-1.48, 0.402],
      [-0.813, 0.657],
      [-0.52, 0.767],
      [0.012, 1.341],
      [0.262, 1.685],
      [0.461, 1.471],
      [0.615, 1.223],
      [0.941, 0.845],
      [1.287, 0.774],
      [1.497, 0.633],
      [1.497, 0],
    ],
    0.054,
    az,
    montaña
  );
  placa(
    'Cumbre luminosa',
    [0, 0, 0.045],
    [
      [-0.084, 1.227],
      [0.016, 1.346],
      [0.262, 1.684],
      [0.461, 1.471],
      [0.61, 1.231],
      [0.413, 1.326],
      [0.315, 1.203],
      [0.222, 1.358],
      [0.153, 1.295],
      [0.082, 1.388],
    ],
    0.031,
    'blanco',
    montaña
  );
  palo('Asta', [0.265, 1.622, 0.018], [0.265, 1.972, 0.018], 0.017, 'nogal', montaña, 0.017, 7);
  placa(
    'Marca de tela',
    [0.27, 1.961, 0.019],
    [
      [0, 0],
      [0.271, -0.023],
      [0.194, -0.091],
      [0.271, -0.168],
      [0, -0.134],
    ],
    0.032,
    rojo,
    montaña
  );
  const cerca = grupo('Plano 2 · pueblo', [0, 0.264, 0.11]);
  placa(
    'Ladera',
    [0, 0, 0],
    [
      [-1.505, 0],
      [-1.505, 0.891],
      [-1.181, 0.762],
      [-0.668, 0.833],
      [-0.164, 0.648],
      [0.298, 0.754],
      [0.792, 0.579],
      [1.175, 0.674],
      [1.505, 0.902],
      [1.505, 0],
    ],
    0.064,
    verde,
    cerca
  );
  for (const [x, y, s] of [
    [-0.724, 0.81, 0.985],
    [-1.099, 0.732, 0.689],
    [0.796, 0.58, 1.116],
    [1.172, 0.628, 0.772],
  ]) {
    const g = grupo('Casita', [x, y, 0.041], cerca);
    g.scale.setScalar(s);
    tabla('Pared', [0, 0.108, 0], [0.267, 0.277, 0.047], crema, g, null, 0.005);
    placa(
      'Tejado',
      [0, 0.226, 0.009],
      [
        [-0.189, 0],
        [0, 0.171],
        [0.189, 0],
      ],
      0.061,
      rojo,
      g
    );
    tabla('Puerta', [0.061, 0.059, 0.029], [0.065, 0.151, 0.019], t, g, null, 0.007);
    caja('Ventana', [-0.061, 0.115, 0.029], [0.059, 0.067, 0.019], az, g);
  }
  const f = grupo('Plano 1 · la orilla', [0, 0.264, 0.33]);
  placa(
    'Orilla',
    [0, 0, 0],
    [
      [-1.517, 0],
      [-1.517, 0.505],
      [-1.142, 0.463],
      [-0.605, 0.294],
      [-0.015, 0.341],
      [0.691, 0.236],
      [1.084, 0.471],
      [1.519, 0.546],
      [1.519, 0],
    ],
    0.051,
    t,
    f
  );
  for (const [x, y, s] of [
    [-1.201, 0.422, 1.12],
    [-0.942, 0.363, 0.804],
    [0.937, 0.371, 1.082],
    [1.32, 0.446, 0.738],
  ]) {
    const g = grupo('Pino', [x, y, 0.022], f);
    g.scale.setScalar(s);
    caja('Tronco', [0, 0.144, 0], [0.043, 0.316, 0.042], 'canela', g);
    for (let i = 0; i < 3; i++) {
      const r = 0.151 - 0.031 * i;
      placa(
        'Rama',
        [0, 0.181 + i * 0.13, 0.031],
        [
          [0, 0.226],
          [r, 0],
          [-r, 0],
        ],
        0.037,
        i % 2 ? menta : '#469c79',
        g
      );
    }
  }
  const giro = PI / 6,
    inclinacion = Math.asin(0.15 / Math.cos(giro));
  // La proyección de los dos extremos de cada tramo coincide al juntar las hojas.
  for (const [g, pts] of [
    [
      f,
      [
        [0.242, 0.052],
        [0.114, 0.169],
        [-0.251, 0.243],
        [-0.062, 0.275],
      ],
    ],
    [
      cerca,
      [
        [-0.062, 0.275],
        [0.222, 0.441],
        [-0.205, 0.572],
        [-0.082, 0.64],
      ],
    ],
    [
      montaña,
      [
        [-0.082, 0.64],
        [0.236, 0.846],
        [0.056, 1.044],
        [0.274, 1.203],
      ],
    ],
  ]) {
    hilo(
      'Camino de oro',
      pts.map(([x, y]) => [x, y + (0.2 * g.position.z) / Math.cos(inclinacion), 0.043]),
      0.028,
      sol,
      g,
      14,
      5
    );
  }
  const laminas = [fondo, montaña, cerca, f];
  for (const hoja of laminas) hoja.position.x = hoja.position.z * Math.tan(giro);
  for (const lado of [-1, 1]) {
    const x = lado * 1.25;
    caja('Carril de latón', [x, 0.237, 0], [0.077, 0.014, 2.64], oro, base);
    for (const plano of laminas) tabla('Bisagra', [x - plano.position.x, 0, 0], [0.092, 0.04, 0.084], bronce, plano, null, 0.008);
  }
  return { root, capas: [base, ...laminas], mueven: laminas.map((plano, i) => [plano, 0, (i - 1.5) * 0.6]), an: 4.8, al: 3.2, altura: 1.213, inclinacion, giro, px: 432 };
}

export const piezas = {
  '05-herbario-seca': () => herbario(true),
  '05-herbario-lluviosa': () => herbario(false),
  '06-hacia-caja': () => traslado(false, true),
  '06-desde-caja': () => traslado(false, false),
  '06-entre-wallets': () => traslado(true, true),
  '10-entre-las-paginas': teatro,
};
export function construir(id) {
  const o = piezas[id]();
  depurar(o.root);
  o.root.userData = { id, frente: '+Z', arriba: '+Y', unidad: 'metros' };
  const inicios = o.mueven.map(([g]) => g.position.clone());
  o.posar = (t) => {
    o.mueven.forEach(([g, x, z], i) => {
      g.position.copy(inicios[i]);
      g.position.x += x * t;
      g.position.z += z * t;
    });
    o.root.updateMatrixWorld(true);
  };
  return o;
}
