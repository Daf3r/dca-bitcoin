// (517) Los letreros de la orilla: dos tablas bajo un techito, con el nombre del lugar, la cifra y lo que falta (o el día en que se llegó). Al tocarlos
// dan la vuelta y dicen lo mismo de otra forma, en dólares y en tiempo.
import * as T from 'three';
import { mate } from './materiales.js';
import { Modelo } from './util.js';

const POSTE = '#7a4526', TABLA = '#a8683a', TABLA2 = '#96592f', PASADA = '#8d5a34', CREMA = '#fff3dc', ORO = '#ffd27a';
const AN = 5.1, H1 = 1.62, H2 = 0.92, Y1 = 2.75, Y2 = 1.42; // la tabla grande y la chica, y a qué altura van
/** Lo que mide el letrero de lado a lado, con su techito. */
export const ANCHO = AN + 0.5;
/** Una tabla con los cantos irregulares. `punta`: lo que sobresale si es una flecha. */
export function tabla(m, w, h, tono, o = {}, punta = 0) {
  const p = [[-w / 2, -h / 2 + 0.06], [-w / 2 + 0.07, -h / 2], [w / 2 - 0.06, -h / 2], [w / 2 + punta, punta ? 0 : -h / 2 + 0.1]];
  if (!punta) p.push([w / 2 + 0.02, h / 2 - 0.1]);
  p.push([w / 2 - 0.04, h / 2], [-w / 2 + 0.06, h / 2], [-w / 2, h / 2 - 0.09]);
  m.placa(new T.Shape(p.map(([a, b]) => new T.Vector2(a, b))), 0.16, tono, { z: -0.08, bisel: 0.03, ...o });
}
const obras = {};
/** Los postes, las tablas y el techito: la misma forma para todos. */
function obra(hecho) {
  if (obras[hecho]) return obras[hecho];
  const m = new Modelo();
  for (const a of [-1.75, 1.75]) m.cil(0.15, 0.13, 4.1, POSTE, { x: a, y: 1.55, z: -0.2, n: 9 }).cil(0.18, 0.05, 0.16, POSTE, { x: a, y: 3.66, z: -0.2, n: 9 });
  tabla(m, AN, H1, hecho ? PASADA : TABLA, { y: Y1 });
  tabla(m, AN - 0.3, H2, TABLA2, { x: 0.05, y: Y2 });
  for (const a of [-2.2, 2.2]) for (const y of [Y1 + 0.45, Y1 - 0.45]) m.esfera(0.055, '#3b2a24', { x: a, y, z: 0.12, sz: 0.5, n: 7 });
  for (const k of [-1, 1]) m.bloque(AN + 0.5, 0.12, 0.62, k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });
  for (const [a, b, r] of [[-1.95, 0.1, 0.26], [-1.5, 0.2, 0.2], [1.95, 0.12, 0.24], [1.55, -0.3, 0.22]]) m.pon(new T.IcosahedronGeometry(r, 0), '#9aa5a4', { x: a, y: 0.06, z: b, sy: 0.75, ry: a * 5 });
  return (obras[hecho] = m.geometria());
}
/** Escribe en una tabla, tan grande como quepa. */
function escribe(k, texto, x, y, tam, peso, letra, color, cabe) {
  k.font = `${peso} ${tam}px ${letra}`;
  const w = k.measureText(texto).width;
  if (w > cabe) k.font = `${peso} ${(tam * cabe) / w}px ${letra}`;
  k.fillStyle = color;
  k.fillText(texto, x, y);
}
const FRAUNCES = 'Fraunces, "Fraunces reserva", serif', BRICOLAGE = 'Bricolage, "Bricolage reserva", sans-serif';
let OBRA;

/**
 * @param {{ nombre: string, cifra: string, abajo: string, reverso?: [string, string, string], hecho?: boolean }} q
 * @param {{ px?: number }} [op] `px`: puntos por metro de tabla
 */
