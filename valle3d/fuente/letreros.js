// (489) Un letrero de madera por cada etapa que ya se pasó, junto al sendero, donde se llegó a ella: la cifra y el día. Quedan ahí para siempre; al
// recorrer el camino se van encontrando, y en la película cada uno sale del suelo cuando «Tú» pasa. Todo en dos llamadas de dibujo.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mate, U } from './materiales.js';
import { LETREROS } from './mundo.js';
import { SUYA } from './tablas-suyas.js';
import { altura, camino, enLargo, lejosDelCamino, lejosDelRio, lejosDeRellanos } from './terreno.js';
import { Modelo, semilla } from './util.js';

const { tabla: TABLA, tabla2: TABLA2, poste: POSTE } = SUYA, TINTA = '#fff3dc', ORO = '#ffce5a';
const AN = 2.7, AL = 1.16, ALTO = 2.55; // la tabla, y a qué altura queda su centro
const CELDA = [352, 152], COLS = 4;

/** Dónde cabe el de la etapa que está a `s` metros: a un lado del camino, sin pisar nada ni quedar tras un árbol. Si «Tú» está parado ahí mismo, un poco
 * más abajo, a su espalda: que no se le monte encima. */
function sitio(q, largos, troncos, puestos, tu) {
  const junto = Math.abs(tu.s - q) < 5, abajo = junto ? 8 : LETREROS.lejos;
  let mejor = null;
  /** Lo que cuesta de más ese sitio por los que ya están y por «Tú»; si es el mejor, se queda. */
  const prueba = (c, x, y, z, raiz = 2, en = q) => {
    for (const o of puestos) { const lejos = Math.hypot(o.x - x, (o.y - y) * 0.8, o.z - z); if (lejos < 3) c += (3 - lejos) * 7; }
    if (junto) {
      const dx = Math.abs(tu.p.x - x), dz = tu.p.z - z, lejos = Math.hypot(Math.max(0, dx - AN / 2), dz);
      if (lejos < 2.6) c += (2.6 - lejos) * 9;
      if (dz > 0 && dx < 3.6) c += (3.6 - dx) * 2.5;
    }
    // Donde el sitio puede quedar lejos de su etapa, «Tú» se cuida siempre: ninguno delante de él ni escondido a su espalda.
    if (LETREROS.cuida && Math.abs(tu.p.y - y) < 6) {
      const dx = Math.abs(tu.p.x - x), dz = tu.p.z - z;
      if (dx < 3.6 && dz > -9 && dz < 6) c += dz < 0 ? 14 : 6;
    }
    if (!mejor || c < mejor.c) mejor = { c, x, y, z, raiz, s: en };
  };
  for (const [s, d, sube] of LETREROS.sobre) {
    if (Math.abs(s - q) > 16) continue;
    const { p, i } = enLargo(s), { w } = camino[i], n = Math.hypot(w.x, w.z) || 1;
    prueba(Math.abs(s - q) * 0.9 + (LETREROS.cuida && puestos.some((o) => o.s > s) ? 9 : 0), p.x + (w.x / n) * d, p.y + sube, p.z + (w.z / n) * d, LETREROS.raiz, s);
  }
  for (let i = 1; i < camino.length - 1; i++) {
    const ds = largos[i] - q;
    if (ds > LETREROS.cerca || ds < -abajo || camino[i].que) continue; // sobre un muro, solo en los sitios de la lista (`sobre`)
    const { p, w } = camino[i], n = Math.hypot(w.x, w.z) || 1;
    for (const l of [-1, 1]) for (const d of junto ? LETREROS.junto : LETREROS.lados) {
      const x = p.x + (w.x / n) * d * l, z = p.z + (w.z / n) * d * l;
      if (lejosDelCamino(x, z) < LETREROS.aire || lejosDelRio(x, z) < 1.3) continue;
      const y = altura(x, z), delante = z > p.z;
      // Mejor del lado de la ladera: así no tapa el camino ni a quien va por él.
      let c = Math.abs(ds) * 0.9 + (d - 2) + (delante ? 2.2 : 0) + LETREROS.cae(Math.abs(y - p.y)) + (lejosDeRellanos(x, z) < 1 ? 5 : 0);
      // Que la roca no se coma las tablas por delante ni por los lados.
      for (const a of [-1.4, 0, 1.4]) for (const b of [0.3, 1.4]) c += Math.max(0, altura(x + a, z + b) - y - 1.5) * 9;
      for (const [a, , b, t] of troncos) {
        const dx = Math.abs(a - x), dz = b - z;
        if (Math.hypot(dx, dz) < 0.9 + t * 0.5) c += 7;
        else if (dz > 0 && dz < 7 && dx < 1.1 + t * 0.6) c += 3;
      }
      prueba(c, x, y, z);
    }
  }
  return mejor;
}

