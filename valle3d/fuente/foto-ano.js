// El 31 de diciembre, por la tarde: la foto de fin de año. El pueblo entero posa en dos filas, sobre una tarima y detrás del letrero con el
// año; el fotógrafo pone la cámara a contar, corre a su hueco y llega justo antes del destello. Siempre hay uno que parpadea. Cada año
// cambian de sitio y de gesto (`VARIAS`), y con esa misma composición se hacen las fotos de «La foto de fin de año», en Historia.
import * as T from 'three';
import { gira, paseo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { camara } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { mate } from './materiales.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, max, min } = Math, MADERA = '#a8642f', OSCURA = '#7a4526', ORO = '#ffc53a', CREMA = '#fff4de';
/** El centro del grupo, lo alto de la tarima y dónde queda la cámara. */
const X = -34.6, ATRAS = 101.2, DELANTE = 103.9, ALTO = 0.8, CAJON = [-30.4, 108.4], GIRO = Math.atan2(CAJON[0] - X, CAJON[1] - 102.6);
/** Una vuelta entera, y en qué segundo aprieta, destella y vuelve a su cámara. */
export const VUELTA = 27, APRIETA = 6.2, DESTELLO = 13, VUELVE = 18;
/** Los cuatro repartos, de izquierda a derecha: los de la tarima y los de abajo (el último de abajo es siempre el fotógrafo), y quién parpadea. */
const VARIAS = [
  { atras: ['cartero', 'maestra', 'panadera', 'pescador', 'musico'], delante: ['abuela', 'osezna', 'osezno'], cierra: 'osezno', orejas: 'pescador' },
  { atras: ['pescador', 'panadera', 'musico', 'maestra', 'abuela'], delante: ['cartero', 'osezno', 'osezna'], cierra: 'panadera', orejas: 'pescador' },
  { atras: ['maestra', 'cartero', 'abuela', 'musico', 'panadera'], delante: ['pescador', 'osezna', 'osezno'], cierra: 'pescador', orejas: 'cartero' },
  { atras: ['abuela', 'pescador', 'maestra', 'cartero', 'panadera'], delante: ['musico', 'osezno', 'osezna'], cierra: 'abuela', orejas: 'cartero' },
];
/** Dónde va cada uno: los grandes de abajo, a los lados de la tarima, para no tapar a nadie. */
const SITIO = { atras: [-5.1, -2.55, 0, 2.55, 5.1], delante: [-7.25, -1.28, 1.28, 7.25] };

/** La tarima: dos escalones de tablas, con su guirnalda de papel. */
function tarima() {
  const m = new Modelo(), L = 13.4;
  for (let i = 0; i < 4; i++) m.bloque(L, 0.12, 0.62, i % 2 ? '#b8733a' : '#c07d42', { y: ALTO - 0.06, z: -0.96 + i * 0.64, r: 0.03 });
  m.bloque(L - 0.3, ALTO - 0.12, 2.3, OSCURA, { y: (ALTO - 0.12) / 2, r: 0.04 });
  for (let i = 0; i < 12; i++) m.bloque(0.09, ALTO - 0.14, 0.05, '#5d331c', { x: -L / 2 + 0.6 + i * ((L - 1.2) / 11), y: (ALTO - 0.14) / 2, z: 1.17, r: 0.02 });
  // Las banderitas del frente, colgadas en ondas.
  const C = ['#e0493c', ORO, '#1c9c9c', CREMA, '#3fae6a'];
  for (let i = 0; i < 26; i++) {
    const x = -L / 2 + 0.35 + i * ((L - 0.7) / 25), y = ALTO - 0.04 - 0.07 * Math.abs(sin((i / 25) * PI * 5)), s = new T.Shape([new T.Vector2(-0.2, 0), new T.Vector2(0.2, 0), new T.Vector2(0, -0.36)]);
    m.en({ x, y, z: 1.23, rx: -0.05 }, () => m.placa(s, 0.02, C[i % 5], { curva: 2 }));
  }
  return enCapa(arma(m));
}
/** El letrero del año, de madera pintada. Sin año, queda en blanco (en las fotos lo escribe la app). */
function letrero(anio) {
  const m = new Modelo(), w = 2.5, h = 0.98;
  m.bloque(w, h, 0.12, MADERA, { y: h / 2 + 0.12, r: 0.06 });
  for (const s of [-1, 1]) m.bloque(0.14, 0.5, 0.6, OSCURA, { x: s * (w / 2 - 0.3), y: 0.2, z: -0.2, r: 0.03 }).esfera(0.12, ORO, { x: s * (w / 2 - 0.02), y: h + 0.1, z: 0.04, n: 12 });
  const G = arma(m), c = Object.assign(document.createElement('canvas'), { width: 640, height: 228 }), k = c.getContext('2d');
  k.fillStyle = CREMA;
  k.fillRect(0, 0, 640, 228);
  k.strokeStyle = '#d98a2b';
  k.lineWidth = 7;
  k.beginPath();
  k.roundRect(14, 14, 612, 200, 22);
  k.stroke();
  k.fillStyle = '#b5472f';
  k.font = '700 176px Fraunces, Georgia, serif';
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.fillText(anio, 320, 124);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const cara = new T.Mesh(new T.PlaneGeometry(w - 0.24, h - 0.22).translate(0, h / 2 + 0.12, 0.066), mate({ vertexColors: false, map: t }));
  cara.receiveShadow = true;
  G.add(cara);
  G.rotation.x = -0.06;
  return enCapa(G);
}

/** El destello: uno por vuelta, suave y corto. */
function destello() {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), k = c.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [[0, 1], [0.16, 0.9], [0.4, 0.28], [1, 0]]) g.addColorStop(p, `rgba(255,250,232,${a})`);
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  s.visible = false;
  s.renderOrder = 20;
  s.layers.set(1);
  return s;
}