export function cartel(q, { px = 150 } = {}) {
  const G = new T.Group(), giro = new T.Group(), ancho = AN - 0.3, w = Math.round(ancho * px), h = Math.round((H1 + H2) * px), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), k = c.getContext('2d');
  const caras = new T.BufferGeometry(), pos = [], uv = [], ix = [];
  // Dos láminas con las letras: la tabla grande y la chica.
  for (const [y, alto, v0] of [[Y1, H1, 0], [Y2, H2, H1]]) {
    const n = pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push((a * ancho) / 2, y + (b * alto) / 2, 0.125); uv.push((a + 1) / 2, 1 - (v0 + ((1 - b) / 2) * alto) / (H1 + H2)); }
    ix.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  caras.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  caras.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: 24 }, (_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  caras.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  caras.setIndex(ix);
  const mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const letras = new T.Mesh(caras, mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .82, .56)*uFaroles*.5;' }));
  const madera = new T.Mesh(obra(Boolean(q.hecho)), (OBRA ??= mate()));
  madera.castShadow = madera.receiveShadow = letras.receiveShadow = true;
  letras.renderOrder = 3;
  giro.add(madera, letras);
  G.add(giro);
  G.traverse((o) => o.layers.set(1));
  let dice = '', ahora = q, cara = 0, va = 1;
  function pinta() {
    const [a, b, d] = (cara && ahora.reverso) || [ahora.nombre, ahora.cifra, ahora.abajo], de = [a, b, d, ahora.hecho].join('|');
    if (de === dice) return;
    dice = de;
    madera.geometry = obra(Boolean(ahora.hecho));
    k.clearRect(0, 0, w, h);
    k.textAlign = 'center';
    escribe(k, a, w / 2, H1 * px * 0.43, H1 * px * 0.37, 690, FRAUNCES, CREMA, w * 0.86);
    escribe(k, b, w / 2, H1 * px * 0.85, H1 * px * 0.33, 760, BRICOLAGE, ORO, w * 0.86);
    escribe(k, d, w / 2 + 0.05 * px, (H1 + H2 * 0.69) * px, H2 * px * 0.54, 690, BRICOLAGE, CREMA, w * 0.9);
    mapa.needsUpdate = true;
  }
  pinta();
  // Las letras llegan después que el primer dibujo: se vuelve a escribir con ellas.
  if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => { dice = ''; pinta(); });
  return {
    G,
    /** Otras palabras. */
    escribe(n) { ahora = n; pinta(); },
    /** Da la vuelta y enseña lo otro; `deUna`, sin girar. */
    voltea(si = !cara, deUna = false) { if (Boolean(cara) === si || !ahora.reverso) return; if (deUna) { cara = si ? 1 : 0; pinta(); } else va = 0; },
    get cara() { return va < 0.5 ? 1 - cara : cara; },
    /** El giro: a la mitad, de canto, cambian las palabras. */
    mueve(dt) {
      if (va >= 1) return false;
      const antes = va;
      va = Math.min(1, va + dt / 0.55);
      if (antes < 0.5 && va >= 0.5) { cara = 1 - cara; pinta(); }
      const u = va < 0.5 ? 2 * va * va : 1 - 2 * (1 - va) ** 2;
      giro.rotation.y = (u < 0.5 ? u : u - 1) * Math.PI;
      if (va === 1) giro.rotation.y = 0;
      return true;
    },
    destruye() { mapa.dispose(); caras.dispose(); letras.material.dispose(); },
  };
}

/** El banderín que deja cada compra: se queda donde se llegó con ella. */
export function banderin() {
  const m = new Modelo(), alto = 2.15, f = new T.Shape().moveTo(0, 0).quadraticCurveTo(0.42, 0.1, 0.98, -0.03).lineTo(0.74, 0.3).lineTo(1, 0.62).quadraticCurveTo(0.42, 0.74, 0, 0.64).lineTo(0, 0);
  m.cil(0.05, 0.04, alto, '#8a5a34', { y: alto / 2, n: 7 }).esfera(0.085, '#ffce5a', { y: alto + 0.04, n: 9 }).placa(f, 0.04, '#ff8420', { x: 0.03, y: alto - 0.74, z: -0.02, bisel: 0.01 });
  for (const [a, b, r] of [[0.1, 0.08, 0.12], [-0.12, 0.05, 0.1], [0.02, -0.13, 0.11]]) m.pon(new T.IcosahedronGeometry(r, 0), '#a3adab', { x: a, y: 0.03, z: b, sy: 0.7 });
  return m.geometria();
}
