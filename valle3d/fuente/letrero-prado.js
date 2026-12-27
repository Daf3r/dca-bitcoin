// (697) El letrero de la portada: un poste clavado en el prado con sus tablas. En el monitor, dos: el precio y la próxima parada; en el teléfono, la parada. Cuánto mide y dónde va lo
// dice la app en píxeles (app/static/letrero.js); cómo se ve en cada mapa, piel-letrero.js. Las letras son de la página, que las pone encima; las de aquí salen solo cuando la
// cámara se va o en una foto, para que de lejos las tablas no se queden vacías. Nunca llevan cuánto falta: una foto se comparte.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { cabeza, fija, HONDO, poste, TONO } from './piel-letrero.js';
import { Modelo } from './util.js';

const { ceil, cos, max, min, PI, sin } = Math, VIDRIO = '#ffd98a', GRIS = ['#a7a49a', '#8e9096', '#b7b2a4'];
/** Lo que la cara de una tabla queda por delante del poste, y su centro. En metros de la piel. */
const CARA = 0.58, CENTRO = 0.42;

/** El farolito, con el pie en [x, y, z]. Con `cuelga`, el hierro del que cuelga, que sale de la tabla en `cuelga`. */
function farolito(m, luz, x, y, z, cuelga) {
  const F = TONO.farol;
  m.en({ x, y, z }, () => {
    m.cil(0.34, 0.3, 0.1, F, { y: 0.05, n: 8 }).cil(0.42, 0.06, 0.26, F, { y: 0.86, n: 8 }).esfera(0.07, F, { y: 1.02, n: 8 });
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) * (PI / 2); m.cil(0.03, 0.03, 0.66, F, { x: cos(a) * 0.27, y: 0.42, z: sin(a) * 0.27, n: 5 }); }
    if (cuelga !== undefined) m.cil(0.025, 0.025, 0.2, TONO.fierro, { y: 1.1, n: 6 });
  });
  luz.cil(0.25, 0.22, 0.6, VIDRIO, { x, y: y + 0.42, z, n: 10 });
  if (cuelga === undefined) return;
  const de = cuelga - 0.15, a = x + 0.14;
  m.cil(0.055, 0.055, a - de, TONO.fierro, { x: (a + de) / 2, y: y + 1.2, z, rz: PI / 2, n: 8 }).esfera(0.09, TONO.oro, { x: a, y: y + 1.2, z, n: 8 });
}
/** Las piedras, el zacate y dos flores que le crecieron al pie. */
function alPie(m) {
  for (const [x, z, r, c] of [[-0.62, 0.3, 0.34, 0], [0.56, 0.42, 0.26, 1], [0.86, 0.12, 0.19, 2], [-0.94, 0.05, 0.2, 1]]) m.esfera(r, GRIS[c], { x, y: r * 0.3, z, sy: 0.7, n: 9 });
  for (let i = 0; i < 13; i++) {
    if (Math.abs(i - 6) < 2) continue; // delante del poste no crece
    for (const q of [-0.3, 0, 0.32]) m.cil(0.05, 0, 0.42 - Math.abs(q) * 0.4, TONO.pasto[i % 3], { x: -1.3 + i * 0.22 + q * 0.3, y: 0.14, z: 0.4 + ((i * 7) % 4) * 0.09, rz: -q, n: 4 });
  }
  for (const [x, c] of [[-1.12, TONO.flor], [1.14, TONO.oro]]) m.cil(0.02, 0.025, 0.4, TONO.pasto[1], { x, y: 0.18, z: 0.5, n: 4 }).esfera(0.08, c, { x, y: 0.4, z: 0.5, n: 7 });
}
/** Las letras de lejos, en una sola lámina: `dice`, cada renglón [texto o 'moneda', x, y, tamaño, letra]; todo en píxeles desde el pie, como las tablas. */
function letras(tablas, dice, k, z, corre) {
  const x0 = min(...tablas.map(([x, , w]) => x - w / 2)), x1 = max(...tablas.map(([x, , w]) => x + w / 2)), y0 = min(...tablas.map(([, y, , h]) => y - h / 2)), y1 = max(...tablas.map(([, y, , h]) => y + h / 2)), w = x1 - x0, h = y1 - y0;
  const c = Object.assign(document.createElement('canvas'), { width: ceil(w * 2), height: ceil(h * 2) }), p = c.getContext('2d'), mapa = new T.CanvasTexture(c);
  const escribe = () => {
    p.setTransform(2, 0, 0, 2, 0, 0);
    p.clearRect(0, 0, w, h);
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    for (const [t, x, y, tam, letra] of dice) {
      const u = x - x0, v = y1 - y;
      if (t === 'moneda') {
        for (const [q, tono] of [[1, '#a86c1c'], [0.92, '#f5bb4b'], [0.74, '#e09a2b']]) { p.fillStyle = tono; p.beginPath(); p.arc(u, v, (tam / 2) * q, 0, 7); p.fill(); }
        p.fillStyle = '#fff4d6';
        p.font = `760 ${tam * 0.6}px ${letra}`;
        p.fillText('B', u, v + tam * 0.03);
      } else { p.fillStyle = TONO.cifra; p.font = `${letra.startsWith('Fraunces') ? 700 : 720} ${tam}px ${letra}`; p.fillText(t, u, v); }
    }
    mapa.needsUpdate = true;
  };
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  escribe();
  document.fonts?.ready.then(escribe, () => { /* se queda la de reserva */ });
  const [dx, dy] = corre((x0 + x1) / 2, (y0 + y1) / 2), o = new T.Mesh(new T.PlaneGeometry(w / k, h / k), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1., .95, .85), .45 + .5*uNoche);' }));
  o.position.set((x0 + x1) / 2 / k + dx, (y0 + y1) / 2 / k + dy, z);
  o.renderOrder = 3;
  o.visible = false;
  return o;
}

