// La B pulida. Un letrero bajito plantado en el claro del prado, de la altura de un oso: arriba, dos tablas fijas con la hora y el precio; abajo, una
// larga que se da la vuelta para decir lo demás. El cartero viene a pie desde donde esté en la plaza, cuelga su carta en el gancho del poste, saluda y
// se vuelve. Un modelo y dos pieles: lo que cambia de un mapa a otro está en PIEL y en nada más.
import * as T from 'three';
import { hoja } from './animales.js';
import { conGente, entre, gira as voltea, mapa, paseo, ruta, suelo } from './camina.js';
import { brillo, halos } from './camino.js';
import { LAMPARAS, mate } from './materiales.js';
import { hojasMate } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const REINO = MUNDO_TV === 'reino', M = Math, BRICOLAGE = 'Bricolage, "Bricolage reserva", sans-serif';
/** En metros: medio ancho entre postes, y de cada tabla su centro, su ancho, su altura y lo que mide de alto. */
const POSTE = 7.9, HORA = [-4, 7.3, 3.2, 1.8], PRECIO = [3.75, 7.7, 3.2, 1.8], VUELTA = [0, 15.1, 1.27, 1.8];
/** Los claros donde cabe: el de siempre, a la derecha de la plaza; y el otro, para los días en que el primero está ocupado (la fogata). */
export const CLAROS = { a: [-0.9, 123.2], b: [11, 123.2] };
const GANCHO = [-POSTE - 1.12, 2.66, 0.12], CARTA = [1.36, 0.94], FAROL = [-POSTE - 1.12, 4.1, 0.12];
const FIERRO = '#2f3540', CREMA = '#fff3dc', ORO = REINO ? '#e2ad45' : '#ffd27a';