/** @param {any} c las manos del motor (momentos.js) */
export function fotoDeAno({ pieza }) {
  let brilla = null, camino = null;
  return (dato) => {
    // «frente»: la foto ya tomada, de cara a quien mira, sin la cámara delante y con el letrero en blanco (tomas.json).
    const [anio = '', modo] = String(dato).split(' '), n = Number(anio), R = VARIAS[(Number.isFinite(n) && n ? n : 0) % 4], frente = modo === 'frente', ry = frente ? 0 : 0.34, hueco = [X + SITIO.delante[3], ATRAS + 1.3];
    const enMedio = { x: CAJON[0] + 1.75 * sin(GIRO), z: CAJON[1] + 1.75 * cos(GIRO) };
    camino ??= { va: paseo([[enMedio.x, enMedio.z], [-27.4, 107.4], [-26.7, 104.8], hueco], 3.5), vuelve: paseo([hueco, [-26.7, 104.8], [-27.4, 107.4], [enMedio.x, enMedio.z]], 2.1) };
    const u = (t) => ((t % VUELTA) + VUELTA) % VUELTA;
    /** Cuánto falta y cuánto ha pasado: `lista`, ya posan; `rie`, se relajan. */
    const lista = (v) => paso(9.6, 10.6, v) * (1 - paso(DESTELLO + 0.7, DESTELLO + 1.5, v)), rie = (v) => paso(DESTELLO + 0.9, DESTELLO + 1.7, v) * (1 - paso(17.6, 19, v));
    const posa = (q, i, fila) => {
      const lado = SITIO[fila][i] < 0 ? 1 : -1, chico = q === 'osezna' || q === 'osezno', f = i * 1.7 + (fila === 'atras' ? 0 : 2.3), gesto = [0, 1, 2, 3][(i + (fila === 'atras' ? 0 : 1) + (n || 0)) % 4];
      return (t) => {
        const v = u(t), k = lista(v), r = rie(v), brinco = ((t * 1.7 + f) % 1), nervio = 1 - max(k, r);
        const h = {
          propio: true, mece: nervio * 0.5 * sin(t * 1.1 + f) + r * 0.9 * sin(t * 4.6 + f), gira: nervio * 0.3 * sin(t * 0.7 + f) + (frente ? 0 : 0.24 * k), cielo: 0.08 * k + 0.16 * r,
          duerme: q === R.cierra ? paso(DESTELLO - 0.35, DESTELLO - 0.12, v) * (1 - paso(DESTELLO + 0.35, DESTELLO + 0.6, v)) : 0, ladea: 0.06 * k * lado,
        };
        // Uno le pone orejas al de al lado; los demás, cada quien con su gesto.
        if (q === R.orejas) return { ...h, manos: [V.junta, [V.junta, V.senala, 0.86 * k]] };
        if (chico) return { ...h, saluda: k * (gesto % 2), brazo: 0, manos: gesto % 2 && k > 0.02 ? undefined : [[V.junta, V.abre, r], [V.junta, V.abre, r]], brinca: r > 0.5 ? brinco : 0 };
        if (gesto === 1) return { ...h, saluda: k, brazo: lado, manos: lado > 0 ? [V.junta, null] : [null, V.junta] };
        if (gesto === 2) return { ...h, manos: [[V.junta, V.abre, max(k * 0.8, r * 0.6)], [V.junta, V.abre, max(k * 0.8, r * 0.6)]] };
        return { ...h, manos: [[V.junta, V.boca, r * (i % 2)], V.junta] };
      };
    };
    const retratista = (t, s) => {
      const v = u(t), o = s.obj, corre = v > APRIETA + 0.7 && v < VUELVE, { va, vuelve } = camino, w = corre ? v - APRIETA - 0.7 : v - VUELVE, P = corre || v < APRIETA + 1 ? va : vuelve;
      if (v <= APRIETA + 0.7 || v >= VUELVE + vuelve.dura) {
        // En su cámara: los acomoda con la mano, se agacha a mirar y aprieta.
        const e = v > VUELVE ? v - VUELTA : v, k = paso(0.6, 1.2, e) * (1 - paso(3.4, 4, e)), aprieta = paso(APRIETA - 0.9, APRIETA - 0.2, e);
        o.position.set(enMedio.x, PISO, enMedio.z);
        o.rotation.y = gira(P.en(P === va ? 0 : P.dura)[2], GIRO - PI, v > VUELVE ? paso(0, 0.7, v - VUELVE - vuelve.dura) : 1);
        return { propio: true, manos: [[V.junta, V.abre, k * (0.5 + 0.5 * sin(t * 3.4))], { capas: [[V.junta, 1 - max(k, aprieta)], [V.abre, k * (0.5 - 0.5 * sin(t * 3.4))], [V.enfoca, aprieta]] }], baja: 0.3 * (1 - k), mece: 0.4 * k * sin(t * 1.7) };
      }
      const [x, z, rumbo, d, anda] = P.en(tope(w, 0, P.dura)), k = lista(v), r = rie(v), fin = corre ? paso(P.dura - 0.25, P.dura + 0.45, w) : 1 - paso(0, 0.6, w);
      o.position.set(x, PISO, z);
      o.rotation.y = corre ? gira(rumbo, ry - 0.12, fin) : gira(rumbo, ry - 0.12, fin, 1);
      return { propio: true, anda: max(anda, fin > 0 && fin < 1 ? 0.4 : 0), zanco: d / 2, saluda: k, brazo: 0, mece: r * sin(t * 4.2), gira: frente ? 0 : 0.2 * k, cielo: 0.1 * k + 0.2 * r };
    };
    const estan = { globero: [hueco[0], hueco[1], ry - 0.12, retratista] };
    R.atras.forEach((q, i) => { estan[q] = [X + SITIO.atras[i], ATRAS, ry, posa(q, i, 'atras'), { y: PISO + ALTO }]; });
    R.delante.forEach((q, i) => { estan[q] = i ? [X + SITIO.delante[i], DELANTE + 0.1, ry, posa(q, i, 'delante')] : [X + SITIO.delante[0], ATRAS + 1.3, ry + 0.12, posa(q, i, 'delante')]; });
    return {
      estan,
      saca: () => {
        const l = [pieza('tarima', tarima, X, PISO, ATRAS - 0.1), pieza(`letrero ${frente ? 'blanco' : anio}`, () => letrero(frente ? '' : anio), X, PISO, DELANTE + 1.35)];
        if (frente) return l;
        return [...l, pieza('camara de ano', () => { const g = camara(); brilla = destello(); brilla.position.set(0.56, 2.9, -0.2); g.add(brilla); return g; }, CAJON[0], PISO, CAJON[1], GIRO)];
      },
      mueve(t) {
        const v = u(t) - DESTELLO;
        if (!brilla) return;
        brilla.visible = v > 0 && v < 0.42;
        brilla.scale.setScalar(7.5 * min(1, v / 0.05) * (1 - paso(0.08, 0.42, v)) + 0.01);
      },
    };
  };
}
