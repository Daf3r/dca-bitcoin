// Desde la cubierta, cada franja que queda lejos usa la misma siembra con copas de menos caras.
// Los troncos, las cinco bolas de hojas, las ocho briznas y los colores de floración siguen en su sitio.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Modelo, ruido, semilla } from './util.js';
import { pino } from './vegetacion.js';

function hojas(m, x, y, z, r, colores, i, grande = false) {
  const k = i % 5 + (grande ? 0 : 5);
  const g = mergeVertices(new T.IcosahedronGeometry(1, grande ? 1 : 0).deleteAttribute('uv').deleteAttribute('normal'));
  const p = g.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const a = p.getX(j), b = p.getY(j), c = p.getZ(j);
    const h = (.86 + .26 * ruido(a * 2.3 + k * 7 + b, c * 2.3 + b * 2.1 + 4)) * (grande ? 1.02 : 1.085);
    p.setXYZ(j, a * h, Math.max(b * h * .86, -.62), c * h);
  }
  g.computeVertexNormals();
  m.pon(g, colores, { x, y, z, s: r, ry: k * 1.3 });
}

function copa(i) {
  const m = new Modelo(), az = semilla(i);
  m.tubo([[0, -.1, 0], [.04, .7, 0], [0, 1.4, .03]], t => .17 - .06 * t, '#7a5438', { n: 6, tramos: 2, tapas: false });
  hojas(m, 0, 2.05, 0, .98, ['#9aa79a', '#ffffff'], i, true);
  for (let j = 0; j < 4; j++) {
    const a = j * 1.57 + az();
    hojas(m, Math.cos(a) * .62, 1.72 + az() * .5, Math.sin(a) * .55, .52 + az() * .18, ['#9aa79a', '#f2f2ee'], i + j);
  }
  return m.geometria();
}

function mata(sola) {
  const m = new Modelo();
  hojas(m, 0, .3, 0, .62, ['#93a493', '#ffffff'], 1);
  hojas(m, .5, .2, .12, .44, ['#93a493', '#f4f4f0'], 2);
  if (!sola) hojas(m, -.46, .18, .2, .42, ['#93a493', '#f4f4f0'], 3);
  return m.geometria();
}

function hierba(g) {
  const ix = g.index.array, lista = [];
  // Cada lado va de la base a la punta con una sola cara. El reverso viene en orden inverso.
  if (ix.length !== 8 * 18) return null;
  for (let i = 0; i < ix.length; i += 18) lista.push(ix[i], ix[i + 1], ix[i + 8], ix[i + 9], ix[i + 16], ix[i + 17]);
  return g.clone().setIndex(lista);
}

/** En la maqueta, las plantas que el borde ha recortado conservan la misma geometría original.
 * Se apuntan también sus copias, incluido el bosque al otro lado de la sierra. */
export function verdeLejano({ e, cam, veg }) {
  const cortes = new WeakMap(), franjas = [], matriz = new T.Matrix4();
  function prepara(o, crea, umbral) {
    if (!o.isInstancedMesh) return;
    const entera = o.geometry.userData.entera ?? o.geometry;
    if (crea && !cortes.has(entera)) {
      const reducida = crea(entera);
      if (!reducida || reducida.index.count >= entera.index.count) return;
      cortes.set(entera, { entera, reducida, umbral });
      reducida.userData.entera = entera;
      // El barrido al dejar el mapa encuentra una u otra según dónde quede la cámara.
      let fuera = false;
      for (const g of [reducida, entera]) g.addEventListener('dispose', () => {
        if (fuera) return;
        fuera = true;
        (g === reducida ? entera : reducida).dispose();
      });
    }
    const par = cortes.get(entera);
    if (!par) return;
    o.userData.entera = true;
    // La caja es de las raíces, en las coordenadas del mundo. El viento no altera la distancia de corte.
    const caja = new T.Box3(), p = new T.Vector3();
    let talla = 0;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, matriz);
      caja.expandByPoint(p.setFromMatrixPosition(matriz));
      talla = Math.max(talla, matriz.getMaxScaleOnAxis());
    }
    franjas.push({ o, ...par, caja, radio: par.umbral * talla });
  }
  function zona(g, i, crea, umbral) { g.children[i]?.traverse(o => prepara(o, crea, umbral)); }
  zona(veg, 0, () => mata(false), 21);
  zona(veg, 1, () => mata(true), 21);
  zona(veg, 3, () => pino(6), 26);
  zona(veg, 4, () => copa(1), 31);
  zona(veg, 5, () => copa(3), 31);
  zona(veg, 10, hierba, 12);
  const frutales = veg.getObjectByName('Frutales de la laguna');
  if (frutales) prepara(frutales, () => copa(3), 31);
  const antes = e.onBeforeRender;
  e.onBeforeRender = function (...args) {
    antes.apply(this, args);
    const escala = .26 / Math.tan(cam.fov * Math.PI / 360);
    for (const { o, entera, reducida, caja, radio } of franjas) {
      if (!o.visible) continue;
      const distancia = caja.distanceToPoint(cam.position);
      o.geometry = distancia < radio * escala * (o.geometry === entera ? 1.14 : 1) ? entera : reducida;
    }
  };
  let inscrita = false;
  return maqueta => {
    if (inscrita) return;
    const bosque = maqueta.children.find(o => o.userData.troncos);
    if (!bosque) return;
    inscrita = true;
    for (const o of maqueta.children) prepara(o);
    zona(bosque, 0, () => pino(6), 26);
    zona(bosque, 1, () => copa(3), 31);
    zona(bosque, 2, () => mata(true), 21);
  };
}
