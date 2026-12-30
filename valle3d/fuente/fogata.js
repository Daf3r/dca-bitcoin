// La fogata del viernes (471): en el prado, junto al arranque del camino. La abuela cuenta algo, los oseznos asan bombones y el músico
// toca bajito. Todos oyen el mismo cuento (`CUENTO`): lo que ella hace en cada segundo lo contestan los demás.
import * as T from 'three';
import { suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { fuego } from './enseres-ano.js';
import { hoguera, lena, troncos } from './fogata-piezas.js';
import { TOMA as V } from './gestos.js';
import { Modelo, paso } from './util.js';

const { sin, PI, floor, max } = Math;
/** El centro de la fogata, en el prado. La cámara que la mira (montar.js: `VISTAS`). */
export const FOGATA = [-9, 105.2], MIRADOR = { p: [-10.5, 8.6, 129], o: [-10, 2.7, 101.5], fov: 33 };
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** El bombón es blandito; donde el mapa sabe de materiales, se le dice, o por el color saldría de madera. */
const blando = (m, f) => (m.es ? m.es('algodon', f) : f());
/** La varita con su bombón, en la patita: apunta al fuego. `punta`, la llamita de cuando se prende. */
const varita = (tono) => (lado) => {
  const m = new Modelo(), G = new T.Group();
  m.tubo([[0, -2, -12], [0, 1, 20], [-1.5 * lado, 6, 62]], 1.05, '#7d4d2a', { n: 7, tramos: 6 });
  m.en({ x: -1.5 * lado, y: 6.2, z: 66, rx: PI / 2 - 0.08 }, () => blando(m, () => m.torno([[0, -5.6], [4.4, -5.4], [5.4, -4], [5.5, 4], [4.4, 5.4], [0, 5.6]], tono, { n: 18 }).torno([[5.45, -1.6], [5.62, 0], [5.45, 1.8]], '#c98a4a', { n: 18 })));
  const f = fuego(-1.5 * lado, 8, 66, 0.3);
  G.add(arma(m), f);
  enCapa(G).userData.llama = f;
  return G;
};

/** El cuento dura esto y tiene cuatro partes: empieza en voz baja, crece, da el susto y todos se ríen. */
const CUENTO = 26;
export function fogata({ pieza, lleva }) {
  const [X, Z] = FOGATA, a = (dx, dz) => [X + dx, Z + dz], en = ([x, z], ry, hace) => [x, z, ry, hace, { y: suelo(x, z) }];
  const intriga = (t) => entre(ciclo(t, CUENTO), 7.5, 9, 12.4, 12.9), susto = (t) => entre(ciclo(t, CUENTO), 12.6, 13, 14.2, 15.2), risa = (t) => entre(ciclo(t, CUENTO), 14.8, 15.8, 19.4, 20.6);
  /** Quien oye: se arrima en lo misterioso, se echa atrás con el susto y se ríe. */
  const oye = (f, manos = [V.junta, V.junta], mas = 0) => (t) => {
    const i = intriga(t), s = susto(t), r = risa(t), u = ciclo(t, CUENTO);
    return {
      propio: true, cielo: 0.5 * s, baja: 0.35 * i, gira: mas * (1 - s) + 0.12 * sin(t * 0.4 + f), mece: 0.28 * sin(t * 0.9 + f) * (1 - i) + r * 0.9 * sin(t * 6.4 + f),
      manos: manos.map((m) => ({ capas: [[m, 1], [V.boca, m === V.junta ? s : 0]] })), brinca: u > 12.7 + f * 0.05 && u < 13.3 + f * 0.05 ? (u - 12.7 - f * 0.05) / 0.6 : 0,
    };
  };
  const cuenta = (t) => {
    const u = ciclo(t, CUENTO), i = intriga(t), s = susto(t), r = risa(t), habla = entre(u, 0.4, 1.2, 6.8, 7.6) + entre(u, 20.8, 21.6, 24.8, 25.8), v = 0.5 + 0.5 * sin(t * 1.9);
    const mano = (k) => ({ capas: [[V.junta, 1], [V.abre, habla * (k ? v : 1 - v) * 0.8], [k ? V.boca : V.junta, i], [V.redoble, s]] });
    return { propio: true, manos: [mano(0), mano(1)], baja: 0.4 * i - 0.1 * habla, cielo: 0.45 * s, gira: habla * 0.42 * sin(t * 0.75) + i * 0.3 * sin(t * 0.5), mece: 0.3 * sin(t * 1.1) + r * 0.9 * sin(t * 6.2), brinca: u > 12.6 && u < 13.2 ? (u - 12.6) / 0.6 : 0 };
  };
  // Asar bombones: se acerca al fuego y lo mira. Al del osezno se le prende la punta, lo saca y lo sopla.
  const ARDE = 34, llama = (t) => entre(ciclo(t, ARDE), 21, 21.5, 24.6, 24.8);
  const asa = (f, lado, arde) => (t, s) => {
    const u = ciclo(t + f, 13), mira = entre(u, 8.4, 9.4, 11.4, 12.4) * (arde ? 1 - paso(0, 0.1, entre(ciclo(t, ARDE), 19.4, 20, 27, 28)) : 1), l = arde ? entre(ciclo(t, ARDE), 21.6, 22.3, 26, 27) : 0, sopla = arde ? entre(ciclo(t, ARDE), 22.8, 23.3, 24.7, 25.2) : 0, h = oye(f, [V.junta, V.junta], 0)(t, s), m = [h.manos[0], h.manos[1]];
    m[lado] = { capas: [[V.vaso, 1], [V.brindis, 0.55 * mira], [V.caja, l], [V.bocado, sopla * 0.35]] };
    return { ...h, manos: m, cielo: h.cielo + 0.25 * mira, baja: h.baja + 0.5 * sopla + 0.12 * (1 - mira), mece: h.mece + (arde ? 0.25 * sopla * sin(t * 14) : 0) };
  };
  const palos = () => [lleva('osezna', 'varita', 0, varita('#fdeed6'), V.vaso), lleva('osezno', 'varita', 1, varita('#f0cf9c'), V.vaso)];
  return () => ({
    luz: [X, suelo(X, Z) + 1.9, Z + 0.5, 11],
    aparta: { globero: [-28.8, 101.2] }, // en diciembre se pone por aquí (momentos.js): esa noche, a la plaza
    estan: {
      abuela: en(a(0.1, -3.5), 0.0, cuenta), cartero: en(a(-2.9, -2.9), 0.42, oye(1, [V.calienta, V.calienta], 0.45)), panadera: en(a(2.2, -3.1), -0.3, oye(2, [V.junta, V.junta], -0.45)),
      musico: en(a(-5.4, -1.3), 0.7, (t) => ({ toca: 1, propio: true, mece: 0.6 * sin(t * 1.5), gira: 0.2 * risa(t) })), maestra: en(a(5.4, -1.2), -0.75, oye(3, [V.junta, V.junta], -0.2)),
      osezna: en(a(-2.75, 0.75), 1.12, asa(0, 0, false)), osezno: en(a(2.75, 0.75), -1.12, asa(5, 1, true)),
    },
    saca: () => [pieza('fogata', hoguera, X, suelo(X, Z), Z), pieza('leña', lena, X + 4.9, suelo(X + 4.9, Z + 2.3), Z + 2.3, -0.5), pieza('troncos de la fogata', () => troncos([[X - 4.3, Z - 3.2, 0.55, 2.6, 0.36], [X + 4.4, Z - 3.1, -0.55, 2.6, 0.36]]), 0, 0, 0)],
    lleva: palos,
    mueve(t) { const k = llama(t); palos().forEach((o, i) => { const f = o.children[0].userData.llama; f.visible = i === 1 && k > 0.02; f.material.uniforms.uCrece.value = max(k, 0.01); }); }, // crece desde el bombón, no por la varita
  });
}
