// Las dos canastas. La abertura, el piso y los asientos se miden en las coordenadas que usa el último viaje.
// Quien mira por dentro ve el mismo globo que se veía desde la plaza. La puerta gira con su tramo de pasamanos.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { calidad, oso, pielYLinea } from './osos.js';
import { mezcla, Modelo } from './util.js';
import { cose, tablon, gajos, LONA, ROBLE, SOL, SOGA, LATON, TABLAO } from './casas.js';
import { CAE } from './estacion-cable.js';
import { M } from './paleta.js';
import { fibra, matePuerto } from './veta-puerto.js';

export const ASIENTO = 0.37,
  PUERTA = 0.5,
  PASAMANOS = 0.86,
  FOCO = 0;
export const CABINA = { W: 2.88, D: 2.88, y0: -CAE + 0.12, y1: -CAE + 1.14, y2: 1.05 };
const { y0, y1 } = CABINA;
export const ROLDANA = y0 - 0.34;
const RADIO = 1.44,
  CORTE = Math.asin(PUERTA / RADIO),
  GOZNE = RADIO * Math.cos(CORTE);
const HIERRO = '#354154',
  MIMBRE = '#c98f56',
  ANILLO = '#855238',
  TRIGO = '#e2bb83';

const aro = (m, r, grueso, y, c, n = 24) => m.pon(new T.TorusGeometry(r, grueso, 6, n).rotateX(Math.PI / 2), c, { y });

/** Tramo de cestería entre dos meridianos. Cerrado por dentro, con las varillas y su canto enrollado. */
function panel(m, desde, hasta, borde, n) {
  const perfil = [
    [1.13, 0.065],
    [1.18, 0.07],
    [1.22, 0.18],
    [1.32, 0.57],
    [1.42, 0.99],
    [1.35, 0.995],
    [1.27, 0.6],
    [1.13, 0.16],
    [1.13, 0.065],
  ].map(([r, y]) => new T.Vector2(r, y + y0));
  const g = new T.LatheGeometry(perfil, n, desde, hasta - desde);
  m.pon(g, ['#a66b41', '#e4b978']);
  // El tejido de la puerta llega a la vara donde empieza el panel, incluso al abrirse.
  cose(m, g, M.mimbre, (desde + CORTE) / (2 * Math.PI), (hasta + CORTE) / (2 * Math.PI));
  for (const [f, grosor, c] of [
    [0.18, 0.036, TABLAO],
    [0.43, 0.038, MIMBRE],
    [0.68, 0.036, MIMBRE],
    [0.87, 0.065, borde],
    [1, 0.105, ROBLE],
  ]) {
    const r = mezcla(1.18, RADIO, f);
    m.pon(new T.TorusGeometry(r, grosor, 6, n, hasta - desde).rotateX(-Math.PI / 2).rotateY(desde - Math.PI / 2), c, { y: mezcla(y0, y1, f) });
  }
  for (let i = 0; i <= n; i += 2) {
    const a = mezcla(desde, hasta, i / n),
      x = Math.sin(a),
      z = Math.cos(a);
    m.tubo(
      [
        [1.18 * x, y0 + 0.11, 1.18 * z],
        [1.426 * x, y1, 1.426 * z],
      ],
      i && i < n ? 0.019 : 0.04,
      TRIGO,
      { n: 4, tramos: 1, tapas: false },
    );
  }
}

