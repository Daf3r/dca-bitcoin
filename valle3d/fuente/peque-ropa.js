// (760) El hermano más chico, el que llegó de último: es un oso como sus hermanos (el mismo pelo y el mismo esqueleto), pero cosido como un peluche: orejas y colita de pelusa, el hocico grande con la sonrisa
// cosida, más panza que pecho, plantas y palmas negras con sus puntadas, y un redondel rojo con la montañita. Va sin ropa. Llega en el archivo aparte del cachorrito (peluche.js): quien no lo baja, no lo paga.
import * as T from 'three';
import { mezcla, tabla } from './util.js';

const HILO = '#22304f', PLANTA = '#2b2a33', OJOS = 7, OREJA_I = 15, OREJA_D = 16, OJO_Y = 73.2, OJO_Z = 20, HONDO = 0.93;
const { abs, atan2, cos, hypot, max, PI, sign, sin, sqrt } = Math;

/** Una bolita de pelo largo, de una sola malla: la orilla sube y baja en mechones suaves, cada uno de su ancho y de su largo, y por dentro queda lisa. */
const MECHONES = [[-2.15, 0.62, 0.55], [-1.5, 0.78, 0.95], [-0.72, 0.62, 0.7], [-0.12, 0.84, 1.15], [0.72, 0.6, 0.75], [1.32, 0.8, 1], [2.1, 0.6, 0.55]];
function pelusa(m, r, color, alza = 0.24, sz = 0.6) {
  const g = new T.SphereGeometry(1, 60, 18), p = g.attributes.position;
  g.rotateX(PI / 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = atan2(x, y);
    let onda = 0;
    // Cada mechón cae un poco hacia afuera: su lado de arriba baja despacio y el de abajo, más rápido.
    for (const [c, w, h] of MECHONES) { const u = (a - c) / w, v = max(0, 1 - abs(u * (u * sign(c) > 0 ? 1.5 : 0.95)) ** 1.35); onda = max(onda, h * v * v * (3 - 2 * v)); }
    const k = r * (1 + alza * onda * hypot(x, y) ** 7);
    p.setXYZ(i, x * k, y * k, p.getZ(i) * r * sz);
  }
  g.computeVertexNormals();
  m.pon(g, color);
}

/** El cuerpo: más bajito de pecho y con más panza que el de sus hermanos. */
const ancho = tabla([[9.4, 12], [11.4, 17.6], [14.5, 21.4], [21, 24.8], [27.5, 25.2], [34.5, 22.8], [42, 18.4], [48.5, 13]]);
const PANZA = [[0, 8.8], [7, 8.9], ...Array.from({ length: 21 }, (_, i) => { const y = mezcla(9.4, 48.5, (i / 20) ** 1.25); return [ancho(y), y]; }), [0, 54]];