/** La piel de cada mapa. Un mapa nuevo solo escribe la suya: postes, remate, tabla fija y tabla que gira, en las medidas que le dan. */
const PIEL = REINO ? {
  pasto: ['#5f9a58', '#76b06a', '#4f8a55'], flor: '#8f7fd6',
  poste(m, x) {
    const S = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'];
    for (let i = 0; i < 7; i++) m.bloque(0.62 + (i % 2) * 0.05, 0.58, 0.62 + (i % 2) * 0.05, S[(i * 3 + (x > 0 ? 1 : 0)) % 4], { x, y: 0.2 + i * 0.6, r: 0.06 });
    m.bloque(0.86, 0.18, 0.86, S[2], { x, y: 4.3, r: 0.05 }).bloque(0.9, 0.3, 0.9, S[1], { x, y: 0.02, r: 0.07 });
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.bloque(0.26, 0.24, 0.26, S[0], { x: x + a * 0.29, y: 4.48, z: c * 0.29, r: 0.04 });
  },
  remate(m) {
    m.bloque(2 * POSTE - 0.5, 0.2, 0.44, '#c6b999', { y: 4.22, r: 0.05 });
  },
  fija(m, [x, w, y, h]) {
    m.bloque(w, h, 0.3, '#d3c8ac', { x, y, r: 0.09 }).bloque(w - 0.24, h - 0.24, 0.34, '#2c4180', { x, y, r: 0.05 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.esfera(0.06, ORO, { x: x + a * (w / 2 - 0.12), y: y + b * (h / 2 - 0.12), z: 0.15, sz: 0.6, n: 8 });
  },
  /** El pendón: paño azul con su cenefa de oro, entre dos varas. */
  gira(m, w, h) {
    m.bloque(w, h - 0.2, 0.09, '#35539f', { r: 0.03 });
    for (const s of [-1, 1]) {
      m.bloque(w - 0.1, 0.09, 0.12, ORO, { y: s * (h / 2 - 0.22), r: 0.02 }).cil(0.075, 0.075, w + 0.16, '#7a5636', { y: s * (h / 2 - 0.06), rz: M.PI / 2, n: 10 });
      for (const q of [-1, 1]) m.esfera(0.12, ORO, { x: q * (w / 2 + 0.08), y: s * (h / 2 - 0.06), n: 10 });
      m.bloque(0.09, h - 0.34, 0.12, ORO, { x: s * (w / 2 - 0.14), r: 0.02 });
    }
  },
} : {
  pasto: ['#5fa84e', '#76b855', '#8fc25a'], flor: '#ff8fb0',
  poste(m, x) {
    m.bloque(0.5, 4.5, 0.5, ['#4c2e1e', '#7a4b2f'], { x, y: 2.05, r: 0.08 }).bloque(0.66, 0.5, 0.66, '#5b3621', { x, y: 0.08, r: 0.1 });
    for (const y of [0.42, 2.24, 4.02]) m.bloque(0.56, 0.1, 0.56, FIERRO, { x, y, r: 0.02 });
  },
  /** Un tejadillo de las mismas tejas del pueblo. */
  remate(m) {
    const n = 29, w = (2 * POSTE + 1) / n, C = ['#d4603a', '#c9532f', '#dd6f45', '#c24c2c'];
    m.bloque(2 * POSTE + 0.8, 0.14, 0.3, '#5b3621', { y: 4.2, r: 0.04 });
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) m.bloque(w * 0.96, 0.1, 0.5, C[(i * 7 + (s > 0 ? 1 : 3)) % 4], { x: (i - (n - 1) / 2) * w, y: 4.42, z: s * 0.2, rx: s * 0.52, r: 0.045 });
    m.cil(0.09, 0.09, 2 * POSTE + 1.04, '#b9472a', { y: 4.57, rz: M.PI / 2, n: 10 });
  },
  fija(m, [x, w, y, h]) {
    for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.06), h / 3 - 0.015, 0.24, ['#6a4128', '#5f3923', '#6a4128'][i], { x, y: y + h / 2 - (h / 3) * (i + 0.5), r: 0.05 });
    for (const s of [-1, 1]) for (const y1 of [-0.32, 0.32]) m.esfera(0.05, ORO, { x: x + s * (w / 2 - 0.16), y: y + y1 * h, z: 0.13, sz: 0.5, n: 7 });
  },
  gira(m, w, h) {
    for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.06), h / 3 - 0.015, 0.2, ['#744a2d', '#67402a', '#744a2d'][i], { y: h / 2 - (h / 3) * (i + 0.5), r: 0.05 });
    for (const s of [-1, 1]) {
      m.bloque(0.16, h + 0.02, 0.26, '#4c2e1e', { x: s * (w / 2 - 0.26), r: 0.04 });
      for (const y of [-0.32, 0, 0.32]) for (const z of [-0.14, 0.14]) m.esfera(0.045, ORO, { x: s * (w / 2 - 0.26), y: y * h, z, sz: 0.5, n: 7 });
    }
  },
};