/** Dos bancos, sin cerrar el paso entre ambas filas y la puerta. */
function interior(m, conPuerta, roja) {
  m.cil(1.2, 1.2, 0.14, ROBLE, { y: y0, n: 24 });
  const inicio = m.partes.length;
  m.cil(1.135, 1.15, 0.07, TRIGO, { y: y0 + 0.095, n: 24 });
  fibra(m, M.tablas, inicio);
  for (const s of [-1, 1]) {
    // En el último viaje los tres llevan además los taburetes bajos que añade ultimo-viaje.js.
    const ancha = roja && !conPuerta,
      x = s * (conPuerta ? 0.989 : ancha ? 0.597 : 0.88),
      ancho = conPuerta ? 0.218 : ancha ? 0.67 : 0.39;
    for (const z of [-0.045, 0.44]) m.caja(ancho * 0.79, 0.18, 0.13, TABLAO, { x, y: y0 + 0.215, z });
    for (const l of [-1, 1])
      tablon(m, l + 1, ancho * 0.485, 0.076, 0.77, l < 0 ? TRIGO : '#ce965c', { x: x + l * ancho * 0.25, y: y0 + ASIENTO - 0.038, z: 0.205 });
    for (const z of [-0.1, 0.51]) m.cil(0.021, 0.021, 0.009, LATON, { x, y: y0 + ASIENTO, z, n: 6 });
    if (ancha) {
      // Barra interior para los dos oseznos. Queda por debajo del pasamanos del cestón.
      m.cil(0.035, 0.035, 0.69, LATON, { x, y: y0 + 0.799, z: 0.793, rz: Math.PI / 2, n: 8 });
      for (const k of [0.307, 0.891]) {
        const d = Math.sqrt(1.345 ** 2 - k * k) - 0.793;
        m.cil(0.033, 0.033, d, ROBLE, { x: s * k, y: y0 + 0.799, z: 0.793 + d / 2, rx: Math.PI / 2, n: 6 });
      }
    }
    // El asidero queda a la altura de las patitas de quien se asoma desde la ventana.
    m.cil(0.032, 0.032, 0.85, LATON, { x: s * 0.978, y: y0 + PASAMANOS, z: -0.405, rx: Math.PI / 2, n: 10 });
    for (const z of [-0.8, -0.06]) {
      const largo = Math.sqrt(1.35 ** 2 - z * z) - 0.978;
      m.cil(0.042, 0.042, largo, ANILLO, { x: s * (0.978 + largo / 2), y: y0 + PASAMANOS, z, rz: Math.PI / 2, n: 7 });
    }
  }
  if (roja && !conPuerta) {
    m.caja(0.77, 0.17, 0.34, TABLAO, { y: y0 + 0.212, x: -0.067, z: -0.641 });
    tablon(m, 3, 0.88, 0.076, 0.56, TRIGO, { y: y0 + ASIENTO - 0.038, x: -0.067, z: -0.641 });
  }
}

/** El lastre se cuelga por parejas a cada lado, fuera del barrido de la puerta. */
function sacos(m) {
  for (const s of [-1, 1])
    for (const a of [0.685, 1.23, 2.28])
      m.en({ y: y1, ry: s * a }, () => {
        const g = new T.LatheGeometry(
          [
            [0, -0.71],
            [0.158, -0.69],
            [0.205, -0.57],
            [0.19, -0.34],
            [0.052, -0.186],
            [0.092, -0.117],
            [0, -0.12],
          ].map(([r, y]) => new T.Vector2(r, y)),
          m.redondo(8),
        );
        // El costado del saco se corta de la misma lona. La altura del tejido llega solo al nudo.
        const { position, uv } = g.attributes;
        for (let j = 0; j < uv.count; j++) uv.setY(j, (position.getY(j) + 0.71) / 3.6);
        m.pon(g, ['#bea77d', '#f4e5b8'], { z: 1.478 });
        cose(m, g);
        m.cil(0.068, 0.068, 0.058, ROBLE, { y: -0.186, z: 1.478, n: 7 });
        m.tubo(
          [
            [0, -0.18, 1.48],
            [0, -0.025, 1.55],
            [0, 0.112, 1.45],
            [0, -0.038, 1.33],
            [0, -0.23, 1.285],
          ],
          0.026,
          SOGA,
          { n: 4, tramos: 9 },
        );
      });
}

function quemador(m, v) {
  // Bastidor, válvula, serpentín de cobre y la doble llama que ilumina la falda del globo.
  aro(m, 0.86, 0.05, 0.1, ROBLE, 18);
  m.cil(0.305, 0.255, 0.204, HIERRO, { y: 0.31, n: 14 }).cil(0.35, 0.34, 0.062, LATON, { y: 0.43, n: 14 });
  for (const y of [0.472, 0.524, 0.576]) aro(m, 0.262, 0.034, y, '#b97548', 12);
  for (let i = 0; i < 4; i++)
    m.en({ ry: (i * Math.PI) / 2 }, () => {
      m.tubo(
        [
          [0.86, 0.1, 0],
          [0.3, 0.293, 0],
          [0.313, 0.61, 0],
        ],
        0.038,
        HIERRO,
        { n: 5, tramos: 4 },
      );
    });
  m.cil(0.058, 0.058, 0.17, LATON, { x: 0.365, y: 0.32, rz: Math.PI / 2, n: 7 });
  m.pon(new T.TorusGeometry(0.091, 0.023, 5, 10), '#c64237', { x: 0.452, y: 0.32, ry: Math.PI / 2 });
  v.torno(
    [
      [0, 0.52],
      [0.192, 0.59],
      [0.229, 0.79],
      [0.126, 1.02],
      [0, 1.214],
    ],
    ['#ffe57d', '#fff1d5'],
    { n: 9 },
  );
  v.cil(0.205, 0.135, 0.091, '#a5e3ff', { y: 0.599, n: 10 });
}

