// (830) El pueblo de la montaña tortuga: el mismo pueblo, con sus mismas casas en su mismo sitio, hecho de lo que trae el mar. La iglesia con techo de concha, la caseta de los
// salvavidas con el reloj, el quiosco bajo un caparazón, el almendro de playa y las casas de abanico, de palma y de caracol. Toma el lugar de ../pueblo.js; las piezas están en
// casas.js, plaza-mar.js, costa.js, playa-abajo.js y suelo-arena.js. Las puertas, los aleros y los techos se apuntan en las mismas listas que en el valle.
import * as T from 'three';
import { aguaDeFuente } from './agua-de-fuente.js';
import { ALEROS, junta, PISO, PUERTAS, TECHOS, hojasMate as hojasDeTodos, CABLE_CEIBA, PIE_CEIBA } from '../pueblo.js';
import { brillo, halos } from './camino.js';
import { arenal } from './arenal.js';
import { losaDePlaza, orillaDePlaza } from './calle-del-prado.js';
import { casaConcha, casaEntreabierta, casaRancho, casaRespaldo, casaTorre, panaderia } from './casas.js';
import { cercaDeDuna } from './costa.js';
import { escuela, PISO_E } from './escuela.js';
import { mate } from './materiales.js';
import { FAROL_SENDA } from './mundo.js';
import { NERVIOS } from './nervios.js';
import { MAR } from './piezas-mar.js';
import { almendro, banca, bici, concha, farol as farolDeMar, fuente, guirnalda, iglesia, libreria, maceta as macetaDeConcha, puesto, quiosco, torre } from './plaza-mar.js';
import { BANCA, ALERO, FAROL, gancho, TRASERA } from './quiosco.js';
import { arenaDePlaza, CARACOLES, filo } from './suelo-arena.js';
import { altura, camino } from './terreno.js';
import { Modelo, semilla } from './util.js';
import { vidaDePlaya } from './vida-playa.js';

export * from '../pueblo.js';
/** (844) Las hojas de siempre, con su nervio. */
export function hojasMate(op) { return hojasDeTodos({ ...op, mas: NERVIOS }); }
export const maceta = (m, x, y, z, s, az) => macetaDeConcha(m, x, y, z, s, az);
export const farol = (m, v, x, z, hal, y = PISO) => farolDeMar(m, v, x, z, hal, y);

const TIPOS = { casaConcha, casaEntreabierta, casaRancho, casaRespaldo, casaTorre, panaderia };
/** Una casa en su sitio, con su contrato: el alero, la puerta, su techo y las piezas que se pintan del color de quien vive ahí. */
function casa(m, v, viven, o) {
  const { x, z, ry = 0, tipo, vive } = o, w = o.w ?? 5.3, d = o.d ?? 4.6, h = o.h ?? 2.75, donde = { x, y: o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, z, ry };
  m.en(donde, () => v.en(donde, () => {
    const q = TIPOS[tipo](m, v, { ...o, w, d, h }), punto = (p) => new T.Vector3(...p).applyMatrix4(m.m).toArray(), [px, , pz] = q.puerta;
    ALEROS.push(q.alero.map(punto));
    PUERTAS.push([...punto(q.puerta), ry]);
    if (vive) {
      TECHOS[vive] = { cumbre: punto(q.cima)[1], cuesta: 0.6 };
      viven[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [q.de + i, 0]), en: punto([px, 1.1, pz - 0.1]) };
    }
    o.extra?.({ w, d, h });
  }));
}
/** La plaza: arena apisonada con sus caracoles de piedritas, y alrededor un filo de piedra de coral que sigue por la calle del poniente. */
function plaza(m) {
  const malla = new T.Mesh(losaDePlaza(), arenaDePlaza());
  malla.receiveShadow = true;
  const curva = (l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), b = new T.CatmullRomCurve3(orillaDePlaza().map((q) => q.clone()));
  // Por donde bajan a la arena, junto al petate, no hay piedras.
  const PASO = [-40.4, 114.8], lado = b.getSpacedPoints(Math.round(b.getLength() / 0.82)).filter((a) => !(a.z < 96 && a.x < -21)), corte = lado.findIndex((a) => Math.hypot(a.x - PASO[0], a.z - PASO[1]) < 1.15), fin = lado.findLastIndex((a) => Math.hypot(a.x - PASO[0], a.z - PASO[1]) < 1.15);
  for (const [k, l] of [lado.slice(0, corte + 1), lado.slice(fin)].entries()) filo(m, l, PISO, { abanico: (o) => concha(o, 0.62), estrella: (o) => o.en({ rx: -1.1 }, () => concha(o, 0.4)), sem: 8 + k });
  // Los dos lados de la calle son los de ../calle-del-prado.js.
  for (const [l, hasta, sem] of [[[[-104, 102.2], [-95, 101.9], [-89.5, 100.4], [-84.5, 97.6], [-80, 95], [-75, 93.9286], [-74, 93.9238], [-48, 93.8]], -73, 21], [[[-60, 115.8], [-74, 115.8933], [-75, 115.9], [-80, 114.6], [-84.5, 111.7], [-89.5, 108.6], [-95, 107], [-104, 106.7]], -59, 22]]) {
    const k = curva(l);
    filo(m, k.getSpacedPoints(Math.round(k.getLength() / 0.86)).filter((a) => a.x < hasta && a.x > -100.7), PISO, { abanico: (o) => concha(o, 0.62), sem });
  }
  return malla;
}