/** Las letras de una cara. `escribe(...partes)`: cada parte, [texto, tamaño en metros, peso, color] o 'moneda'; van en fila, centradas, y si no caben, más chicas. */
function letras(w, h, px = 120) {
  const c = Object.assign(document.createElement('canvas'), { width: M.round(w * px), height: M.round(h * px) }), k = c.getContext('2d'), mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const malla = new T.Mesh(new T.PlaneGeometry(w, h), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1., .95, .85), .45 + .5*uNoche);' }));
  malla.renderOrder = 3;
  malla.layers.set(1);
  return {
    malla,
    /** Devuelve cuánto se encogió, de 0 a 1. */
    escribe(...partes) {
      k.clearRect(0, 0, c.width, c.height);
      const aire = 0.3 * px, tam = (q) => (q === 'moneda' ? 1.32 : q[1]) * px, pon = (q, f) => { if (q === 'moneda') return tam(q) * f; k.font = `${q[2]} ${tam(q) * f}px ${BRICOLAGE}`; return k.measureText(q[0]).width; };
      const mide = (f) => partes.reduce((s, q, i) => s + pon(q, f) + (i ? aire * f : 0), 0), f = M.min(1, (c.width * 0.965) / mide(1)), pie = c.height / 2 + 0.355 * M.max(...partes.filter((q) => q !== 'moneda').map(tam)) * f;
      let x = (c.width - mide(f)) / 2;
      for (const q of partes) {
        const an = pon(q, f);
        if (q === 'moneda') {
          const r = an / 2, y = c.height / 2;
          for (const [R, tono] of [[r, '#a86c1c'], [r * 0.93, '#f5bb4b'], [r * 0.76, '#e09a2b']]) { k.fillStyle = tono; k.beginPath(); k.arc(x + r, y, R, 0, 7); k.fill(); }
          k.fillStyle = '#fff4d6';
          k.font = `760 ${r * 1.22}px ${BRICOLAGE}`;
          const b = k.measureText('B').width;
          k.fillText('B', x + r - b / 2, y + r * 0.43);
          for (const s of [-0.14, 0.16]) for (const v of [-0.62, 0.42]) k.fillRect(x + r + s * r - r * 0.05, y + v * r, r * 0.11, r * 0.22);
        } else { k.fillStyle = q[3] ?? CREMA; k.fillText(q[0], x, pie); }
        x += an + aire * f;
      }
      mapa.needsUpdate = true;
      return f;
    },
  };
}
/** El sobre: el borde del color del mapa, la solapa con su pliegue marcado y el lacre. Tiene que entenderse de lejos y en treinta píxeles. */
function sobre(w, h) {
  const m = new Modelo(), pico = (a, y0, y1) => new T.Shape().moveTo(-a, y0).lineTo(a, y0).lineTo(0, y1), BORDE = REINO ? '#35539f' : '#d9752f', PLIEGUE = '#a9835c';
  m.bloque(w, h, 0.1, BORDE, { r: 0.05 }).bloque(w - 0.13, h - 0.13, 0.13, '#fff6e2', { r: 0.03 });
  // Los dobleces de abajo, finos; la solapa, encima y con sombra.
  for (const l of [-1, 1]) m.bloque(0.62, 0.035, 0.02, '#dcc6a0', { x: l * w * 0.27, y: -h * 0.2, z: 0.065, rz: l * -0.62, r: 0.01 });
  m.placa(pico(w / 2 - 0.06, h / 2 - 0.06, -h * 0.17), 0.03, PLIEGUE, { z: 0.06 }).placa(pico(w / 2 - 0.16, h / 2 - 0.06, -h * 0.06), 0.04, '#ffedc8', { z: 0.065 });
  m.cil(0.17, 0.17, 0.06, '#b3261e', { y: -h * 0.1, z: 0.12, rx: M.PI / 2, n: 16 }).cil(0.1, 0.1, 0.07, '#d8463a', { y: -h * 0.1, z: 0.125, rx: M.PI / 2, n: 14 });
  return m.geometria();
}
/** El farolito que cuelga sobre la carta: el vidrio aparte, que se enciende con los del pueblo. */
function farolito() {
  const m = new Modelo(), v = new Modelo(), [x, y, z] = FAROL, F = REINO ? '#8a6a2c' : FIERRO, c = y - 0.56;
  m.cil(0.05, 0.05, 1.3, F, { x: x + 0.52, y, z, rz: M.PI / 2, n: 8 }).cil(0.04, 0.04, 0.72, F, { x: x + 0.78, y: y - 0.3, z, rz: -0.85, n: 6 }).cil(0.025, 0.025, 0.16, F, { x, y: y - 0.08, z, n: 6 });
  m.cil(0.05, 0.36, 0.24, F, { x, y: c + 0.36, z, n: 6 }).cil(0.31, 0.26, 0.09, F, { x, y: c - 0.34, z, n: 6 });
  for (let i = 0; i < 6; i++) m.cil(0.022, 0.022, 0.6, F, { x: x + 0.265 * M.cos((i * M.PI) / 3), y: c, z: z + 0.265 * M.sin((i * M.PI) / 3), n: 4 });
  v.cil(0.245, 0.215, 0.58, '#ffe2a0', { x, y: c, z, n: 10 });
  const marco = new T.Mesh(m.geometria(), mate()), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true, fuerza: 1.25 })), halo = halos([[x, c, z + 0.1, 4.4]], '#ffb04a', 0.7), G = new T.Group();
  marco.castShadow = true;
  G.add(marco, vidrio, halo);
  return G;
}
/** Las matas de pasto y las florecitas que le crecieron al pie. */
function alPie(x0, z0, y0) {
  const m = new Modelo(), az = semilla(41);
  for (let i = 0; i < 34; i++) {
    const poste = i < 14, x = poste ? (i % 2 ? 1 : -1) * (POSTE + (az() - 0.5) * 1.5) : (az() - 0.5) * 2 * (POSTE - 0.6), z = poste ? 0.45 + az() * 0.55 : 1.05 + az() * 0.6, y = altura(x0 + x, z0 + z) - y0 - 0.03, alto = (poste ? 0.62 : 0.4) * (0.75 + az() * 0.5);
    for (let j = 0; j < 5; j++) hoja(m, alto * (0.7 + az() * 0.5), [[0, 0.03], [0.35, 0.055], [1, 0]], 0.02, PIEL.pasto[(i + j) % 3], { x: x + (j - 2) * 0.07, y, z: z + (az() - 0.5) * 0.12, rz: (j - 2) * -0.22, rx: 0.12, lleno: 0.1, n: 5 });
    if (i % 6 === 1) { m.cil(0.02, 0.02, alto * 1.1, '#4f9447', { x: x + 0.1, y: y + alto * 0.5, z, n: 5 }); m.esfera(0.12, PIEL.flor, { x: x + 0.1, y: y + alto * 1.1, z, sy: 0.55, n: 8 }).esfera(0.05, '#ffe9a8', { x: x + 0.1, y: y + alto * 1.1 + 0.06, z: z + 0.03, n: 6 }); }
  }
  const g = new T.Mesh(m.geometria(), hojasMate({ seco: 0.2 }));
  g.castShadow = g.receiveShadow = true;
  return g;
}

