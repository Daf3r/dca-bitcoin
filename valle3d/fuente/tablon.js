// El tablón de la plaza, a la salida del pueblo, junto al arranque del sendero: dos estampas enmarcadas bajo un techito. En la app se toca y
// abre las estampas de cuerpo entero.
import * as T from 'three';
import { mate } from './materiales.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';

export const TABLON = [-17.5, 97.1];
const MAD = '#a9683a', MADO = '#6e4026', TEJA = '#1d7f80', ORO = '#f0b94e';
/** `laminas`: las dos imágenes. Si no llegan, los marcos llevan una montaña pintada. */
export function tablon(laminas, listo) {
  const m = new Modelo(), G = new T.Group(), az = semilla(12), y = altura(...TABLON), W = 3.9;
  for (const s of [-1, 1]) m.bloque(0.26, 3.1, 0.26, MADO, { x: s * 1.72, y: 1.35, r: 0.05 }).bloque(0.46, 0.34, 0.46, '#a5b0b0', { x: s * 1.72, y: 0.06, r: 0.08 });
  // El tablero, de tres tablas, con su marco.
  for (let i = 0; i < 4; i++) m.bloque(W - 0.3, 0.44, 0.1, ['#c98f56', '#d5a068', '#c08048', '#d0985e'][i], { y: 1.06 + i * 0.45, z: 0.04, r: 0.02 });
  for (const yy of [0.8, 2.66]) m.bloque(W, 0.16, 0.24, MAD, { y: yy, z: 0.05, r: 0.04 });
  for (const s of [-1, 1]) m.bloque(0.16, 1.9, 0.24, MAD, { x: s * (W / 2 - 0.08), y: 1.73, z: 0.05, r: 0.04 });
  // El techito a dos aguas, de tejas, con su remate.
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (i + 0.5) / 3; m.bloque(0.92, 0.13, 1.25, i % 2 ? '#1a7274' : '#23908f', { x: s * 2.3 * (1 - q), y: 2.86 + 0.86 * q, z: 0.02, rz: -s * 0.36, r: 0.04 }); }
  m.bloque(0.34, 0.2, 1.4, '#125a5e', { y: 3.8, z: 0.02, r: 0.06 });
  const f = new T.Shape().moveTo(-1.85, 0).lineTo(1.85, 0).lineTo(0, 0.7).lineTo(-1.85, 0), e = new T.Shape();
  m.placa(f, 0.1, '#f4dfb6', { y: 2.78, z: 0.34 }).placa(f, 0.1, '#f4dfb6', { y: 2.78, z: -0.4 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + Math.PI / 2, r = i % 2 ? 0.1 : 0.23; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  m.placa(e, 0.06, ORO, { y: 3.06, z: 0.44 });
  // Los marcos dorados y unas matas al pie.
  const fotos = [];
  for (const s of [-1, 1]) {
    m.bloque(1.5, 1.5, 0.08, ORO, { x: s * 0.84, y: 1.73, z: 0.13, r: 0.03 }).bloque(1.36, 1.36, 0.06, '#5a3522', { x: s * 0.84, y: 1.73, z: 0.16, r: 0.02 });
    if (!laminas) {
      const c = s < 0 ? ['#527c9c', '#e8f1f6'] : ['#185c53', '#f3dca6'], p = new T.Shape().moveTo(-0.6, -0.6).lineTo(-0.6, -0.3).lineTo(-0.1, 0.36).lineTo(0.18, 0.02).lineTo(0.34, 0.2).lineTo(0.6, -0.24).lineTo(0.6, -0.6);
      m.bloque(1.2, 1.2, 0.04, c[1], { x: s * 0.84, y: 1.73, z: 0.19, r: 0.01 }).placa(p, 0.02, c[0], { x: s * 0.84, y: 1.73, z: 0.21 });
    } else fotos.push(s * 0.84);
    for (let i = 0; i < 5; i++) m.pon(new T.IcosahedronGeometry(0.2 + az() * 0.14, 1), i % 2 ? '#5fa84e' : '#76b855', { x: s * (1.6 + (az() - 0.5) * 0.8), y: 0.1, z: 0.28 + az() * 0.3, sy: 0.8 });
    m.esfera(0.08, '#ffd05a', { x: s * 1.5, y: 0.34, z: 0.52, n: 8 }).esfera(0.08, '#ff8f7a', { x: s * 1.86, y: 0.3, z: 0.5, n: 8 });
  }
  const malla = new T.Mesh(m.geometria(), mate());
  malla.castShadow = malla.receiveShadow = true;
  G.add(malla);
  laminas?.forEach((url, i) => new T.TextureLoader().load(url, (t) => {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const p = new T.Mesh(new T.PlaneGeometry(1.24, 1.24), mate({ vertexColors: false, map: t }));
    p.position.set(fotos[i], 1.73, 0.2);
    p.receiveShadow = true;
    G.add(p);
    listo?.();
  }, undefined, () => {}));
  G.position.set(TABLON[0], y, TABLON[1]);
  G.rotation.y = -0.1;
  G.traverse((o) => o.layers.set(1));
  return G;
}
