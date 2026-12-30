// El observatorio y sus tres barrios. Hay una cuesta de casas en cada
// anillo y una escalinata que baja de la puerta principal hasta el agua.
import * as T from 'three';
import { prisma } from './camino.js';
import { macizo } from './macizo.js';
import { chapitel, ANILES, SILLAR } from './pizarra.js';
import { fbm, mezcla, paso, ruido, tope } from './util.js';
const { sin, cos, atan2, PI, abs, hypot } = Math;

export const perfil = {
  nombre: 'Los jardines de los tres anillos', espejo: 9, // (874) lo que mide menos no sale en el agua
  x: 155,
  y: 402,
  d: 637,
  margen: 7,
  movimiento: `
    float asta = bloque < 1.5 ? -25. : bloque > 2.5 ? 26. : 0.;
    float u = max(0.,q.x-asta);
    float ola = uTiempo*2.8-u*.37+bloque*.7;
    q.z += u*.16*sin(ola);
    q.y += u*(.082*cos(ola*.73)-.043);
  `,
  arma({ m, cipres, az, luz, parte, piel }) {
    const piedra = ['#9c8771', '#f1dec2'],
      oro = '#ffbf52';
    const claro = '#f7ebcb',
      oscuro = '#242749',
      ventana = '#ffbf51',
      viga = '#693e34';
    const punta = new T.OctahedronGeometry(1),
      esfera = new T.IcosahedronGeometry(1);
    const puerto = 0.19;
    // El camino talla un corredor en la peña. Hay rellanos a la salida
    // de la puerta, en la curva y sobre los pilotes del embarcadero.
    const curva = t => puerto + 0.124 * sin(1.63 * PI * t) * sin(PI * t);
    const ras = t => 36 - 106.3 * (0.68 * t + 0.32 * paso(0, 1, t));
    function cerca(x, z) {
      const r = hypot(x, z),
        t = tope((r - 123) / 88);
      return [r, t, abs(atan2(x, z) - curva(t)) * r];
    }
    const cota = (x, z) => {
      const [r, t, d] = cerca(x, z),
        a = atan2(x, z);
      const risco = fbm(x * 0.027, z * 0.026),
        rotura = fbm(x * 0.077, z * 0.058, 3);
      const borde = 131 + 7 * sin(6 * a) + 15 * (risco - 0.5),
        saliente = paso(borde - 13, borde + 46, r);
      const y = 35 + 6 * (risco - 0.5) - saliente * (109 - 48 * (risco - 0.44) - 23 * (rotura - 0.4)) - 35 * paso(170, 220, r);
      return mezcla(ras(t) - 3.5, y, paso(10, 32, d + Math.max(0, r - 205)));
    };
    const roca = new T.Color('#3e5065'),
      seca = new T.Color('#968271'),
      hierba = new T.Color('#79ad4b'),
      monte = new T.Color('#2c7854');
    const pinta = (c, x, y, z, n) => {
      const r = ruido(x * 0.074, z * 0.042);
      c.copy(roca).lerp(seca, 0.67 * r);
      c.lerp(monte, paso(0.3, 0.61, n));
      c.lerp(hierba, paso(0.54, 0.98, n) * (0.35 + 0.64 * r));
    };
    const piso = piel(1, () => macizo(m, { ancho: 228, fondo: 232, pasoMalla: 7.2, cota, pinta }));
    function flores(x, y, z, s) {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566,
          r = s * (0.5 + az() * 0.41);
        m.pon(esfera, ['#913d6b', k === 1 ? '#ef99ce' : '#ffc5c5'], { x: x + r * cos(a), y: y + az() * 0.85 * s, z: z + r * sin(a), s, sy: s * 0.8 });
      }
    }
    for (let i = 0; i < 174; i++) {
      const a = az() * 2 * PI,
        r = 123 + az() * 68,
        x = sin(a) * r,
        z = cos(a) * r,
        y = piso(x, z);
      if (y < -71 || cerca(x, z)[2] < 18) continue;
      if (i % 4 === 1) {
        const h = 4 + az() * 10;
        piel(1, () => m.pon(esfera, ['#374258', '#918d6c'], { x, y: y - 0.24 * h, z, sx: h, sy: h * 0.94, sz: h * 0.85, ry: a }));
      } else {
        const h = 13 + az() * 17;
        // Una repisa bajo los árboles que nacen en el talud. Su parte de
        // dentro queda enterrada y la de fuera cubre la raíz del tronco.
        if (Math.abs(piso(x + 2, z) - piso(x - 2, z)) + Math.abs(piso(x, z + 2) - piso(x, z - 2)) > 3.7) {
          piel(1, () => m.pon(esfera, ['#39445e', '#609051'], { x, y: y - 2.75, z, sx: 5, sy: 4, sz: 5.8, ry: a }));
        }
        cipres(x, y - 1.1, z, h, '#0d453e', '#4f9454');
        if (i % 6 === 0) flores(x, y + h * 0.57, z, h * 0.24);
      }
    }
    function lampara(x, y, z, s = 1) {
      m.cil(1.25 * s, s, 5 * s, viga, { x, y: y + 2.25 * s, z, n: 6 });
      luz(1, () => m.pon(punta, ventana, { x, y: y + 6 * s, z, s: 2.2 * s, sy: 3.2 * s }));
      m.cil(2.35 * s, 0.25 * s, 2 * s, ANILES[0], { x, y: y + 9 * s, z, n: 6 });
    }
    let ultimo;
    for (let i = 0; i <= 34; i++) {
      const t = i / 34,
        r = 123 + 88 * t,
        a = curva(t),
        h = ras(t);
      const x = sin(a) * r,
        z = cos(a) * r;
      const ry = a + atan2(r * (curva(t + 0.005) - curva(t - 0.005)), 0.88);
      m.en({ x, y: h, z, ry }, () => {
        const base = Math.max(9, h - piso(x, z) + 4);
        piel(2, () => m.caja(15, base, 7.5, SILLAR[i % 4], { y: -base / 2 }));
        for (const l of [-1, 1]) {
          m.caja(2.8, base + 3, 6.5, piedra, { x: 8.3 * l, y: 1.3 - base / 2 });
          m.caja(3.6, 1.3, 6.8, claro, { x: 8.3 * l, y: 3.2 });
          if (i % 7 === 0) lampara(8.3 * l, 3.6, 0, 0.85);
        }
      });
      ultimo = { x, y: h, z, ry };
    }
    m.en(ultimo, () => {
      for (let i = 0; i < 10; i++) m.caja(42, 2, 1.83, i % 2 ? '#9d5939' : '#c8814e', { y: -1, z: 1 + 2 * i });
      for (const x of [-19, -7, 7, 19])
        for (const z of [3, 18]) {
          m.cil(1.1, 1.24, 29, viga, { x, y: -10.1, z, n: 7 });
          m.cil(1.37, 1.37, 1.5, claro, { x, y: 3.5, z, n: 7 });
        }
      // La amarra cae entre el noray y la proa. Las dos velas se apoyan
      // en el mismo mástil y la botavara asoma al pie de la mayor.
      m.tubo(
        [
          [19, 2.55, 3],
          [22, -0.98, 1.5],
          [28, -1.36, 0.7],
        ],
        0.42,
        claro,
        { n: 5, tramos: 5 }
      );
      m.en({ x: 31, y: -4.65, z: 9, ry: 0.35 }, () => {
        m.cil(3.6, 6.4, 3.6, ['#432e41', '#a24832'], { sx: 0.71, sz: 1.9, n: 10, y: 1.1 });
        m.cil(6.5, 6.6, 0.64, oro, { sx: 0.71, sz: 1.9, n: 10, y: 2.9 });
        m.cil(5.7, 5.8, 0.5, viga, { sx: 0.71, sz: 1.9, n: 10, y: 3.09 });
        m.cil(0.63, 0.45, 26, viga, { n: 6, y: 15 });
        m.en({ ry: -0.6 }, () => {
          m.caja(14, 0.68, 0.84, viga, { x: 6.8, y: 6.68 });
          for (const [l, ancho, alto, color] of [
            [1, 13, 19, claro],
            [-1, 8, 15, '#d74855'],
          ]) {
            const paño = new T.Shape();
            paño.moveTo(0, 7);
            paño.quadraticCurveTo(l * ancho * 0.55, 7.5, l * ancho, 7);
            paño.quadraticCurveTo(l * ancho * 0.38, 8 + alto * 0.58, 0, 7 + alto);
            paño.closePath();
            m.placa(paño, 0.43, color, { z: -0.21, curva: 4 });
          }
        });
        m.pon(punta, oro, { y: 28, s: 0.91, sy: 1.47 });
      });
    });
    function entrada(r, y, a) {
      m.en({ ry: a }, () => {
        piel(2, () => m.caja(24, 24, 15, piedra, { y: y + 12, z: r + 3 }));
        m.pon(prisma(27, 12, 16), ANILES[2], { y: y + 25, z: r + 3 });
        m.pon(punta, oro, { y: y + 29, z: r + 11, s: 2.7, sy: 3.5 });
        for (const v of [-1, 1]) m.caja(18, 2.4, 18, oro, { x: 7 * v, y: y + 31, z: r + 3, rz: -0.71 * v });
        m.caja(27, 3.3, 17, claro, { y: y + 24, z: r + 3 });
        m.caja(14, 12, 3, oscuro, { y: y + 6, z: r + 10 });
        m.cil(7, 7, 3, oscuro, { y: y + 12, z: r + 10, rx: Math.PI / 2, n: 12 });
        luz(1, () => m.caja(1.3, 12, 1, ventana, { y: y + 6, z: r + 11.35 }));
        for (let i = -3; i <= 3; i++) {
          const b = i * 0.45;
          m.caja(3, 3.3, 2.1, claro, { x: 8.1 * Math.sin(b), y: y + 12 + 8.1 * Math.cos(b), z: r + 11.8, rz: -b });
        }
        for (let k = -2; k <= 2; k++) m.caja(0.77, 11.5 - abs(k) * 1.4, 1.2, '#9f6535', { x: k * 2.45, y: y + 11.6, z: r + 11.65 });
        for (const l of [-1, 1]) {
          m.caja(3.4, 12.5, 3, claro, { x: l * 8.35, y: y + 6, z: r + 11.3 });
          luz(1, () => m.pon(punta, ventana, { x: l * 10, y: y + 13, z: r + 13, s: 2, sy: 3.4 }));
        }
      });
    }
    function casa(a, r, y, k) {
      m.en({ ry: a }, () =>
        m.en({ z: r, y }, () => {
          const h = 8 + 8 * az(),
            tejado = ANILES[(24 + k) % 5];
          m.caja(12, h, 11, k % 3 ? piedra : ['#91465c', '#ed9e84'], { y: h * 0.5 });
          m.pon(prisma(12, 8, 11), claro, { y: h });
          m.caja(13, 1.2, 12, viga, { y: h });
          for (const l of [-1, 1]) {
            m.caja(11.8, 1.5, 13, tejado, { x: l * 3.4, y: h + 4, rz: -0.91 * l });
            m.caja(1, h, 1.2, viga, { x: l * 5.5, z: 5.35, y: h * 0.5 });
          }
          m.caja(1.8, 1.6, 14, oro, { y: h + 8.3 });
          m.caja(4.9, h * 0.65, 1.2, oscuro, { y: h * 0.325, z: 5.25 });
          luz(1, () => m.caja(2.5, 3, 1, ventana, { y: h + 2.4, z: 5.2 }));
        })
      );
    }
    function torre(x, y, z, r, h, alto, capitel = false) {
      m.en({ x, y, z }, () => {
        piel(2, () => m.cil(r, r * 0.89, h + 2, capitel ? ['#bca48a', '#fff1cf'] : piedra, { y: h / 2 - 1, n: 12 }));
        m.cil(r * 1.09, r * 1.05, 3.2, '#ad8976', { n: 12, y: 1.3 });
        m.cil(r * 0.91, r * 1.09, 3, claro, { y: h - 2, n: 12 });
        m.cil(r * 1.11, r * 1.11, 1.27, oro, { y: h - 0.39, n: 12 });
        for (let i = 0; i < 6; i++)
          m.en({ ry: (i * PI) / 3 }, () => {
            m.caja(0.44 * r, h * 0.38, 0.37 * r, oscuro, { y: h * 0.58, z: r * 0.81 });
            luz(1, () => m.caja(0.24 * r, h * 0.31, 0.18 * r, ventana, { y: h * 0.58, z: r * 0.93 }));
          });
        chapitel(m, r * 1.23, alto, capitel ? 6 : 4, 10, { y: h, p: 1.14, vuela: 0.76 });
        m.esfera(capitel ? 2.41 : 1.32, oro, { y: h + alto, n: 6, m: 4 });
      });
    }
    // Las torres sobresalen del talud. Cada puerta está en otra dirección,
    // con un rellano libre y dos vigías mirando al lago.
    for (let j = 0; j < 3; j++) {
      const r = 114 - j * 30,
        y = 30 + j * 29;
      piel(2, () => m.cil(r + 5, r, 26, piedra, { y: y + 11, n: 48 }));
      m.cil(r + 2, r + 3, 3.4, claro, { y: y + 23, n: 48 });
      m.cil(r, r - 3, 6.5, ['#437245', '#96ba52'], { y: y + 26, n: 48 });
      const a0 = [puerto, -0.49, 0.49][j];
      entrada(r, j ? y + 1 : y + 6, a0);
      const n = 48 - j * 8;
      for (let i = -n / 2; i < n / 2; i++) {
        const a = (2 * PI * i) / n;
        if (abs(a - a0) < 13 / r) continue;
        m.en({ ry: a }, () => {
          m.caja(6, 4.4, 3.7, claro, { z: r + 0.36, y: y + 26 });
          if (i % 3 === 1 || i % 3 === -1) {
            m.caja(4.8, 21, 5.6, SILLAR[1], { y: y + 10, z: r + 3.34, rx: -0.205 });
            m.caja(6, 2, 5.7, claro, { y: y + 20, z: r + 1.46 });
          } else if (i % 4) {
            m.caja(4.6, 8.6, 4.1, oscuro, { z: r + 1.76, y: y + 13.5 });
            luz(1, () => m.caja(2.6, 6.5, 2, ventana, { z: r + 3.35, y: y + 13.5 }));
          }
        });
      }
      for (let i = -12; i < 12; i++) {
        const a = (2 * PI * i) / 24,
          x = sin(a),
          z = cos(a);
        if (i % 4 === 0 && abs(a - a0) > 0.24) torre(x * r, y + 0.6, z * r, 8, 26 + az() * 12, 16 + az() * 8);
        if (j < 2 && abs(a - [0, -0.49, 0.49][j + 1]) < 0.28) continue;
        if (i % 3 && j !== 2) casa(a, r - 14, y + 29, i);
        else {
          const h = 14 + az() * 14;
          cipres(x * (r - 10), y + 28, z * (r - 10), h, '#195747', '#3c9765');
          if (i % 2) flores(x * (r - 10), y + 28 + h * 0.5, z * (r - 10), 5.2);
        }
      }
    }
    for (const [x, z, r, h] of [
      [-25, -6, 9, 28],
      [-14, 12, 8, 17],
      [0, 1, 15, 42],
      [14, 14, 7, 20],
      [26, -5, 9, 31],
    ]) {
      torre(x, 117, z, r, h, 1.87 * r, true);
    }
    for (const [i, x, y, s] of [
      [1, -25, 162, 0.64],
      [2, 0, 188, 1],
      [3, 26, 165, 0.64],
    ]) {
      m.en({ x, y, z: i === 2 ? 1 : -5, s }, () => {
        m.cil(1, 0.61, 23, oro, { y: 10, n: 6 });
        m.pon(punta, oro, { y: 23, s: 3.2, sy: 5.2 });
        parte(i, () => m.pon(new T.BoxGeometry(26, 10, 1.2, 13, 1, 1), i === 2 ? ['#802553', '#df566a'] : ['#124055', '#26a5a5'], { x: 13, y: 14 }));
      });
    }
  },
};