/** El cabo guía entra longitudinalmente por la roldana, debajo del piso. */
function aparejo(m, v, tonos, borde) {
  const secciones = [
    [0.62, 1.15],
    [1.3, 2.1],
    [1.95, 3.2],
    [2.26, 4.3],
    [2.2, 5.2],
    [1.75, 6.15],
    [0.95, 6.8],
    [0, 7],
  ];
  gajos(m, secciones, 8, tonos, 0, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    const puntos = secciones.map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]);
    for (let j = 1; j < puntos.length; j++) m.tubo([puntos[j - 1], puntos[j]], 0.013, TRIGO, { tramos: 1, n: 4, tapas: false });
  }
  aro(m, 0.64, 0.086, 1.12, borde, 16);
  // Los cuatro cabos quedan apartados del frente y de las caras. El aro inferior une el quemador a los cabos.
  for (const a of [0.25, Math.PI - 0.25, Math.PI + 1.218, -1.218]) {
    const r = (d, y) => [Math.cos(a) * d, y, Math.sin(a) * d];
    m.tubo([r(1.4, y1), r(0.86, 0.1), r(0.62, 1.15)], 0.043, SOGA, { n: 5, tramos: 5, tapas: false });
  }
  quemador(m, v);
  m.pon(new T.TorusGeometry(0.19, 0.057, 6, 12), LATON, { y: ROLDANA });
  for (const l of [-1, 1])
    m.tubo(
      [
        [l * 0.78, y0 - 0.045, 0],
        [l * 0.114, ROLDANA + 0.137, 0],
      ],
      0.065,
      HIERRO,
      { n: 6, tramos: 1 },
    );
}

/** El agarre del borde: las patitas encima del aro, por delante. `h`: a qué alto le queda el aro, en las medidas del oso. */
const AL_BORDE = (h) => ({ en: [15, h, 30], dedos: [-0.12, -0.28, 1], palma: [0, -1, -0.25], polo: [38, 28, 2] });
/** Un oso quieto y de una pieza, como `estatua`, pero con el gesto puesto: la piel y su contorno, en sus medidas de siempre. */
function posado(quien, gesto, ...prendas) {
  // Esta pose solo se mira desde fuera. Al entrar, en-cabina.js pone el oso animado con todo su detalle.
  // La variante de ropa vacía guarda un molde aparte y no cambia ni el traje ni el molde de la familia.
  const detalle = calidad.detalle;
  let o;
  try {
    calidad.detalle = Math.min(0.35, detalle);
    o = oso(`${quien}~`, { alto: 100 });
  } finally {
    calidad.detalle = detalle;
  }
  const v = new T.Vector3(),
    pieles = [],
    lineas = [],
    [PIEL] = pielYLinea();
  for (const p of prendas) o.viste(...p);
  o.anima(0.4, gesto);
  o.obj.updateMatrixWorld(true);
  o.obj.traverse((h) => {
    if (!h.isSkinnedMesh || !h.visible) return;
    const g = h.geometry.clone(),
      p = g.attributes.position,
      n = g.attributes.normal,
      N = new T.Matrix4(),
      si = h.geometry.attributes.skinIndex,
      sw = h.geometry.attributes.skinWeight,
      q = new T.Vector3();
    h.skeleton.update();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(h.geometry.attributes.position, i);
      h.applyBoneTransform(i, v);
      p.setXYZ(i, v.x, v.y, v.z);
      if (!n) continue;
      q.set(0, 0, 0);
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k);
        if (w)
          q.addScaledVector(
            v
              .fromBufferAttribute(h.geometry.attributes.normal, i)
              .transformDirection(N.multiplyMatrices(h.skeleton.bones[si.getComponent(i, k)].matrixWorld, h.skeleton.boneInverses[si.getComponent(i, k)])),
            w,
          );
      }
      q.normalize();
      n.setXYZ(i, q.x, q.y, q.z);
    }
    for (const k of ['skinIndex', 'skinWeight']) g.deleteAttribute(k);
    (h.material === PIEL ? pieles : lineas).push(g);
  });
  return [mergeGeometries(pieles), mergeGeometries(lineas)];
}

