// (584) El Cipitío, de las leyendas de El Salvador: chiquito, panzón, descalzo y con un sombrero de palma enorme. Aquí es un osito travieso, y
// nada más. Lo de los pies al revés se cuenta en uno de los cuentos. `osos.js` presta sus herramientas.
import { mezcla } from './util.js';

const { sin, cos, max, PI } = Math;
export const vistenCuento = ({ base, prenda, sombrero, panuelo, enTorso, FONDO, PELO }) => ({
  cipitio(m) {
    const MANTA = '#fbf3df', HILO = '#e2d3ac';
    base(m, { orejas: 'ala', boca: 'diente', pantalon: '#3f86b8', cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: MANTA, puno: HILO, largo: 0.5, codo: [27 * l, 32, 6], mano: [24 * l, 23, 13], cierra: 0.42 })) }, () => {
      // La camisa le queda corta: por debajo se le ve la panza.
      m.esfera(1, PELO, { y: 27, z: 5, sx: 21.6, sy: 10.5, sz: 20.6, n: 28 });
      prenda(m, MANTA, 31);
      m.torno([[23.4, 30.4], [25, 31], [24.6, 32.6]], HILO, { sz: FONDO + 0.03, n: 34 });
      panuelo(m, '#d9402f');
      m.sin(() => { m.esfera(1.5, '#e3b7a0', { y: 26, z: 25.4, sz: 0.5, n: 10 }).bloque(6.4, 6, 0.7, '#ffc53a', { x: 9, y: 13.4, z: enTorso()(9, 14) - 0.6, r: 0.5 }); for (const y of [35.5]) m.esfera(1.2, '#a8733f', { y, z: enTorso(0.8)(0, y), sz: 0.6, n: 10 }); });
    });
    const alza = (a, v) => v * v * (2.6 * sin(a * 2 + 0.6) - 4.5 + 3 * max(0, cos(a))) + mezcla(0, 1, v) * sin(a * 5) * 0.6;
    sombrero(m, { ala: '#f2d894', copa: '#fbe6ab', cinta: '#c9432f', de: 'paja', r1: 64, alto: 36, punta: 0.52, alza });
    // La orilla, ribeteada de rojo: de noche y de lejos es lo que se le ve.
    m.en({ y: 85.8, z: -1, rx: -0.07 }, () => m.tubo(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 2 * PI; return [sin(a) * 63.4, alza(a, 1) + 0.4, cos(a) * 63.4 * 0.94]; }), 1.9, '#d9402f', { n: 7, tramos: 96 }));
  },
});