/** Con la patita de ese lado, por debajo de la carta: delante del pecho al andar, y al colgarla, a un lado. */
const LLEVA = { en: [18, 26, 37], dedos: [-0.15, 0.25, 0.95], palma: [0, 1, 0.1], polo: [36, 20, 6] }, CUELGA = { en: [47, 46, 23], dedos: [0.45, 0.2, 0.85], palma: [0, 1, 0.05], polo: [40, 24, 0] };

/** Lo que tarda en darse la vuelta para irse, antes del primer paso. */
const VUELVE = 1.05;
export function letreroDelPrado({ e, osos }) {
  const G = new T.Group(), madera = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .66, .36)*uFaroles*.4;' }), m = new Modelo();
  for (const s of [-1, 1]) PIEL.poste(m, s * POSTE);
  PIEL.remate(m);
  PIEL.fija(m, HORA);
  PIEL.fija(m, PRECIO);
  // El eje de la que gira y el gancho de la carta.
  for (const s of [-1, 1]) m.cil(0.07, 0.07, 0.4, FIERRO, { x: s * (POSTE - 0.35), y: VUELTA[2], rz: M.PI / 2, n: 8 });
  m.cil(0.05, 0.05, 1, FIERRO, { x: GANCHO[0] + 0.42, y: GANCHO[1] + 0.1, z: GANCHO[2], rz: M.PI / 2, n: 8 }).tubo([[GANCHO[0] - 0.1, GANCHO[1] + 0.1, GANCHO[2]], [GANCHO[0] - 0.14, GANCHO[1] - 0.02, GANCHO[2]], [GANCHO[0], GANCHO[1] - 0.06, GANCHO[2] + 0.02]], 0.035, FIERRO, { n: 6 });
  const marco = new T.Mesh(m.geometria(), madera), giro = new T.Group(), tabla = new Modelo(), caras = [0, 1].map(() => letras(VUELTA[1] - 0.8, VUELTA[3] - 0.1)), hora = letras(HORA[1] - 0.3, HORA[3] - 0.1), precio = letras(PRECIO[1] - 0.3, PRECIO[3] - 0.1);
  PIEL.gira(tabla, VUELTA[1], VUELTA[3]);
  const tm = new T.Mesh(tabla.geometria(), madera);
  giro.position.set(VUELTA[0], VUELTA[2], 0);
  giro.add(tm, caras[0].malla, caras[1].malla);
  caras[0].malla.position.z = 0.125;
  caras[1].malla.position.z = -0.125;
  caras[1].malla.rotation.x = M.PI; // da la vuelta sobre su eje largo: por detrás va de cabeza y al girar queda derecha
  hora.malla.position.set(HORA[0], HORA[2], REINO ? 0.19 : 0.14);
  precio.malla.position.set(PRECIO[0], PRECIO[2], REINO ? 0.19 : 0.14);
  for (const o of [marco, tm]) o.castShadow = o.receiveShadow = true;
  G.add(marco, giro, hora.malla, precio.malla, farolito());
  const carta = new T.Mesh(sobre(...CARTA), mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*uFaroles*.35;' }));
  carta.castShadow = true;
  carta.visible = false;
  e.add(G, carta);

  let t = 0, cara = 0, viro = null, en = null, pie = null, v = null;
  /** Lo planta en un claro. */
  const planta = (k = 'a') => {
    const [x, z] = CLAROS[k], y = M.min(...[-1, 0, 1].map((s) => altura(x + s * POSTE, z)));
    en = [x, y, z];
    G.position.set(x, y, z);
    if (pie) { G.remove(pie); pie.geometry.dispose(); }
    G.add((pie = alPie(x, z, y)));
    LAMPARAS[14].set(x + FAROL[0] + 0.5, y + 3.3, z + 3.2, 16); // un poco adelante y hacia el centro: que alumbre la cara del cartero, las tablas y el pasto
  };
  planta();
  const gancho = () => new T.Vector3(en[0] + GANCHO[0], en[1] + GANCHO[1] - CARTA[1] / 2, en[2] + GANCHO[2] + 0.12);

  const s = osos.todos.find((q) => q.quien === 'cartero'), ancla = new T.Object3D();
  s.da(1, ancla, LLEVA);
  /** Todo lo de una visita, con el reloj del valle: a qué hora sale, llega, cuelga, saluda y se va. */
  const sale = (alColgar) => {
    const [x, , z] = en, S = [x + GANCHO[0] - 1.86, z + 0.05], de = [s.obj.position.x, s.obj.position.z], gente = osos.todos.filter((q) => q !== s && q.obj.visible && q.obj.position.x < -14 && q.obj.position.z < 116).map((q) => [q.obj.position.x, q.obj.position.z, 2.3]);
    const prado = [[-14.7, 106.5], [-14.2, 110], [-14.1, 114.5], [-13.9, 118.6], S], PUERTA = [-16.3, 104.9], ida = paseo([...ruta(conGente(mapa(), gente), de, PUERTA), ...prado], 2.1);
    v = { T0: t, S, ida, prado, gente, PUERTA, alColgar };
    v.llega = t + 0.7 + ida.dura;
    v.cuelga = v.llega + 1.35; // la suelta en el gancho
    v.va = v.cuelga + 9;
    const p = s.obj.position.clone(), r = s.obj.rotation.y;
    // Se va por delante de la plaza, de lado, hasta salir de la pantalla por la izquierda; y entra por ese lado, otra vez de cara. Así nunca da la
    // espalda ni le tapa la cara a nadie de la plaza. Va a donde lo tenga su guion cuando llegue.
    const FRENTE = [S, [S[0] - 5, 122.6], [-46, 122.4], [-63, 119], [-66, 112]], ENTRA = [-63, 106];
    v.vuelta = ida;
    for (let k = 0; k < 2; k++) {
      s.hace(v.va + VUELVE + v.vuelta.dura + 0.9, s);
      v.vuelta = paseo([...FRENTE, ...ruta(conGente(mapa(), gente), ENTRA, [s.obj.position.x, s.obj.position.z])], 2.1);
    }
    s.obj.position.copy(p);
    s.obj.rotation.y = r;
    // El globero le contesta el saludo al pasar, si está en la plaza y tiene la patita libre: es algo que ya hace en su guion.
    const g = osos.todos.find((q) => q.quien === 'globero');
    if (g?.obj.visible && !g.suple && g.obj.position.z > 94 && g.hace(t, g)?.brazo) {
      const T1 = v.va + VUELVE + 3;
      v.adios = [T1, T1 + 3.4];
      g.suple = (u, q) => {
        const h = q.hace(u, q), k = paso(T1 - 0.6, T1, u) * (1 - paso(T1 + 3.4, T1 + 4.2, u));
        if (u > T1 + 4.3) g.suple = undefined;
        return { ...h, saluda: M.max(h.saluda ?? 0, k), gira: mezcla(h.gira ?? 0, 0.38, k), mece: (h.mece ?? 0) * (1 - k) + 0.6 * k * M.sin(u * 2.4) };
      };
    }
    v.fin = v.va + VUELVE + v.vuelta.dura + 0.9; // llega, y ahí se acomoda
    v.suyo = s.suelto.scale.x;
    v.otras = [11, 12].flatMap((k) => s.huesos[k].children.filter((o) => o.isGroup && o !== ancla.parent)); // lo que su escena le tenga en las manos
    s.suple = visita;
  };
  const camina = ([x, z, ry, d, k]) => { s.obj.position.set(x, suelo(x, z), z); s.obj.rotation.set(0, ry, 0); return { anda: k, zanco: d / 2 }; };
  function visita(u) {
    const h0 = s.hace(u, s), p0 = s.obj.position.clone(), r0 = s.obj.rotation.y, saca = paso(v.T0 + 0.1, v.T0 + 0.9, u), k1 = paso(v.llega + 0.15, v.cuelga - 0.15, u), k2 = paso(v.cuelga + 0.1, v.cuelga + 0.9, u);
    v.lleva = u < v.cuelga ? saca : 0;
    for (const o of v.otras) o.scale.setScalar(M.max(1e-4, 1 - saca + paso(v.fin - 0.8, v.fin, u)));
    s.suelto.scale.setScalar(M.max(1e-4, v.suyo * (1 - saca) + v.suyo * paso(v.fin - 0.8, v.fin, u)));
    if (u >= v.fin) { s.suple = undefined; s.suelto.scale.setScalar(v.suyo); for (const o of v.otras) o.scale.setScalar(1); v = { ...v, acabo: true }; return h0; }
    let h, va = 1;
    const carga = { capas: [[LLEVA, saca * (1 - k2)], [CUELGA, k1 * (1 - k2)]] };
    if (u < v.llega) { h = { ...camina(v.ida.en(u - v.T0 - 0.7)), manos: [null, carga] }; va = paso(v.T0, v.T0 + 0.7, u); } else if (u < v.va) {
      const w = u - v.cuelga, mira = paso(v.llega - 0.1, v.llega + 0.6, u) * (1 - paso(0.7, 1.5, w)), hola = paso(1.5, 2, w) * (1 - paso(4.6, 5.2, w)), lee = paso(5.3, 6.1, w) * (1 - paso(7.6, 8.4, w));
      s.obj.position.set(v.S[0], suelo(...v.S), v.S[1]);
      s.obj.rotation.set(0, mezcla(v.ida.en(v.ida.dura)[2], 0.34, mira) * (1 - 0.6 * hola) + 0.3 * lee, 0);
      h = { manos: [null, k2 < 1 ? carga : null], gira: 0.42 * mira + 0.5 * lee, baja: 0.12 * mira, cielo: 0.12 * hola, saluda: hola, brazo: -1, mece: 0.35 * M.sin(u * 1.7) * (1 - mira) };
    } else {
      const w = u - v.va, k = paso(0, 1.25, w), q = w - VUELVE, hola = v.adios ? paso(v.adios[0] + 0.5, v.adios[0] + 1, u) * (1 - paso(v.adios[1] - 0.6, v.adios[1], u)) : 0;
      h = { ...camina(v.vuelta.en(q)), manos: [null, null] };
      // Mientras pasa por delante va de tres cuartos: el cuerpo un poco y la cara más, hacia quien mira.
      const p = s.obj.position, deLado = p.z > 116 ? paso(-62, -50, p.x) : 0;
      s.obj.rotation.y += 0.42 * deLado;
      if (k < 1) s.obj.rotation.y = voltea(0.34, s.obj.rotation.y, k);
      h.gira = 0.6 * paso(0.2, 1.2, w) * deLado;
      if (hola) h.baja = 0.85 * hola * M.sin((u - v.adios[0]) * 3.4) ** 2; // contesta con la cabeza: de lado, la patita en alto le quedaría delante de la nariz
    }
    if (u > v.fin - 1.3) va = 1 - paso(v.fin - 1.3, v.fin, u);
    if (va < 1) { const p = s.obj.position, r = s.obj.rotation.y; p.lerpVectors(p0, p.clone(), va); s.obj.rotation.y = voltea(r0, r, va); h = entre(h0, h, va); }
    if (u >= v.cuelga && !v.colgo) { v.colgo = true; v.alColgar?.(); }
    return h;
  }
  const mano = new T.Vector3();
  /** Después de mover a los osos: la carta va con la patita, o se queda en el gancho. */
  const despues = () => {
    // La tabla: toma impulso, da media vuelta y se asienta.
    if (viro !== null) {
      const u = (t - viro) / 1.6, k = tope(u), a = k < 0.12 ? -0.06 * M.sin((k / 0.12) * M.PI) : 1 - (1 - paso(0.12, 0.8, k)) - 0.045 * M.sin(tope((k - 0.8) / 0.2) * M.PI * 2) * (1 - tope((k - 0.8) / 0.2));
      giro.rotation.x = (cara ? 0 : M.PI) + a * M.PI;
      if (u >= 1) { viro = null; giro.rotation.x = cara ? M.PI : 0; }
    }
    if (!v) return;
    if (!v.colgo) {
      carta.visible = v.lleva > 0.01;
      ancla.getWorldPosition(mano);
      const k = paso(v.cuelga - 0.6, v.cuelga, t), g = gancho(), ry = s.obj.rotation.y;
      carta.position.set(mano.x, mano.y + CARTA[1] / 2 - 0.06, mano.z).lerp(g, k);
      carta.rotation.set(0, 0.3 * M.sin(ry) * (1 - k), 0.05 * M.sin(t * 6) * (s.obj.position.x === v.S[0] ? 0 : 1) * (1 - k));
      carta.scale.setScalar(M.max(1e-4, v.lleva));
    } else {
      carta.position.copy(gancho());
      carta.rotation.set(0, 0, 0.1 * M.exp(-(t - v.cuelga) * 1.5) * M.sin((t - v.cuelga) * 7));
      carta.scale.setScalar(1);
    }
  };
  const antes = osos.anima;
  osos.anima = (...q) => { t = q[0]; antes(...q); despues(); };

  const TAM = 1.63;
  return {
    /** Lo fijo: la hora con su sufijo, y el precio. */
    fijo(h, suf, p) { return [hora.escribe([h, TAM, 720], [suf, TAM * 0.7, 560]), precio.escribe('moneda', [p, TAM, 720])]; },
    /** Lo que se turna. Con `gira`, la tabla da la vuelta; si no, se cambia en el sitio. Cada parte: [texto, 'n' si es la cifra]. */
    dice(partes, gira = true) {
      const q = partes.map(([x, n]) => [x, TAM * (n ? 1 : 0.84), n ? 720 : 540, n ? CREMA : REINO ? '#dfe6ff' : '#f0dcb8']);
      if (!gira) return caras[cara].escribe(...q);
      const f = caras[1 - cara].escribe(...q);
      cara = 1 - cara;
      viro = t;
      return f;
    },
    visita: sale, planta, grupo: G,
    get estado() { return v && { sale: v.T0, llega: v.llega, cuelga: v.cuelga, va: v.va, fin: v.fin }; },
    get reloj() { return t; },
    ve(si) { G.visible = si; },
  };
}
