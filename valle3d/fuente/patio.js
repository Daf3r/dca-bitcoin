// (570, 571) Lo que pasa en el patio de la escuela. En enero, el primer día, la maestra mide a los oseznos contra el marco de la puerta; una vez
// al mes, los dos pintan en la pared lo que pasó en el pueblo. Cuándo toca lo dice app/static/escuela-3d.js.
import { LLEVA, talla } from '../../app/static/escuela-3d.js';
import { arma } from './enseres.js';
import { BASE, deEscuela, ESCUELA, FRENTE, MARCO, PARED, PISO_E } from './escuela.js';
import { TOMA as V } from './gestos.js';
import { MURAL } from './mural.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { PI, abs, hypot, max, min, sin } = Math, ciclo = (t, c) => ((t % c) + c) % c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** A qué altura se pisa delante de la puerta: la entrada, su escalón o el suelo. En metros de la escuela. */
function piso(x, z) {
  const [a, b] = deEscuela(x, z), arriba = min(1.65 - abs(x), FRENTE + 1.37 - z), medio = min(2.05 - abs(x), FRENTE + 1.96 - z), suelo = altura(a, b);
  return max(suelo, mezcla(mezcla(suelo, PISO_E - 0.17, paso(-0.25, 0.1, medio)), PISO_E, paso(-0.25, 0.1, arriba)));
}
/**
 * Alguien que en la vuelta va de una parada a otra: `[sale, llega, x, z, mira]`, en metros de la escuela. Lo deja en su sitio y dice cuánto anda.
 * @param {number} u por dónde va la vuelta @param {number} C lo que dura
 */
function anda(s, u, C, paradas, piso1 = piso) {
  let i = paradas.length - 1;
  while (i > 0 && u < paradas[i][0]) i--;
  const [t0, t1, x, z, r] = paradas[i], [, , x0, z0, r0] = paradas[(i + paradas.length - 1) % paradas.length], k = paso(t0, t1, u), L = hypot(x - x0, z - z0), va = L > 0.05 ? entre(u, t0, t0 + 0.35, t1 - 0.35, t1) : 0, [a, b] = [mezcla(x0, x, k), mezcla(z0, z, k)];
  const [mx, mz] = deEscuela(a, b), rumbo = Math.atan2(x - x0, z - z0), g = (p, q, w) => { let d = (q - p) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return p + d * w; };
  s.obj.position.set(mx, piso1(a, b), mz);
  s.obj.rotation.set(0, ESCUELA[2] + (L > 0.05 ? g(g(r0, rumbo, paso(t0 - 0.3, t0 + 0.4, u)), r, paso(t1 - 0.4, t1 + 0.3, u)) : r), 0);
  void C;
  return { anda: va, zanco: (k * L) / (2 * (s.alto / 3.55)) };
}