/**
 * @param {{ x: number, y: number, z: number }} pie dónde se clava @param {number} s metros del valle por cada píxel @param {{ y: number, x: number }} mira hacia dónde mira la cámara
 * @param {T.Vector3} ojo del ojo al pie, en los ejes de la cámara sin inclinar
 * @param {{ k: number, tablas: number[][], alto: number, farol: number[], dice: any[][] }} forma en píxeles desde el pie: `tablas`, [x, y, ancho, alto]; `alto`, el poste; `farol`, [x, y] encima o
 * [x, y, de dónde sale el hierro]; `k`, cuántos píxeles mide un metro de la piel
 */
export function letreroPrado({ x, y, z }, s, mira, ojo, { k, tablas, alto, farol, dice }) {
  const G = new T.Group(), O = new T.Group(), m = new Modelo(), luz = new Modelo(), e = s * k, aplana = cos(mira.x), [fx, fy0, brazo] = farol.map((q) => q / k), fz = farol.length > 2 ? 0.36 : 0, estira = alto / k / 4.35;
  // Las letras van en la página: la cara de cada tabla se corre lo que su distancia al poste la mueve en la pantalla.
  const corre = (cx, cy) => [(CARA * (ojo.x / e + cx / k)) / (ojo.z / e), (CARA * (ojo.y / e + cy / k)) / (ojo.z / e)];
  let fy = fy0;
  m.en({ sy: estira }, () => { poste(m, 0.001); const asiento = cabeza(m, brazo === undefined); if (brazo === undefined) fy = asiento * estira; }); // el farolito, sobre la punta del poste, que en cada mapa llega a otra altura
  for (const [cx, cy, w, h] of tablas) { const [dx, dy] = corre(cx, cy); m.en({ x: dx, y: dy, z: CENTRO }, () => fija(m, [cx / k || 0.001, w / k, cy / k, h / k])); }
  farolito(m, luz, fx, fy, fz, brazo);
  alPie(m);
  const obra = new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .72, .42)*uFaroles*.55;' })), vidrio = new T.Mesh(luz.geometria(), brillo({ vertexColors: true, fuerza: 1.25 })), l = letras(tablas, dice, k, CENTRO + HONDO.fija + 0.03, corre);
  obra.castShadow = obra.receiveShadow = true;
  vidrio.layers.set(1);
  O.add(obra, vidrio, l);
  O.position.set(x, y, z);
  O.rotation.y = mira.y;
  O.scale.set(e * aplana, e, e);
  G.add(O, halos([[x + fx * e * aplana * cos(mira.y), y + (fy + 0.42) * e, z - fx * e * aplana * sin(mira.y) + 0.5 * e, 2.1 * e]], '#ffb04a', 0.55));
  return { grupo: G, letras: l, quita: () => G.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }) };
}