/** Las dos mallas de los viajeros se pueden quitar al embarcar o al cambiar de turno sin rehacer la canasta. */
export function pasajeros(quienes, alza = ASIENTO) {
  const K = 0.018,
    pieles = [],
    lineas = [],
    [piel, linea] = pielYLinea();
  for (const [x, z, alto, ry, tono] of quienes) {
    const u = alto / 100,
      k = u / K,
      viene = typeof tono === 'string';
    const matriz = new T.Matrix4()
      .makeRotationY(ry)
      .scale(new T.Vector3(k, k, k))
      .setPosition(x / K, (y0 + alza) / K, z / K);
    const mano = { capas: [[AL_BORDE((y1 + 0.077 - y0 - alza) / u), 1]] };
    const [p, c] = viene
      ? posado(tono, { saluda: 0.74, brazo: 1 })
      : posado('chiquitin', z > 0 ? { manos: [mano, mano] } : { saluda: 1, brazo: 1 }, ...(tono?.length ? [['bufanda', ...tono]] : []));
    pieles.push(p.applyMatrix4(matriz));
    lineas.push(c.applyMatrix4(matriz));
  }
  const grupo = new T.Mesh(mergeGeometries(pieles), piel);
  const borde = new T.Mesh(mergeGeometries(lineas), linea);
  grupo.scale.setScalar(K);
  borde.scale.setScalar(K);
  // A más de 32 metros, con los osos pequeños, el filete negro mide menos de un píxel.
  const contorno = new T.LOD();
  contorno.addLevel(borde, 0).addLevel(new T.Group(), 32, 0.08);
  return [grupo, contorno];
}

export function cabina(color, oscuro, quienes, hueca = false, alza = ASIENTO, puerta = 0) {
  const g = new T.Group(),
    m = new Modelo(),
    v = new Modelo();
  const tonos = [color, color === '#3fa9a5' ? SOL : LONA];
  interior(m, puerta, quienes.length === 3);
  panel(m, CORTE, 2 * Math.PI - CORTE, oscuro, 24);
  const hoja = puerta ? new Modelo() : m;
  panel(hoja, -CORTE, CORTE, oscuro, 4);
  hoja.cil(0.044, 0.044, 0.15, LATON, { x: PUERTA - 0.129, y: y1 - 0.172, z: GOZNE, rx: Math.PI / 2, n: 8 });
  for (const s of [-1, 1]) {
    for (const a of [0, 0.16]) m.caja(0.076, y1 - y0, 0.08, ROBLE, { x: s * PUERTA, y: (y0 + y1) / 2, z: GOZNE - 0.049 - a / 2, rx: a });
    for (const y of [y0 + 0.284, y0 + 0.78]) {
      m.caja(0.087, 0.072, 0.247, ROBLE, { x: s * PUERTA, y, z: GOZNE - 0.106 });
      if (s < 0) m.cil(0.045, 0.045, 0.154, LATON, { x: -PUERTA, y, z: GOZNE, n: 8 });
    }
  }
  sacos(m);
  aparejo(m, v, tonos, oscuro);
  // El último viaje maneja el piloto como segundo hijo de la canasta. Su llama y la tela se dibujan juntas.
  const llama = new T.Object3D();
  llama.name = 'Piloto del quemador';
  llama.position.y = CABINA.y2 - 0.3;
  fibra(v, M.fuego, 0);
  m.partes.push(...v.partes);
  const uPiloto = {
    get value() {
      return llama.visible ? 1 : 0;
    },
  };
  const material = matePuerto(
    { side: T.DoubleSide, uniforms: { uPiloto } },
    {
      cabezaV: 'uniform float uPiloto; varying float vGlobo;',
      vertice: `vGlobo = uPiloto * step(1.1,position.y) * mix(1.,.35,smoothstep(1.5,6.5,position.y));
      if (hueso == ${M.fuego + 1}.) transformed *= uPiloto;`,
      cabeza: 'varying float vGlobo;',
      brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.1,.74,.44)*uNoche*uFaroles*vGlobo;',
    },
  );
  const cuerpo = new T.Mesh(m.geometria(2.7), material);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = !hueca;
  g.add(cuerpo, llama);
  if (quienes.length) g.add(...pasajeros(quienes, alza));
  if (puerta) {
    const h = new T.Mesh(hoja.geometria().translate(PUERTA, 0, -GOZNE), material);
    g.userData.hoja = h;
    h.position.set(-PUERTA, 0, GOZNE);
    h.castShadow = true;
    g.add(h);
  }
  g.rotation.order = 'YXZ';
  return g;
}