export function vistenPeque({ base, ovalo, trazo, caraZ, mofle, montanita, PELO, PATA_I, PATA_D, PIE_I, PIE_D, CUERPO, CABEZA }) {
  const felpaZ = (x, y) => 19.4 + 17 * sqrt(max(0, 1 - (x / 17.8) ** 2 - ((y - 60) / 12) ** 2));
  const bola = (m, color, x, y, z, sx, sy, sz, n = 18, mas) => m.pon(new T.SphereGeometry(1, n, Math.round(n * 0.7)), color, { x, y, z, sx, sy, sz, ...mas });
  const puntada = (m, l) => m.tubo(l, 0.5, HILO, { n: 5, tramos: 9 });

  const patas = (sentado) => (m) => {
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? PATA_I : PATA_D;
      const x = 10.2 * l;
      if (sentado) m.tubo([[11 * l, 13, 4], [16.5 * l, 10, 12], [19 * l, 9, 18]], (t) => 9.2 - 0.6 * t, PELO, { n: 12, tramos: 8 }); else m.cil(8.2, 8.6, 15, PELO, { x: 9.6 * l, y: 13, n: 16 });
      m.hueso = l < 0 ? PIE_I : PIE_D;
      if (sentado) m.en({ x: 19.6 * l, y: 9.6, z: 22, rz: -0.22 * l, ry: 0.2 * l, rx: -0.12 }, () => {
        bola(m, PELO, 0, 0.6, 0, 9.8, 10.6, 6.4, 22);
        m.sin(() => { bola(m, PLANTA, 0, -2.4, 5.2, 5.4, 4, 1.5); for (const d of [-1, 1]) puntada(m, [[2.6 * d, 4.4, 6.1], [3 * d, 6.8, 5.4], [3.1 * d, 9, 4.1]]); });
      }); else {
        bola(m, PELO, x, 4.9, 4, 9, 6.6, 11.6);
        m.sin(() => { bola(m, PLANTA, x, -0.4, 3, 5.6, 1.7, 6.4, 14); for (const d of [-1, 1]) puntada(m, [[x + 2.7 * d, 9.6, 11.4], [x + 3 * d, 7.6, 13.9], [x + 3 * d, 4.8, 15.1]]); });
      }
    }
  };
  /** La palma: negra, como la planta, con dos puntadas donde nacen los dedos. */
  const enPalma = (m) => (gr, cierra) => { if (cierra < 0.6) m.sin(() => bola(m, PLANTA, 0, 2 * gr, 4.5 * gr, 4.1 * gr, 3.1 * gr, 1.35 * gr, 14)); };

  const cabeza = (m) => {
    m.hueso = CABEZA;
    const g = new T.SphereGeometry(1, 32, 22), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * 30 * (1 + mofle(71 + y * 26.5) * abs(x)), 71 + y * 26.5, p.getZ(i) * 27); }
    g.computeVertexNormals();
    m.pon(g, PELO);
    bola(m, '#fff6e8', 0, 60, 19.4, 17.8, 12, 17, 28);
    m.sin(() => {
      bola(m, '#1b1518', 0, 67.6, 32.6, 5.9, 4.8, 4.4, 20);
      bola(m, '#d9d3dc', -1.8, 70, 35.7, 2.1, 1.1, 0.8, 10, { rx: -0.5 });
      trazo(m, [[0, 63.4], [0, 60]], 0.6, felpaZ, 0.12, HILO);
      // La sonrisa sube más de un lado, como en el de verdad, y cierra con su hoyuelo.
      trazo(m, [[-6.8, 60], [-5, 57.6], [-2.4, 57.3], [0, 60], [2.4, 56.9], [5.8, 56.4], [8.8, 58.6], [10, 61.6]], 0.64, felpaZ, 0.12, HILO);
      trazo(m, [[8.7, 62], [10.1, 61.9], [11.3, 61.2]], 0.5, felpaZ, 0.12, HILO);
    });
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? OREJA_I : OREJA_D;
      m.en({ x: 28.6 * l, y: 83.5, z: -4, rz: -0.86 * l, ry: 0.12 * l }, () => { pelusa(m, 8.4, PELO); m.sin(() => bola(m, '#fbdccb', 0, -0.8, 3.4, 5, 5, 2.1)); });
      m.hueso = CABEZA;
      m.sin(() => ovalo(m, 21.2 * l, 65, 4.6, 3.5, caraZ, 0.55, '#f7a68e'));
      const x = 11.2 * l, y = OJO_Y;
      m.hueso = OJOS;
      m.sin(() => {
        // Los párpados esperan dentro de la cabeza hasta que se duerme, como los de sus hermanos: con su hilo, y más anchos que el ojo.
        m.tubo([[-4.3, 0.7], [-2.4, -1.3], [0, -2], [2.4, -1.3], [4.3, 0.7]].map(([u, v]) => [x + u, y - v, 2 * OJO_Z - caraZ(x + u, y + v) - 0.45]), 0.85, HILO, { n: 6, tramos: 10 });
        m.en({ x, y, z: caraZ(x, y) - 0.3, ry: 0.4 * l, rx: -0.06 }, () => {
          bola(m, '#1b2540', 0, 0, 0, 3.7, 4.7, 1.9);
          bola(m, '#ffffff', -1.3, 1.9, 1.55, 1.55, 1.8, 0.7, 10);
          bola(m, '#ffe9dd', 1.4, -2.2, 1.5, 0.75, 0.85, 0.5, 8);
        });
      });
    }
    m.orejas = [[-23.5, 78.5, -4], [23.5, 78.5, -4]];
  };

  /** El redondel del pecho, con su arquito encima. */
  const redondel = (m) => {
    const A = 0.5, y = 37, R = ancho(y) + 0.35;
    m.sin(() => m.en({ x: sin(A) * R, y, z: cos(A) * R * HONDO, ry: A, rx: -0.44 }, () => {
      m.pon(new T.CylinderGeometry(5.4, 5.4, 0.9, 28), '#d8322f', { z: 0.4, rx: PI / 2 });
      m.pon(new T.TorusGeometry(6.5, 1.15, 8, 22, 1.9), '#2fb3bb', { z: 0.5, rz: (PI - 1.9) / 2, sz: 0.55 });
      montanita(m, -0.2, -0.3, 0.4, () => 0.86, 0.12, '#fffaf0', '#fffaf0');
    }));
  };
  const arma = (sentado) => (m) => {
    base(m, { sentado, patas: patas(sentado), careta: true, orejas: 'no', ojos: 'no', cejas: false, cola: false, brazos: [-1, 1].map((l) => ({ guante: PELO, enPalma: enPalma(m), ...(sentado && { codo: [25.5 * l, 33, 5], mano: [18 * l, 25, 15.5], dedos: [-0.72 * l, -0.2, 0.62], palma: [0, -0.8, -0.5], cierra: 0.3 }) })) }, () => {
      m.partes.length -= 2; // el torso y el cuello de sus hermanos: el suyo tiene más panza
      m.torno(PANZA, PELO, { sz: HONDO, n: 34 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });
      m.en({ y: 17.4, z: -23.2, rz: PI, rx: 0.32 }, () => pelusa(m, 6.4, PELO, 0.3, 0.85));
      redondel(m);
    });
    m.partes.pop(); // y la cabeza
    m.en({ y: sentado ? -9 : 0 }, () => cabeza(m));
    m.hueso = CUERPO;
  };
  return { peque: arma(true), pequePie: arma(false) };
}
