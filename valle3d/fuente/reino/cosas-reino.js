// Lo que los del reino sacan a la plaza: el libro que vuela y la ventana de piedra donde se prueba el vitral.
import * as T from 'three';
import { enConcha } from './bichos.js';
import { AZUL, ORO, PIEDRAO, PIZARRA, VINO } from './costura.js';
import { REPISA } from './mazo.js';
import { arma } from './enseres.js';
import { mezcla, Modelo } from './util.js';

const { PI } = Math;
/** Un libro que vuela con las tapas. `userData.abre(a)`: a, el ángulo de cada ala; 0, plano; 1.45, cerrado. En metros. */
export function libroVivo(color = VINO) {
  const g = new T.Group(), alas = [-1, 1].map((l) => {
    const m = new Modelo();
    m.bloque(0.34, 0.03, 0.44, color, { x: 0.18 * l, r: 0.012 });
    for (let i = 0; i < 3; i++) m.en({ rz: l * (0.1 + 0.13 * i) }, () => m.bloque(0.3 - i * 0.02, 0.012, 0.39, i % 2 ? '#fff4dc' : '#fbe9c4', { x: (0.17 - i * 0.008) * l, y: 0.022 + 0.004 * i, r: 0.004 }));
    m.bloque(0.05, 0.034, 0.05, ORO, { x: 0.33 * l, z: 0.2, r: 0.01 }).bloque(0.05, 0.034, 0.05, ORO, { x: 0.33 * l, z: -0.2, r: 0.01 });
    const o = arma(m);
    g.add(o);
    return o;
  }), lomo = new Modelo();
  lomo.tubo([[0, 0, -0.22], [0, 0, 0.22]], 0.035, color, { n: 8, tramos: 2 }).tubo([[0, 0.01, 0.2], [0.02, 0, 0.32], [0, -0.03, 0.4]], 0.014, ORO, { n: 5, tramos: 6 });
  g.add(arma(lomo));
  g.userData.abre = (a) => { alas[0].rotation.z = -a; alas[1].rotation.z = a; };
  g.userData.abre(0.3);
  return g;
}
/** La ventana: un pie de sillares con su repisa y, encima, la piedra calada con el hueco del rombo a `HUECO` metros del suelo. */
export const HUECO = 2.12;
export { REPISA };
export function ventana() {
  const m = new Modelo(), S = '#ecdfc4', S2 = '#dccfb2';
  for (const [y, l] of [[0.2, [[-0.34, 0.64], [0.34, 0.64]]], [0.6, [[-0.5, 0.32], [0, 0.62], [0.5, 0.32]]], [1, [[-0.34, 0.64], [0.34, 0.64]]]]) for (const [x, w] of l) m.bloque(w, 0.38, 0.5, (x + y) % 0.5 > 0.25 ? S : S2, { x, y, r: 0.035 });
  m.bloque(2.4, 0.16, 0.64, '#fbf3df', { x: -0.4, y: REPISA - 0.08, r: 0.04 });
  // La piedra calada: un arco con el hueco del rombo.
  const f = new T.Shape(), h = new T.Path(), l = 0.43, W = 0.68;
  f.moveTo(-W, REPISA); f.lineTo(W, REPISA); f.lineTo(W, HUECO + 0.1); f.quadraticCurveTo(W, HUECO + 0.6, 0, HUECO + 0.9); f.quadraticCurveTo(-W, HUECO + 0.6, -W, HUECO + 0.1); f.lineTo(-W, REPISA);
  h.moveTo(0, HUECO + l); h.lineTo(-l, HUECO); h.lineTo(0, HUECO - l); h.lineTo(l, HUECO); h.lineTo(0, HUECO + l);
  f.holes.push(h);
  m.placa(f, 0.3, S, { curva: 10, z: -0.15 });
  m.tubo([[0, HUECO + l + 0.05, 0.17], [-l - 0.05, HUECO, 0.17], [0, HUECO - l - 0.05, 0.17], [l + 0.05, HUECO, 0.17]], 0.035, PIEDRAO, { n: 6, tramos: 60, cerrado: true, tension: 0 });
  // Lo que ya está puesto: dos vidrios chicos abajo, y la escuadra apoyada.
  for (const [x, c] of [[-0.46, AZUL], [0.46, VINO]]) m.torno([[0, -0.04], [0.13, -0.04], [0.13, 0.04], [0, 0.04]], c, { x, y: REPISA + 0.3, z: 0.13, rx: PI / 2, n: 18 }).torno([[0.13, -0.05], [0.17, 0], [0.13, 0.05]], PIZARRA, { x, y: REPISA + 0.3, z: 0.14, rx: PI / 2, n: 18 });
  return arma(m);
}

// ── Navidad, del 1 de diciembre al 6 de enero ── Nadie se pone gorro: todos llevan ya algo en la cabeza.
/** Un ramito de acebo: tres hojas y tres frutitos. En medidas de oso; mira hacia +z. */
export function acebo(s = 1) {
  const m = new Modelo();
  m.en({ s }, () => {
    for (const [rz, k, c] of [[0.95, 1, '#2f7a48'], [-0.95, 1, '#38895a'], [0.02, 0.86, '#256a3c']]) m.en({ rz, s: k }, () => {
      const f = new T.Shape(); f.moveTo(0, 0); for (const l of [1, -1]) for (let i = 0; i < 4; i++) { const y = l > 0 ? i : 3 - i, a = [1.9, 7.2, 10.8, 14][y], w = [2.6, 3.4, 2.6, 0][y]; f.lineTo(l * w, a); if (l > 0 && i < 3) f.lineTo(l * w * 0.62, a + 1.7); else if (l < 0 && i < 3) f.lineTo(l * [2.6, 3.4, 2.6][2 - i] * 0.62, [1.9, 7.2, 10.8][2 - i] + 1.7); } f.lineTo(0, 0);
      m.placa(f, 0.7, c, { curva: 2 });
      m.tubo([[0, 0.5, 0.9], [0, 12.6, 0.9]], 0.3, '#cfe3b8', { n: 4, tramos: 2 });
    });
    for (const [x, y] of [[-1.9, 0.6], [1.9, 0.4], [0, 2.6]]) m.esfera(1.75, '#d9382f', { x, y, z: 1.9, n: 10 });
  });
  return arma(m);
}
/** Los foquitos de la concha: un cable que sigue la espiral por los dos lados. En medidas del caracol, para colgar de su concha. */
export function foquitosDeConcha() {
  const m = new Modelo(), v = new Modelo(), N = 26, C = ['#ff8a5c', '#ffd36b', '#8fd6ff', '#9fe3a0'];
  for (const l of [-1, 1]) {
    const q = (t) => l * (0.62 + 0.16 * Math.sin(t * 46));
    m.tubo(Array.from({ length: 80 }, (_, i) => { const t = 0.03 + (i / 79) * 0.72; return enConcha(t, q(t), 0.5); }), 0.42, '#2f5a3c', { n: 4, tramos: 120 });
    for (let i = 0; i < N; i++) { const t = 0.035 + (i / (N - 1)) ** 1.1 * 0.7, p = enConcha(t, q(t), 1.5); v.esfera(mezcla(1.9, 1.1, i / N), C[i % 4], { x: p[0], y: p[1], z: p[2], n: 8 }); }
  }
  const g = arma(m, v);
  g.position.set(0, -14, 15);
  return g;
}