/** La regla que la maestra pone encima de la cabeza, al ras. */
const regla = (l) => { const m = new Modelo(); m.bloque(56, 3, 8, '#efc06c', { x: l * 19, y: 1.6, z: 1, r: 0.7 }); for (let i = 0; i < 13; i++) m.caja(0.8, i % 4 ? 1.5 : 2.6, 0.3, '#6b3a1c', { x: l * 19 - 25 + i * 4.2, y: 1.6, z: 5.1 }); return arma(m); };
/** El pincel, con su pintura fresca; el bote, con el asa en la patita. */
const brocha = (tono) => () => { const m = new Modelo(); m.tubo([[0, -3, -13], [0, 0, 0], [0, 2, 16]], 1.2, '#c98a4a', { n: 8, tramos: 6 }); m.cil(1.7, 2.2, 4.4, '#cfd6da', { y: 2.5, z: 18, rx: PI / 2 - 0.12, n: 12 }); m.en({ y: 3.2, z: 23.4, rx: PI / 2 - 0.12 }, () => m.torno([[0, -3.6], [2.4, -3.2], [3, 0], [1.9, 3.6], [0, 5.4]], tono, { n: 14 })); return arma(m); };
const bote = () => { const m = new Modelo(); m.tubo([[-7, -9, 0], [-5.4, -2, 0], [0, 0.6, 0], [5.4, -2, 0], [7, -9, 0]], 0.55, '#8d979c', { n: 6, tramos: 16 }).cil(6.6, 7.4, 13, '#e6ebee', { y: -15, n: 20 }).cil(6.9, 7.2, 5, '#3f86c6', { y: -15.4, n: 20 }).torno([[7.4, 0], [7.8, 0.5], [7.4, 1]], '#cfd6da', { y: -9, n: 20 }).cil(6.7, 6.7, 0.5, '#f5872b', { y: -9.3, n: 20 }); return arma(m); };
/** La banca de tablas para alcanzar la fila de arriba; las patas bajan hasta el suelo, que ahí va en cuesta. */
const ALTO_BANCA = 0.72;
function banca(x, z, y) {
  const m = new Modelo(), L = 5.1;
  m.bloque(L, 0.16, 1.5, '#c98a4c', { y: y - 0.08, r: 0.04 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const px = x + a * (L / 2 - 0.35), pz = z + b * 0.52, h = y - altura(px, pz) + 0.3; m.bloque(0.2, h, 0.2, '#8a5230', { x: px - x, y: y - 0.1 - h / 2, z: pz - z, r: 0.03 }); }
  for (const b of [-1, 1]) m.bloque(L - 0.7, 0.13, 0.1, '#8a5230', { y: y - 0.34, z: b * 0.52, r: 0.03 });
  return arma(m);
}

/** @param {{ pieza: any, lleva: any, hoy: () => { hoy: string, hora: number } }} con */
export function patio({ pieza, lleva, hoy }) {
  const VUELTA = 34, MIDE = 12.4;
  /** Se miden de uno en uno: la osezna a la izquierda, el osezno a la derecha, y la maestra en medio, del lado del otro. */
  function mide() {
    const alto = talla(hoy().hoy), Z1 = FRENTE + 0.86, alza = (q) => ({ en: [46, tope((alto * LLEVA[q]) / 3.408 * 100 + 8.6, 60, 97), 14], dedos: [1, 0.02, 0.12], palma: [0, -1, 0.05], polo: [44, 46, -6] }), arriba = { osezna: alza('osezna'), osezno: alza('osezno') };
    // Cuánto dura arriba la regla, dentro de los segundos que le tocan a cada uno.
    const pone = (w) => entre(w, 1.6, 2.8, MIDE - 3.4, MIDE - 2.4), mitad = VUELTA / 2;
    /** El que se mide: quieto y muy derecho; luego se aparta y mira su raya. El que espera, mira al otro. */
    const osito = (q, l, desde) => (t, s) => {
      const u = ciclo(t - desde, VUELTA), espera = [l * 3.1, FRENTE + 2.7], h = anda(s, u, VUELTA, [[0, 0.01, l * MARCO, Z1, 0], [MIDE, MIDE + 2.1, ...espera, -l * 2.3], [VUELTA - 2.2, VUELTA - 0.1, l * MARCO, Z1, 0]]);
      const w = pone(u), ve = entre(u, MIDE + 2.2, MIDE + 2.6, MIDE + 5.4, MIDE + 6), otro = entre(u, mitad + 1, mitad + 2, VUELTA - 5, VUELTA - 4);
      return { ...h, propio: true, cielo: 0.28 * entre(u, 0.8, 1.5, 3, 4) + 0.2 * ve, baja: -0.02, gira: 0, mece: (1 - w) * (1 - h.anda) * 0.4 * sin(t * 1.6 + l), brinca: u > MIDE - 1.9 && u < MIDE - 0.7 ? ((u - MIDE + 1.9) % 0.6) / 0.6 : 0, saluda: ve * 0.9, brazo: l, manos: otro > 0.02 ? [[V.junta, V.abre, otro * (0.24 + 0.24 * sin(t * 7))], [V.junta, V.abre, otro * (0.24 + 0.24 * sin(t * 7))]] : undefined };
    };
    const maestra = (t, s) => {
      const u = ciclo(t, VUELTA), h = anda(s, u, VUELTA, [[0, 0.01, 0.94, FRENTE + 1.12, -0.42], [MIDE + 1.4, MIDE + 3.6, -0.94, FRENTE + 1.12, 0.42], [VUELTA - 3.2, VUELTA - 1, 0.94, FRENTE + 1.12, -0.42]]);
      const a = pone(u), b = pone(ciclo(t - mitad, VUELTA)), m = (k, q) => ({ capas: [[V.junta, 1], [arriba[q], k]] });
      return { ...h, propio: true, manos: [m(a, 'osezna'), m(b, 'osezno')], gira: -0.5 * a + 0.5 * b, ladea: -0.06 * a + 0.06 * b, baja: 0.1 * max(a, b), mece: (1 - max(a, b)) * 0.4 * sin(t * 1.5) };
    };
    const reglas = [lleva('maestra', 'regla', 0, regla, arriba.osezna), lleva('maestra', 'regla', 1, regla, arriba.osezno)], de = (x, z) => { const [a, b] = deEscuela(x, z); return [a, b, { y: piso(x, z) }]; }, [ax, az, ay] = de(-5.3, FRENTE + 1.7);
    return {
      luz: [...deEscuela(0, FRENTE + 3), 9].flatMap((v, i) => (i === 1 ? [PISO_E + 3, v] : [v])),
      estan: {
        maestra: [0, 0, 0, maestra], osezna: [0, 0, 0, osito('osezna', -1, 0)], osezno: [0, 0, 0, osito('osezno', 1, mitad)],
        abuela: [ax, az, 0.75, (t) => { const k = max(...[0, mitad].map((d) => entre(ciclo(t - d, VUELTA), MIDE - 2.2, MIDE - 1.6, MIDE + 2, MIDE + 3))); return { propio: true, manos: [[V.junta, V.abre, k * (0.24 + 0.24 * sin(t * 7.2))], [V.junta, V.abre, k * (0.24 + 0.24 * sin(t * 7.2))]], mece: 0.4 * sin(t * 1.3) + 0.5 * k * sin(t * 3.6), gira: 0.15 * sin(t * 0.4) }; }, ay],
      },
      lleva: () => reglas,
      mueve(t) { const u = ciclo(t, VUELTA); reglas.forEach((o, i) => { const k = pone(ciclo(u - i * mitad, VUELTA)); o.visible = k > 0.03; o.scale.setScalar(max(0.01, tope(k * 2.2))); }); },
    };
  }
  /** Pintan los dos, uno a cada lado del cuadro del mes; la maestra les tiene el bote. */
  function pinta() {
    const mes = Number(hoy().hoy.slice(5, 7)) - 1, [px, pz, pg] = PARED, c = px + ((mes % 6) - 2.5) * (MURAL.an / 6), arriba = mes < 6, z = pz + 1.35 - (c - px) * sin(pg), yb = arriba ? BASE + ALTO_BANCA : 0, izq = max(c - 1.72, -4.5), der = c + 1.72, y = (x, q) => (arriba ? yb : altura(x, q));
    const PINTA = { en: [24, 64, 45], dedos: [0.12, 0.3, 0.95], palma: [-0.9, 0, 0.1], polo: [42, 44, 4] }, MOJA = { en: [22, 44, 40], dedos: [-0.2, -0.35, 0.95], palma: [-0.9, 0, -0.3], polo: [40, 30, 4] };
    /** Cuatro brochazos, moja el pincel y sigue; a ratos se echa atrás para ver cómo va. */
    const pintor = (l, f) => (t) => {
      const u = ciclo(t + f, 9.5), moja = entre(u, 5.6, 6.1, 6.7, 7.2), ve = entre(u, 7.4, 7.9, 9, 9.4), da = 1 - max(moja, ve), k = 0.5 + 0.5 * sin(t * 5.2 + f), i = l < 0 ? 0 : 1, m = [V.reposa, V.reposa];
      m[i] = { capas: [[PINTA, 1], [V.pregon, da * k * 0.3], [MOJA, moja], [V.reposa, ve * 0.8]] };
      return { propio: true, manos: m, cielo: 0.22 * da, baja: 0.3 * moja, gira: 0.4 * -l * ve, mece: da * 0.7 * sin(t * 2.6 + f), ladea: 0.1 * l * ve };
    };
    // En los meses de la orilla, la maestra va del otro lado: a la derecha no cabe sin taparlos.
    const lado = der + 2.1 > 3.9 ? -1 : 1, mx = lado > 0 ? der + 2.1 : izq - 2.1, en = (x, q, ry, hace, alto) => [x, q, ry, hace, { y: alto ?? altura(x, q) }];
    return {
      luz: [c, BASE + 3.2, z + 2.4, 8],
      estan: {
        osezna: en(izq, z, 1.98, pintor(-1, 0), y(izq, z)), osezno: en(der, z, -1.98, pintor(1, 4.4), y(der, z)),
        maestra: en(mx, z + 1.55, -0.62 * lado, (t) => ({ propio: true, manos: [V.caja, { capas: [[V.junta, 1], [V.abre, 0.5 * entre(ciclo(t, 13), 5, 6, 9, 10)]] }], gira: -0.3 * lado + 0.2 * sin(t * 0.6), mece: 0.4 * sin(t * 1.4) })),
      },
      saca: () => (arriba ? [pieza(`banca ${mes}`, () => banca(c, z, BASE + ALTO_BANCA), c, 0, z, 0)] : []),
      lleva: () => [lleva('osezna', 'brocha', 0, brocha('#e8573c'), PINTA), lleva('osezno', 'brocha', 1, brocha('#3f86d0'), PINTA), lleva('maestra', 'bote', 0, bote, V.caja)],
    };
  }
  return { mide, pinta };
}