/** Cómo brota cada uno cuando «Tú» pasa. Va sobre una pasarela en los mapas con `raiz`: ahí lo que aún no sale no puede asomar por debajo, así que se queda a ras de lo que
 * pisa. Para saberlo, el hueso lleva las dos cosas: los decímetros del camino y, en la fracción, la altura entre cien. */
const FINO = LETREROS.raiz !== undefined, hueso = (s, y) => (FINO ? Math.round(s * 10) + (y - LETREROS.raiz) / 100 : s);
const S = FINO ? 'floor(hueso)*.1' : 'hueso', SALE = `4.2*(1. - smoothstep(-.4, 1.8, uTu - ${S})) + 7.*uGuarda.z*step(uGuarda.x, ${S})*step(${S}, uGuarda.y)`; // `uGuarda`: del metro x al metro y, cuánto se guardan (681)
const BROTA = FINO ? `transformed.y = max(transformed.y - (${SALE}), fract(hueso)*100.);` : `transformed.y -= ${SALE};`;

/** Los que caben: los campamentos, las etapas principales y el último siempre; de los demás, los que no quedan pegados a otro. */
function caben(lista) {
  const van = [];
  for (const q of [...lista].sort((a, b) => b.rango - a.rango || a.s - b.s)) if (q.rango || van.every((o) => Math.abs(o.s - q.s) > LETREROS.entre)) van.push(q);
  return van.sort((a, b) => a.s - b.s);
}

/**
 * @param {{ s: number, cifra: string, dia: string, rango: number, i: number }[]} todos de abajo arriba; `rango`: 3, campamento, con su punta de oro;
 *   2, principal; 1, el último; 0, los demás
 * @param {number[]} largos @param {number[][]} troncos
 * @param {{ s: number, p: T.Vector3 }} tu dónde está parado hoy
 */