/** Cinco tablas desiguales, un poco giradas, entre la plaza y el principio del sendero, con una piedra de coral en cada punta. */
function umbral(m, az) {
  const { p, w } = camino[0], ry = Math.atan2(-w.z, w.x), f = [w.z, -w.x];
  for (let i = 0; i < 5; i++) {
    const s = -0.32 + i * 0.5, x = p.x - f[0] * s, z = p.z - f[1] * s, k = i / 4;
    m.en({ x, y: PISO + 0.01 + 0.3 * (1 - k) + 0.015 * (i % 2), z, ry: ry + (az() - 0.5) * 0.09, rx: -0.09 }, () => {
      m.bloque(3.05 + az() * 0.4, 0.12, 0.45, [MAR.tronco3, MAR.tronco2, '#cdb89a', MAR.tronco3, '#bfa684'][i], { r: 0.05 });
      m.sin(() => { for (const l of [-1, 1]) m.esfera(0.045, '#8d7a66', { x: 1.24 * l, y: 0.065, n: 6 }); });
    });
  }
}

export function pueblo() {
  ALEROS.length = PUERTAS.length = 0;
  const viven = {}, m = new Modelo(), v = new Modelo(), h = new Modelo(), camp = new Modelo(), hal = [], az = semilla(17), G = new T.Group();
  m.fino = true;
  iglesia(m, v, -51.2, 95.2, camp, PISO);
  torre(m, v, -56.3, 94, PISO);
  quiosco(m, v, -44.2, 96.6, PISO);
  almendro(m, h, -39.2, PIE_CEIBA[1], PISO - 0.05, PIE_CEIBA[0]);
  casa(m, v, viven, { vive: 'panaderia', tipo: 'panaderia', x: -32.9, y: PISO, z: 91.6, w: 6, d: 4.9, h: 2.35, extra: ({ w, d }) => maceta(m, w / 2 - 0.35, 0, d / 2 + 0.55, 1, az) }); // la maceta, fuera de la boca del callejón (560)
  casa(m, v, viven, { vive: 'plaza', tipo: 'casaRespaldo', x: -25.8, y: PISO, z: 91.4, w: 5.3, d: 4.6, h: 2.75, sem: 3, pc: MAR.coral, extra: ({ d }) => maceta(m, 2.45, 0, d / 2 + 0.55, 0.95, az) });
  casa(m, v, viven, { vive: 'libreria', tipo: 'casaRancho', x: -19.2, y: PISO, z: 90.8, ry: -0.18, w: 5, d: 4.5, h: 2.85, alto: 1.9, sem: 4, puertaEn: -1.65, pc: MAR.poza, vidrios: [], extra: ({ d, h: H }) => { libreria(m, v, d, H); maceta(m, 2.85, 0, d / 2 + 0.75, 0.85, az); } });
  // La fila de atrás, en la ladera.
  const fila = [
    [-60.5, 67, 0.1, 'casaTorre', { C: ['#fbe3cf', MAR.rosa2, MAR.cal], pc: MAR.poza }, 5], [-52.6, 64.6, 0.02, 'casaRancho', { color: '#f6cf73', pc: MAR.poza }, 6], [-44.8, 66.6, 0.05, 'casaConcha', { techo: ['#d9b48a', '#fff1dc', MAR.cal], pc: MAR.coral }, 7], [-36.9, 64.2, -0.03, 'casaRancho', { color: '#86cdb9', pc: MAR.coral }, 8], [-29.4, 66.2, -0.1, 'casaTorre', { pc: MAR.coral }, 9], [-22.6, 68.6, -0.26, 'casaEntreabierta', { h: 2.45, pc: MAR.carey }, 10],
    [-69, 71, 0.18, 'casaConcha', { techo: [MAR.poza2, '#5cc4b4', MAR.cal], pc: MAR.coral }, 11], [-74, 88, 0.2, 'casaTorre', { C: ['#fbe3cf', MAR.rosa2, MAR.cal], pc: MAR.carey }, 12], [-67.2, 86, 0.12, 'casaRancho', { color: MAR.cal, pc: MAR.carey }, 13], [-79, 76, 0.2, 'casaConcha', { techo: [MAR.coral, MAR.rosa, MAR.cal], pc: MAR.poza }, 14],
  ];
  fila.forEach(([x, z, ry, tipo, mas, sem], i) => casa(m, v, viven, { vive: ['', 'amarilla', 'blanca', 'menta', 'celeste', 'rosada'][i], tipo, x, z, ry, w: 5 + (i % 3) * 0.3, d: 4.4, h: 2.7 + (i % 2) * 0.15, sem, fino: false, ...mas }));
  // Losas de coral que bajan de cada casa a la plaza.
  for (const [x, z, ry] of fila.slice(1, 6)) for (let i = 0; i < 9; i++) {
    const zz = z + 3.6 + i * 1.75, xx = x + Math.sin(i * 0.9 + x) * 0.35 + ry * i;
    if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86)) continue;
    m.esfera(1, i % 2 ? '#f0d6b8' : '#e2b9a0', { de: 'estrella', x: xx, y: altura(xx, zz) + 0.02, z: zz, ry: (az() - 0.5) * 0.4, sx: 0.74, sy: 0.14, sz: 0.44, n: 9, m: 5 });
  }
  const chorros = fuente(m, -45.6, 104.2, PISO);
  for (const [x, z] of [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-58.4, 107.5]]) farol(m, v, x, z, hal);
  farol(m, v, FAROL_SENDA[0], FAROL_SENDA[1], hal, FAROL_SENDA[2]);
  // Guirnaldas de conchas y vidrio de mar entre el quiosco, el almendro y los faroles.
  const Y = PISO, focos = [
    ...guirnalda(m, gancho(1, Y), [-36.9, Y + CABLE_CEIBA.alto, 95.7], CABLE_CEIBA.caida, 9), ...guirnalda(m, [-36.9, Y + 3.9, 95.7], [-29.1, Y + 3.9, 95.6], 0.75, 12), ...guirnalda(m, [-29.1, Y + 3.9, 95.6], [-22.4, Y + 3.9, 97.3], 0.65, 11), ...guirnalda(m, gancho(-1, Y), [-47.6, Y + 3.9, 95.6], 0.2, 4),
  ];
  m.en({ x: -29.4, y: PISO, z: 97.4, ry: 0.06 }, () => puesto(m));
  for (const [x, z, ry] of [[BANCA, 98.4, 0], [-51.6, 110.2, 2.5], [-37.5, 111.7, 3]]) m.en({ x, y: PISO, z, ry }, () => banca(m));
  m.en({ x: -24.1, y: PISO, z: 97, ry: 0.12 }, () => bici(m));
  const deEscuela = escuela(m, v, hal);
  const macetaQuiosco = TRASERA?.maceta.slice(0, 2) ?? [-41.8, 94.6];
  for (const [x, z, s] of [[-20.4, 108.8, 1.15], [-19.6, 94.9, 0.9], [-54.6, 99, 1], [...macetaQuiosco, 0.8]]) maceta(m, x, PISO, z, s, az);
  const suelo = plaza(m);
  // Donde termina cada caracol de piedritas, una concha; y donde empieza el sendero, un umbral de tablas lavadas por el mar.
  for (const [x, z, , r1, paso, gira, giro] of CARACOLES) { const a = (((r1 / paso) * Math.PI * 2) % (Math.PI * 2) - giro) / gira; m.en({ x: x + Math.cos(a) * r1, y: PISO + 0.05, z: z + Math.sin(a) * r1, ry: -a - Math.PI / 2 * gira, rx: -1.45 }, () => concha(m, 0.62)); }
  umbral(m, az);
  cercaDeDuna(m, [[1.5, 93.5], [5.6, 91.2], [9.8, 90.6], [13, 91.4]], altura); arenal(m);
  // De qué vértice a qué vértice va cada puerta, para pintarla del color de quien vive ahí (familia.js).
  const van = [0];
  for (const g of m.partes) van.push(van.at(-1) + g.attributes.position.count);
  for (const q of Object.values(viven)) q.partes = q.partes.map(([i]) => [van[i], van[i + 1]]);
  const quieto = new T.Mesh(m.geometria(1.7), mate()), vid = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), verde = new T.Mesh(h.geometria(), hojasMate());
  quieto.castShadow = quieto.receiveShadow = verde.castShadow = verde.receiveShadow = true;
  const BC = ['#8fe3cf', '#ffd07a', '#a9d8f0', '#ffb08f'], bm = new Modelo();
  focos.forEach(([x, y, z], i) => bm.esfera(0.1, BC[i % 4], { x, y, z, sy: 1.3, n: 7, m: 6 }));
  const bomb = new T.Mesh(bm.geometria(), brillo({ vertexColors: true, noche: '#ffcf7a', fuerza: 1.5, cuerda: 1 })), agua = new T.Mesh(junta(chorros), aguaDeFuente());
  const campana = new T.Mesh(camp.geometria(), mate());
  campana.position.set(-51.2, PISO + 7.18, 95.22);
  campana.castShadow = true;
  G.add(vidaDePlaya(), quieto, vid, verde, suelo, bomb, agua, campana, halos([...hal, ...focos.filter((_, i) => i % 2 === 0).map(([x, y, z]) => [x, y, z, 0.85]), [-44.2, PISO + 2.9 + ALERO, 96.6 - FAROL, 3], [-32.6, 2.2, 95.2, 3.4], [-25.9, 2.2, 94.8, 3], [-19.2, 2.4, 94.2, 3.2], [-51.2, 6, 96.6, 3.4], ...fila.map(([x, z]) => [x, altura(x, z) + 1.7, z + 3.4, 2.8])], '#ffae4a', 0.5));
  const c = Math.cos(-0.18), s = Math.sin(-0.18), LIBRERIA = [-19.2 - 2.12 * c + 2.35 * s, PISO, 90.8 + 2.12 * s + 2.35 * c];
  Object.assign(G.userData, {
    campana, plaza: suelo, casas: { malla: quieto, puertas: viven },
    hojas: { malla: quieto, cuarto: true, hojas: { casa: [{ partes: [viven.libreria.partes[1][0], viven.libreria.partes[5][1]], en: LIBRERIA }], escuela: deEscuela.map(([i, n, x, z]) => ({ partes: [van[i], van[i + n]], en: [x, PISO_E, z] })) } },
  });
  return G;
}