export function letreros(todos, largos, troncos, tu) {
  const lista = caben(todos), G = new T.Group(), m = new Modelo(), caras = [], fin = [], sitios = [], az = semilla(489);
  const filas = Math.max(1, Math.ceil(lista.length / COLS)), c = Object.assign(document.createElement('canvas'), { width: CELDA[0] * COLS, height: CELDA[1] * filas }), k = c.getContext('2d');
  k.textAlign = 'center';
  k.fillStyle = TINTA;
  lista.forEach((q, i) => {
    const p = sitio(q.s, largos, troncos, sitios, tu) ?? { x: 0, y: -50, z: 0, raiz: 2 }, ry = -Math.sign(p.x - 6) * 0.12 + (az() - 0.5) * 0.16;
    sitios.push({ ...p, i: q.i });
    m.hueso = hueso(q.s, p.y);
    m.en({ x: p.x, y: p.y, z: p.z, ry, rz: (az() - 0.5) * 0.05 }, () => {
      const arriba = ALTO + AL / 2 + (q.rango === 3 ? 0.34 : 0.16);
      m.cil(0.13, 0.17, arriba + p.raiz, POSTE, { y: (arriba - p.raiz) / 2, z: -0.16, n: 9 });
      if (q.rango === 3) m.esfera(0.21, ORO, { y: arriba + 0.12, z: -0.16, n: 14 });
      else m.cil(0.15, 0.03, 0.14, POSTE, { y: arriba + 0.06, z: -0.16, n: 9 });
      // Dos tablas, una un poco más larga, con la punta hacia arriba del camino.
      for (const [h, largo, y, tono] of [[AL * 0.56, AN, ALTO + AL * 0.23, TABLA], [AL * 0.44, AN - 0.22, ALTO - AL * 0.29, TABLA2]]) {
        const f = new T.Shape([[-largo / 2, -h / 2 + 0.05], [-largo / 2 + 0.06, -h / 2], [largo / 2 - 0.05, -h / 2], [largo / 2 + 0.05, 0], [largo / 2 - 0.03, h / 2], [-largo / 2 + 0.05, h / 2], [-largo / 2, h / 2 - 0.07]].map(([a, b]) => new T.Vector2(a, b)));
        m.placa(f, 0.13, tono, { y, z: 0, bisel: 0.025 });
      }
      for (const x of [-1, 1]) m.esfera(0.045, '#3b2a24', { x: x * (AN / 2 - 0.17), y: ALTO + AL * 0.23, z: 0.15, sz: 0.5, n: 6 });
      // Las piedras que lo calzan; en la peña empinada va clavado sin ellas, que rodarían.
      const cuesta = Math.abs(altura(p.x, p.z + 1) - p.y) + Math.abs(altura(p.x + 1, p.z) - p.y);
      if (cuesta < 1.2) for (const [x, z, r] of [[-0.24, 0.1, 0.2], [0.22, 0.16, 0.16], [0.05, -0.36, 0.18]]) m.pon(new T.IcosahedronGeometry(r, 0), SUYA.piedra, { x, y: altura(p.x + x, p.z + z) - p.y + 0.05, z, sy: 0.75, ry: x * 9 });
      const g = new T.PlaneGeometry(AN, AL), u = g.attributes.uv, col = i % COLS, fila = Math.floor(i / COLS);
      for (let j = 0; j < u.count; j++) u.setXY(j, (col + u.getX(j)) / COLS, 1 - (fila + 1 - u.getY(j)) / filas);
      g.setAttribute('hueso', new T.Float32BufferAttribute(new Float32Array(4).fill(hueso(q.s, p.y)), 1));
      caras.push(g.translate(0, ALTO, 0.185).applyMatrix4(m.m));
    });
    fin.push(m.partes.reduce((n, g) => n + g.index.count, 0));
    const [x, y] = [(i % COLS + 0.5) * CELDA[0], Math.floor(i / COLS) * CELDA[1]];
    k.font = '800 74px Bricolage, "Bricolage reserva", sans-serif';
    k.fillText(q.cifra, x, y + 70, CELDA[0] - 36);
    k.font = '650 38px Bricolage, "Bricolage reserva", sans-serif';
    k.fillText(q.dia, x, y + 128, CELDA[0] - 60);
  });
  if (!lista.length) return { G, sitios, hasta() {}, guarda() {}, destruye() {} };
  const mapa = new T.CanvasTexture(c), sale = { cabezaV: 'attribute float hueso; uniform float uTu; uniform vec3 uGuarda;', vertice: BROTA }, uniforms = { uGuarda: { value: new T.Vector3(0, -1, 0) } };
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const obra = new T.Mesh(m.geometria(0), mate({ uniforms }, sale));
  const letras = new T.Mesh(mergeGeometries(caras), mate({ map: mapa, uniforms, vertexColors: false, transparent: true, depthWrite: false }, { ...sale, brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .78, .5)*uFaroles*.34;' }));
  obra.castShadow = obra.receiveShadow = letras.receiveShadow = true;
  letras.layers.set(1);
  G.add(obra, letras);
  let van = -1;
  return {
    G, sitios,
    /** Hasta dónde llega «Tú»: los de más arriba no están. */
    hasta(s) {
      const n = lista.filter((q) => q.s <= s + 0.4).length;
      if (n === van) return;
      van = n;
      obra.geometry.setDrawRange(0, n ? fin[n - 1] : 0);
      letras.geometry.setDrawRange(0, n * 6);
    },
    get van() { return van; },
    /** (681) Esos se meten en el suelo, de 0 a 1, mientras la cámara está con «Tú»: quedarían medio escondidos detrás de él. */
    guarda(cuales, k) {
      const g = uniforms.uGuarda.value, s = cuales.map((i) => lista[i].s);
      if (!s.length || g.z === k) return;
      g.set(Math.min(...s) - 0.06, Math.max(...s) + 0.06, k);
      if (obra.customDepthMaterial) return;
      // Su sombra, con ellos.
      obra.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
      obra.customDepthMaterial.onBeforeCompile = (q) => {
        Object.assign(q.uniforms, U, uniforms);
        q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\n${sale.cabezaV}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${BROTA}`);
      };
    },
    destruye() {
      mapa.dispose();
      obra.customDepthMaterial?.dispose();
      for (const o of [obra, letras]) { o.geometry.dispose(); o.material.dispose(); }
    },
  };
}
