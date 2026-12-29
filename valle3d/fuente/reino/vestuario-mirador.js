// Las cinco figuras del mirador. Se visten sobre el peluche de la villa.
// Toda la ropa se cose al esqueleto original, sin ocupar las manos ni añadir dibujos.
import { costurero, CREMA, CUERO, CUEROO, ORO, OROO } from './costura.js';
import { mezcla, paso } from './util.js';

const { PI, abs, sin, cos, max } = Math,
  VUELTA = 2 * PI;
const NEGRO = '#211f2a',
  CARBON = '#33313b',
  GRIS = '#504958',
  TINTA = '#15141c';
const ROJO = '#cf2832',
  MIEL = '#e6a640',
  LUZ = '#ffda76',
  CARAMELO = '#a65926';
const MARFIL = '#fffaec',
  HIELO = '#e4e2e0',
  AZUL = '#264e9c',
  GRANATE = '#a62b46',
  VINO = '#672337';
const NOCHE = '#1d305a',
  INDIGO = '#365492',
  MALVA = '#ab82ba',
  LILA = '#c3b9d7';
const puntos = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const hilo = (m, l, r, color, n) => m.tubo(l, r, color, { n: 6, tramos: n, tapas: false });
const bola = (m, [x, y, z], r, color = ORO) => m.esfera(r, color, { x, y, z, n: 10 });

function broche(m, p, r, color, ry = 0) {
  const [x, y, z] = p;
  m.en({ x, y, z, rx: -0.42, ry }, () => {
    m.cil(r, r, 1.65, OROO, { rx: PI / 2, n: 18 });
    m.torno(
      [
        [0, 0],
        [r * 0.91, 0.65],
        [r * 0.8, 1.4],
        [0, 1.6],
      ],
      LUZ,
      { rx: PI / 2, n: 18 }
    );
    m.esfera(r * 0.63, color, { sz: 0.56, z: 1.32, n: 12 });
    if (r >= 3)
      m.sin(() => {
        // El cabujón asoma por encima del engaste. La media luna de luz
        // queda en la piedra al girar la cabeza o al agacharse el mago.
        m.esfera(r * 0.14, LUZ, { x: -0.18 * r, y: 0.3 * r, z: 1.32 + 0.28 * r, sz: 0.56, n: 7 });
        for (let i = 0; i < 8; i++) {
          const a = (VUELTA * i) / 8;
          m.esfera(0.108 * r, i % 2 ? ORO : LUZ, { x: 0.793 * r * cos(a), y: 0.793 * r * sin(a), z: 1.38, sz: 0.79, n: 6 });
        }
      });
  });
}

/** Del mechón ancho al extremo en punta. Los dos nervios de color no dependen de texturas. */
function mecha(m, p, ancho, color, luz) {
  const r = t => 0.08 + ancho * (1 - t) ** 0.78 * (1 + 0.28 * sin(PI * t));
  if (p[0][1] >= 95.5) {
    const [x, y, z] = p[0];
    m.esfera(r(0), color, { x, y, z, n: 10 });
  }
  m.tubo(p, r, color, { n: 9, tramos: 10, tapas: false });
  if (!luz) return;
  m.sin(() =>
    hilo(
      m,
      p.map(([x, y, z], i) => [x, y, z + r(i / (p.length - 1)) * 0.9]),
      0.51,
      luz,
      9
    )
  );
}

export function visten(c) {
  const { base: oso, prenda, falda, sabana, enRopa, VESTIR, caraZ, trazo } = c;
  const { pano, tela, cinto, enCabeza, orejas } = costurero(c);

  // Nacen a los lados, con espacio para el respingo al girar y al levantar los brazos.
  const base = (m, { cejas, ...ropa }, cose) => {
    oso(m, { cola: false, ...ropa, orejas: 'no' }, cose);
    orejas(m, { x: 32.5, y: 82, giro: 0.75, cejas });
  };
  const brazos = (manga, puno, largo, abre = 30.5) =>
    [-1, 1].map(l => ({
      manga,
      puno,
      largo,
      codo: [28.5 * l, 34, 3.8],
      mano: [abre * l, 23, 9],
    }));
  const ribete = (m, a, b, alto, mas, r, color, n = 24) => {
    const cinta = puntos(n, t => {
      const angulo = mezcla(a, b, t);
      return enRopa(angulo, alto(angulo, t), mas);
    });
    if (b - a === VUELTA) m.tubo(cinta.slice(0, -1), r, color, { n: 7, tramos: n, cerrado: true });
    else hilo(m, cinta, r, color, n);
  };

  /** Raíces al ras del pelaje. La nuca baja por detrás de las orejas, no sobre ellas. */
  function pelo(m, color, luz, largo = 0) {
    m.pon(
      sabana(36, 12, (u, v) => {
        const a = u * VUELTA,
          b = v * (0.8 + 1.33 * max(0, -cos(a)) ** 3);
        const k = 1 - 0.12 * paso(0.87, 1, v),
          r = k * sin(b);
        return [30.95 * r * sin(a), 71 + 30.2 * k * cos(b), 28.9 * r * cos(a)];
      }),
      color
    );
    // La segunda capa abraza la nuca. En los costados se abre para no tapar la oreja al girar.
    m.pon(
      sabana(36, 10, (u, v) => {
        const lado = 1 - 2 * u,
          x = lado * (7.6 + 16.6 * sin((PI * v) / 2));
        const y = mezcla(95.4, 60.2 + 8 * lado * lado + 2 * cos(PI * 16 * u) - largo, v);
        const r = 2.28 + 0.74 * sin(PI * 8 * u) ** 2 - 3.42 * paso(0.87, 1, v);
        return [x, y, -caraZ(x, y) - r];
      }),
      color
    );
    // Los mechones se escalonan en dos coronas y se peinan hacia ambos lados.
    for (const l of [-1, 1]) {
      mecha(
        m,
        [
          [7 * l, 97, -7.6],
          [15 * l, 92.8, -15.1],
          [20 * l, 82.5, -21.4],
          [26.6 * l, 72.8 - largo, -16.7],
        ],
        5.96,
        luz
      );
      mecha(
        m,
        [
          [11 * l, 88, -15],
          [16 * l, 80.5, -22.7],
          [17 * l, 71, -23.4],
          [21.8 * l, 62.46 - largo, -19.6],
        ],
        4.94,
        color
      );
      mecha(
        m,
        [
          [2 * l, 97.5, -8],
          [7 * l, 86.4, -23.6],
          [12 * l, 74.6, -27.3],
          [15.2 * l, 60.3 - largo, -23.2],
        ],
        5.48,
        luz
      );
      mecha(
        m,
        [
          [0, 92, -16],
          [3 * l, 80.5, -27.5],
          [4 * l, 70, -30.5],
          [6.2 * l, 56.8 - largo, -25.1],
        ],
        5.24,
        color
      );
    }
  }

  function cinturon(m, color, y, alto = 5.3, mas = 2.6) {
    cinto(m, y, alto, color, { mas, hebilla: null });
    const z = enRopa(0, y, mas)[2];
    m.bloque(10.5, alto + 1.4, 1.8, ORO, { y, z, r: 0.8 });
    m.sin(() => {
      m.bloque(7, alto - 1.5, 1.4, color, { y, z: z + 0.61, r: 0.44 });
      const doble = alto > 6;
      for (const o of doble ? [-1.41, 1.41] : [0]) {
        m.bloque(4.6, 0.85, 1.2, LUZ, { x: -1.5, y: y + o, z: z + 1, r: 0.23 });
      }
      if (doble || color === CUEROO)
        for (const l of [-1, 1]) {
          for (const t of [0.354, 0.509, 0.664]) {
            const [x, _, a] = enRopa(l * t, y, mas + 0.46);
            for (const v of doble ? [-1.41, 1.41] : [0]) m.esfera(0.559, t === 0.354 ? ORO : TINTA, { x, y: y + v, z: a, sz: 0.56, ry: l * t, n: 7 });
          }
          for (const v of [-1, 1])
            ribete(m, Math.min(l * 0.24, l * 0.814), Math.max(l * 0.24, l * 0.814), () => y + v * (alto / 2 - 0.43), mas + 0.42, 0.18, CUEROO, 9);
        }
    });
  }

  /** Pliegues que se abren al caer. El revés y las franjas de las orillas se ven de frente. */
  function manto(m, color, forro, orla, bajo, { izq = 44.9, der = izq, ondas = 6, r = 1.06, viento = 0 } = {}) {
    const f = (u, v, k) => {
      const a = 1 - 2 * u,
        onda = cos(ondas * PI * a) * v;
      return [
        a * mezcla(14.6, a < 0 ? izq : der, sin((PI * v ** 0.61) / 2)),
        mezcla(44.5 - 3.6 * a * a, bajo(a), v) + 0.6 * onda,
        -17.73 -
          11.7 * sin(1.72 * v) +
          (a > 0 && der < 25 ? 1.4 : 7.2 + 13 * v) * a * a +
          (4.28 - 9.42 * a * a) * (1 - paso(0, 0.36, v)) -
          1.84 * onda -
          max(0, a * viento) * v -
          k,
      ];
    };
    tela(m, f, color, forro, { nu: 36, nv: 7, filo: orla, grueso: 1.28, r });
    m.sin(() => {
      for (const u of [0.18, 0.82])
        hilo(
          m,
          puntos(15, v => f(u, v * 0.9, -0.1)),
          0.72,
          forro,
          20
        );
    });
    return f;
  }

  /** El libro y su funda se apoyan en la cadera por debajo del cinto. */
  function grimorio(m, l, color) {
    const [x, y, z] = enRopa(l * 0.69, 19.35, 3.86);
    m.en({ x, y, z, ry: 0.69 * l, rz: -0.13 * l }, () => {
      m.bloque(11.4, 12.8, 3.2, CREMA, { r: 0.52 });
      for (const lado of [-1, 1]) m.bloque(11.9, 13.6, 0.96, color, { z: lado * 1.84, r: 0.32 });
      m.bloque(1.96, 13.6, 4.52, color, { x: 5.38 * l, r: 0.68 });
      m.sin(() => {
        m.bloque(8.78, 10.76, 0.63, ORO, { z: 2.2, r: 0 });
        m.bloque(7.68, 9.54, 0.68, color, { z: 2.34, r: 0 });
        // El sello y los dos nervios no tocan las manos que pasan sobre el lomo.
        for (const lado of [-1, 1]) {
          m.bloque(2.26, 0.91, 4.89, OROO, { x: 5.38 * l, y: lado * 4.42, r: 0.27 });
          m.bloque(1.21, 1.21, 0.65, LUZ, { x: -3.98 * l, y: lado * 5.18, z: 2.52, rz: PI / 4, r: 0.12 });
        }
        if (l === 1) {
          for (let i = 0; i < 3; i++)
            m.en({ rz: (i * VUELTA) / 3 }, () => {
              for (const k of [-1, 1]) m.esfera(0.66, LUZ, { x: 0.48 * k, y: 1.33, z: 2.74, sy: 1.74, sz: 0.43, rz: -k * 0.44, n: 7 });
            });
        } else {
          m.bloque(3.3, 3.3, 0.73, ORO, { z: 2.69, rz: PI / 4, r: 0.27 });
          m.esfera(1.32, LILA, { z: 2.86, sy: 1.24, sz: 0.24, n: 8 });
        }
      });
    });
  }

  /** El toro bordado en la caída del manto. Sus cuernos, testuz y ojos
   * se trazan sobre la misma curva del pecho en las tres tallas. */
  function toro(m, l, roto = false) {
    // La esclavina vuelve sobre la nuca y tapa la unión con la parte alta de la capa.
    const orilla = a => 37.5 + 3 * abs(a - PI);
    pano(m, 2.02, VUELTA - 2.02, () => 47, orilla, 3.39, NEGRO, 22, 5);
    ribete(m, 2.06, VUELTA - 2.06, orilla, 3.52, 0.84, CARBON);
    const de = l > 0 ? 0.062 : -1.64,
      a = l > 0 ? 1.64 : -0.062;
    const bajo = t => 30.82 - 4.55 * abs(t) + 9.6 * paso(0.88, 1.64, abs(t)) + (roto ? 2.36 * sin(19 * t) - abs(3 * cos(11 * t)) : 0);
    pano(m, de, a, t => 48 - 1.78 * abs(t), bajo, 3.6, NEGRO, 32, 8);
    c.correa(
      m,
      [
        [0.18 * l, 44.2],
        [0.89 * l, 45.8],
        [1.63 * l, 44],
        [2.6 * l, 40.3],
      ],
      2.66,
      NEGRO,
      1.87
    );
    ribete(m, de, a, bajo, 3.78, 0.76, ORO, 36);
    m.sin(() => {
      hilo(
        m,
        puntos(9, t => enRopa(l * 0.062, 30.6 + 16.8 * t, 3.76)),
        0.66,
        ORO,
        12
      );
      const en = (x, y, k = 0) => enRopa(0.69 * l + x * 0.047, 36.52 + 1.1 * y, 4.59 + k);
      const ancho = v => mezcla(4.5, 2.1, paso(0.16, 0.75, v));
      m.pon(
        sabana(6, 6, (u, v) => en((2 * u - 1) * ancho(v), 3 - 8.2 * v)),
        TINTA
      );
      for (const lado of [-1, 1]) {
        const linea = (p, r, color = ORO) =>
          hilo(
            m,
            p.map(([x, y]) => en(x * lado, y, 0.35)),
            r,
            color,
            p.length * 2
          );
        linea(
          [
            [0, -5.2],
            [2.1, -4.8],
            [2.2, -3.3],
            [4.32, 0.6],
            [4.5, 2.9],
            [0, 3],
          ],
          0.47
        );
        linea(
          [
            [3.24, 1.72],
            [6, 2.24],
            [7.8, 3.86],
            [8.35, 5.9],
          ],
          t => 1.44 - t * 1.24,
          LUZ
        );
        linea(
          [
            [1.02, -0.36],
            [2.21, 0.07],
            [3.16, 0.64],
          ],
          0.53,
          LUZ
        );
      }
    });
  }

  function asta(m) {
    const mangas = brazos(CARBON, NEGRO, 0.6);
    Object.assign(mangas[1], { manga: NEGRO, puno: ORO, largo: 0.49 });
    base(
      m,
      {
        boca: 'diente',
        cejas: '#635b5c',
        pantalon: NEGRO,
        bota: TINTA,
        calcetin: ROJO,
        canaMas: 3,
        brazos: mangas,
      },
      () => {
        pano(
          m,
          0.5,
          VUELTA - 0.5,
          () => 48.1,
          () => 16.8,
          0.72,
          CARBON,
          42,
          9
        );
        for (const l of [-1, 1]) {
          hilo(
            m,
            puntos(10, t => enRopa(l * 0.5, 23 + 22.6 * t, 1)),
            1.1,
            NEGRO,
            14
          );
          pano(
            m,
            l * 0.68 - 0.12,
            l * 0.68 + 0.12,
            () => 24,
            () => 16,
            1.98,
            ROJO,
            4,
            3
          );
        }
        cinturon(m, CARAMELO, 22.72, 7.5);
        const capa = manto(m, NEGRO, CARBON, ORO, a => 22 - 6.8 * a + 2.6 * cos(PI * a), { izq: 39.6, der: 44, viento: -18.7 });
        m.sin(() =>
          hilo(
            m,
            puntos(40, t => capa(t, 0.9, 0.28)),
            0.43,
            OROO,
            46
          )
        );
        toro(m, 1);
        ribete(m, -2.62, -0.08, a => 37.4 + 6.2 * sin(abs(a)), 2.4, 1.08, ROJO);
        broche(m, enRopa(-1.36, 43.38, 3.21), 2.43, ROJO, -1.36);
        broche(m, enRopa(-0.12, 38.2, 3.35), 3.35, ROJO);
        m.tubo(
          [
            [-3, 37, 21.2],
            [-4, 32, 22.9],
            [-7, 28, 23.5],
          ],
          0.94,
          ROJO,
          { n: 7, tramos: 10 }
        );
      }
    );
    enCabeza(m, {}, () => {
      const PLATA = '#d3d0cb',
        CENIZA = '#9f9ca0',
        TIZA = '#f2efe8';
      pelo(m, CENIZA, PLATA);
      // Las puntas anchas nacen por detrás de la cinta y la horquilla de la frente pasa por encima.
      for (const l of [-1, 1]) {
        mecha(
          m,
          [
            [8 * l, 97, -3],
            [19 * l, 99, -5],
            [31 * l, 98, -8],
          ],
          7.65,
          CENIZA
        );
        mecha(
          m,
          [
            [12 * l, 97.5, 4],
            [22 * l, 102, 3],
            [31 * l, 114, 1],
          ],
          8.7,
          PLATA,
          TIZA
        );
        mecha(
          m,
          [
            [6 * l, 100.2, -1],
            [9 * l, 107, -2],
            [18 * l, 119, -3],
          ],
          8.3,
          '#b7b3ae',
          TIZA
        );
        mecha(
          m,
          [
            [9 * l, 99, 10],
            [15 * l, 100.4, 14],
            [23 * l, 106.7, 13],
          ],
          6.12,
          PLATA
        );
      }
      mecha(
        m,
        [
          [-2, 98, 0],
          [0, 110, 0],
          [-6, 120, 2],
        ],
        8.8,
        PLATA,
        TIZA
      );
      const cinta = [
        [16, 98.2],
        [20, 98.9],
        [21.8, 96.8],
        [21.8, 90.06],
        [20.1, 88.68],
        [16.8, 87],
      ];
      m.pon(
        sabana(24, 5, (u, v) => {
          const a = 3.74 * (u - 0.5),
            [r, y] = cinta[Math.round(5 * v)];
          const radio = r * (1 - 0.22 * paso(1.48, 1.87, abs(a)));
          return [radio * sin(a), y, 1.09 * radio * cos(a)];
        }),
        NEGRO
      );
      for (const l of [-1, 1]) {
        mecha(
          m,
          [
            [7.8 * l, 102.8, 14],
            [3.6 * l, 98.2, 21.72],
            [1.2 * l, 92.65, 24.62],
          ],
          5.96,
          PLATA,
          TIZA
        );
        mecha(
          m,
          [
            [14.54 * l, 91.52, 12.4],
            [20.63 * l, 86, 14.57],
            [23.6 * l, 79.6, 18.17],
          ],
          3.84,
          PLATA
        );
        mecha(
          m,
          [
            [6.41 * l, 89.23, 21.38],
            [4 * l, 86.72, 22.83],
            [0, 81.22, 25.6],
          ],
          3.24,
          PLATA
        );
      }
      m.en({ x: -11.63, y: 93.8, z: 20.68, ry: -0.54, rz: -0.3 }, () => {
        for (const rz of [0, PI / 2])
          m.en({ rz }, () => {
            m.torno(
              [
                [0, -5.2],
                [1.34, -1.65],
                [0.9, 0],
                [1.58, 1.55],
                [0, 5.24],
              ],
              ROJO,
              { n: 6, sz: 0.61 }
            );
          });
      });
      m.sin(() =>
        hilo(
          m,
          [
            [-18.34, 91.62, 12.9],
            [-15.64, 94.2, 17.1],
            [-16.44, 96.46, 16.2],
          ],
          0.84,
          ROJO,
          9
        )
      );
      broche(m, [12.4, 93.4, 19.65], 3.4, OROO, 0.56);
    });
  }

  function yami(m) {
    const mangas = brazos();
    Object.assign(mangas[0], { manga: NEGRO, puno: OROO, largo: 0.44 });
    base(
      m,
      {
        cejas: false,
        pantalon: '#583d34',
        bota: TINTA,
        canaMas: 6,
        brazos: mangas,
      },
      () => {
        prenda(m, HIELO, 19.6);
        ribete(m, -0.87, 0.87, a => 37 + 10 * a * a, 0.52, 0.86, MARFIL);
        for (const y of [24.6, 30]) {
          const vuelta = [
            [-1.62, y - 5],
            [-0.7, y - 3],
            [0, y],
            [0.91, y + 5.3],
            [1.86, y + 6.7],
            [2.86, y + 5.4],
          ];
          c.correa(m, vuelta, 1.64, CUERO, 1.31);
          broche(m, enRopa(0.49, y + 2.75, 3.05), 1.72, CUEROO, 0.49);
        }
        cinturon(m, CUEROO, 20.35, 4.52);
        manto(m, TINTA, CARBON, OROO, a => 19.65 + 7.6 * a - 3.8 * abs(cos(4.5 * PI * a)), { izq: 44.5, der: 13.7, ondas: 4, r: 1 });
        toro(m, -1, true);
        ribete(m, -0.11, 2.46, a => 38.04 + 6.26 * sin(a), 2.88, 0.86, TINTA);
        broche(m, enRopa(-0.08, 37.76, 3.62), 1.78, OROO);
        for (const l of [-1, 1]) {
          m.hueso = l < 0 ? c.PIE_I : c.PIE_D;
          m.bloque(9.34, 8.31, 3.24, '#9f9da2', { x: l * 9.6, y: 10.8, z: 8.31, rx: -0.29, r: 1.1 });
        }
      }
    );
    enCabeza(m, {}, () => {
      pelo(m, TINTA, CARBON, 1.2);
      for (const l of [-1, 1]) {
        mecha(
          m,
          [
            [10 * l, 97, -3],
            [21 * l, 98, -5],
            [32 * l, 96.5, -6],
          ],
          5.22,
          TINTA
        );
        mecha(
          m,
          [
            [10 * l, 96.8, 4],
            [20 * l, 99.5, 6],
            [29 * l, 106.2, 1],
          ],
          5.95,
          CARBON
        );
        mecha(
          m,
          [
            [10 * l, 94, 10],
            [17 * l, 91.1, 16],
            [19 * l, 82.6, 18.2],
          ],
          4.3,
          NEGRO
        );
        trazo(
          m,
          [
            [5.45 * l, 81.06],
            [10.62 * l, 83.44],
            [16 * l, 85.6],
          ],
          t => 0.74 + 1.16 * sin(t * PI),
          caraZ,
          0.5,
          NEGRO
        );
        m.sin(() => {
          for (let j = 0; j < 4; j++) {
            const x = l * (1.38 + 2.55 * j),
              y = 52.8 + 0.49 * j;
            trazo(
              m,
              [
                [x, y],
                [x + 0.34 * l, y - 0.94],
                [x + l, y - 1.91],
              ],
              0.38,
              c.hocicoZ,
              0.34,
              CARBON
            );
          }
        });
      }
      for (let i = -3; i <= 3; i++) {
        const x = 4.7 * i;
        mecha(
          m,
          [
            [x, 96, 9],
            [x + 1.43, 103.2, 8],
            [1.38 * x - 2.67, 116 - 2.7 * abs(i), 1],
          ],
          5.42,
          i % 2 ? NEGRO : TINTA,
          GRIS
        );
      }
    });
  }

  function julius(m) {
    const mangas = brazos(GRANATE, MARFIL, 0.91);
    Object.assign(mangas[0], {
      manga: MARFIL,
      puno: AZUL,
      placas: p =>
        p(
          0.77,
          [
            [7, -1.6],
            [8.7, -0.8],
            [8.7, 0.8],
            [7, 1.6],
          ],
          ORO,
          'codo'
        ),
    });
    mangas[1].placas = p =>
      p(
        0.81,
        [
          [7, -3],
          [9.2, -1.4],
          [9, 1.4],
          [7, 3],
        ],
        MARFIL,
        'codo',
        (q, r) => {
          for (let j = 0; j < 9; j++) bola(q, [(r + 1.13) * sin((j * VUELTA) / 9), 0, (r + 1.13) * cos((j * VUELTA) / 9)], 2.68, MARFIL);
        }
      );
    base(
      m,
      {
        cejas: '#ae7738',
        pantalon: CREMA,
        bota: '#a66236',
        canaMas: 4,
        brazos: mangas,
      },
      () => {
        prenda(m, GRANATE, 25);
        falda(m, GRANATE, { y: 5.46, r: 28.8 });
        // Delantera hasta los tobillos. La misma articulación de la falda sostiene el armiño.
        m.torno(
          [
            [26, 5.2],
            [29.4, 5.3],
            [29.5, 9.4],
            [27, 10],
          ],
          MARFIL,
          { n: 36, sz: 0.9 }
        );
        m.sin(() => {
          for (let j = -14; j <= 14; j++) {
            const a = j * 0.154;
            bola(m, [28.44 * sin(a), 7.52, 25.59 * cos(a)], 3.19 + 0.24 * sin(3 * j), MARFIL);
          }
        });
        const capa = manto(m, GRANATE, VINO, MARFIL, a => 6.7 + 4.1 * a * a, { izq: 43.7, r: 1.8 });
        m.sin(() => {
          hilo(
            m,
            puntos(54, t => capa(t, 0.9, 0.42)),
            0.93,
            ORO,
            68
          );
          for (let j = 0; j <= 30; j++) bola(m, capa(j / 30, 1, -0.56), 2.81 + 0.35 * sin(j * 2.5), MARFIL);
        });
        // Armiño en el cuello y bajo. Cada mechón sigue el vuelo del paño.
        const cuello = a => 39.73 + 3.65 * sin(abs(a));
        ribete(m, -PI, PI, cuello, 2.31, 4.35, MARFIL, 52);
        for (let j = -15; j <= 15; j++) {
          const a = (j * VUELTA) / 31;
          bola(m, enRopa(a, cuello(a), 2.58), 4.92 + 0.53 * sin(j * 2.46), MARFIL);
        }
        const solapa = (u, v) => {
          const a = (u - 0.5) * (0.33 + 0.34 * v),
            y = 36.4 - 26.64 * v;
          const [x, , z] = enRopa(a, max(25, y), 1.38 + 2 * v ** 5);
          return [x, y, z];
        };
        m.pon(sabana(8, 8, solapa), VINO);
        for (const l of [0, 1])
          hilo(
            m,
            puntos(10, v => solapa(l, v)),
            0.62,
            ORO,
            12
          );
        c.correa(
          m,
          [
            [-1.12, 21.2],
            [-0.44, 26.8],
            [0.22, 31.8],
            [0.99, 39.7],
          ],
          2.16,
          VINO,
          1.34
        );
        const caida = a => 30.7 + 7.4 * abs(a) ** 1.8;
        ribete(m, -1.11, 1.11, caida, 3.32, 0.72, ORO);
        for (let j = -3; j <= 3; j++) {
          const a = 0.276 * j;
          broche(m, enRopa(a, caida(a), 3.58), 2.2, ORO, a);
        }
        for (const k of [0, 1]) ribete(m, -1.35, -0.18, a => 36.7 + 4.6 * (a + 0.58) ** 2 - 2 * k, 3.61, 0.83, LUZ);
        broche(m, enRopa(0.5, 36.3, 4.2), 4.62, '#279c79', 0.5);
        m.bloque(2, 8.62, 1.5, ORO, { y: 25.2, z: 25.64, r: 0.42 });
        m.bloque(7.4, 1.9, 1.72, LUZ, { y: 26.34, z: 25.72, r: 0.36 });
      }
    );
    enCabeza(m, {}, () => {
      pelo(m, MIEL, '#f9c25c', -3.8);
      for (const l of [-1, 1]) {
        mecha(
          m,
          [
            [8 * l, 96.5, 0],
            [18 * l, 98.4, -1],
            [26.6 * l, 101.4, -5],
          ],
          5.52,
          MIEL
        );
        mecha(
          m,
          [
            [13 * l, 96, 7],
            [18.6 * l, 92, 14],
            [20.6 * l, 86.1, 15.6],
          ],
          4.3,
          '#e5a444'
        );
      }
      for (let j = -3; j <= 3; j++) {
        const x = 4.6 * j;
        mecha(
          m,
          [
            [x, 96, 8],
            [x - 1.4, 101.64, 6],
            [x * 1.32 + 4.5, 107.6 - 1.24 * abs(j), 2.1],
          ],
          5.42,
          j % 2 ? '#f9c96e' : '#ffd77f',
          LUZ
        );
      }
      for (const x of [-10, -3, 4])
        mecha(
          m,
          [
            [x + 1, 97.6, 10],
            [x - 0.66, 94.6, 16],
            [x - 3, 89.5, 19.5],
          ],
          3.84,
          '#ffd273'
        );
      // La señal azul del tiempo, sobre su ceja izquierda.
      m.sin(() => {
        for (let j = 0; j < 6; j++) {
          const a = (j * PI) / 3;
          const p = r => [10.73 + sin(a) * r, 88.68 + cos(a) * r];
          trazo(m, [p(0), p(1.7), p(3.75)], t => 1.15 - t, caraZ, 0.54, AZUL);
        }
      });
    });
  }

  function yuno(m) {
    const mangas = brazos(MARFIL, NOCHE, 0.81);
    for (const manga of mangas) Object.assign(manga, { vueltas: 1, rayas: [INDIGO, CREMA, CREMA, ORO, MARFIL, MARFIL, MARFIL, MARFIL] });
    base(
      m,
      {
        cejas: NEGRO,
        pantalon: MARFIL,
        bota: CUEROO,
        canaMas: 5,
        brazos: mangas,
      },
      () => {
        prenda(m, MARFIL, 15.88);
        const capa = manto(m, NOCHE, INDIGO, ORO, a => 5.68 + 4.7 * a * a, { viento: 15.6 });
        m.sin(() =>
          hilo(
            m,
            puntos(54, t => capa(t, 0.87, 0.38)),
            0.9,
            INDIGO,
            65
          )
        );
        pano(
          m,
          -0.44,
          0.44,
          () => 44,
          () => 15.74,
          1.72,
          '#8e2542',
          14,
          7
        );
        for (const l of [-1, 1]) {
          for (const y of [17.31, 25.4, 29.84, 34.11]) bola(m, enRopa(l * 0.29, y, 1.92), 1.16, LUZ);
          const t = l * 0.44;
          hilo(
            m,
            puntos(10, v => enRopa(t, 15.96 + v * 26, 1.95)),
            0.49,
            ORO,
            14
          );
        }
        cinturon(m, NEGRO, 21.36, 3.58);
        grimorio(m, 1, CUERO);
        const cuello = a => 41.6 + 2.58 * sin(abs(a));
        ribete(m, -PI, PI, cuello, 3.8, 3.56, INDIGO, 46);
        for (let j = -6; j <= 6; j++) {
          const a = j * 0.25;
          bola(m, enRopa(a, cuello(a), 2.75), 4.2, j % 2 ? '#335895' : '#3a619e');
        }
        const pico = a => 32.74 + 5.8 * abs(a - 0.12);
        pano(m, -1.56, 1.56, () => 44.14, pico, 4.42, CREMA, 30, 6);
        ribete(m, -1.56, 1.56, pico, 4.72, 0.96, ORO);
        const cogulla = a => 29.16 + 9.23 * abs(a - PI);
        pano(m, 1.56, VUELTA - 1.56, () => 45, cogulla, 5.27, CREMA, 26, 6);
        ribete(m, 1.56, VUELTA - 1.56, cogulla, 5.42, 0.84, ORO);
        for (const l of [-1, 1]) {
          hilo(
            m,
            [
              [0, 38, 24.6],
              [l * 8.2, 39.3, 22.72],
              [l * 6.5, 36, 24.4],
              [l * 2, 37.3, 24.9],
            ],
            1.13,
            NOCHE,
            16
          );
          hilo(
            m,
            [
              [l * 1.6, 36.7, 24],
              [l * 6.6, 34, 25.13],
              [l * 10, 32, 23.62],
            ],
            1.03,
            NOCHE,
            9
          );
        }
        broche(m, [0, 38, 25], 4.63, '#2987ce');
      }
    );
    enCabeza(m, {}, () => {
      pelo(m, NEGRO, CARBON, 2.1);
      for (const l of [-1, 1]) {
        mecha(
          m,
          [
            [10 * l, 97, -2],
            [22 * l, 98, -3],
            [31 * l, 95.88, -9],
          ],
          5.1,
          CARBON
        );
        mecha(
          m,
          [
            [11 * l, 98.5, 5],
            [23 * l, 100.5, 5.3],
            [29 * l, 104.2, 5],
          ],
          6.4,
          TINTA
        );
        mecha(
          m,
          [
            [12 * l, 96, 5],
            [18.4 * l, 89, 13.6],
            [20 * l, 79.4, 18.3],
          ],
          5.22,
          NEGRO
        );
        mecha(
          m,
          [
            [14.7 * l, 94, 8.4],
            [21.5 * l, 87.6, 13.7],
            [24.5 * l, 77.1, 16.5],
          ],
          4.4,
          CARBON
        );
      }
      mecha(
        m,
        [
          [-4, 98, -2],
          [-9, 109, -2],
          [1, 123.4, -6],
        ],
        8.6,
        CARBON,
        GRIS
      );
      mecha(
        m,
        [
          [0, 99, 3],
          [4, 109.8, 4],
          [13, 115.4, 1],
        ],
        7.9,
        NEGRO,
        GRIS
      );
      mecha(
        m,
        [
          [6, 98.6, 7],
          [14, 103.6, 9],
          [19.6, 111, 7],
        ],
        6.23,
        TINTA
      );
      mecha(
        m,
        [
          [-8, 99, 9],
          [-1, 96, 18],
          [5.46, 88.5, 23.66],
          [2.84, 78.4, 26.67],
        ],
        7.72,
        NEGRO
      );
      mecha(
        m,
        [
          [-5.7, 97.48, 10],
          [-1.4, 94.8, 21.7],
          [3.47, 89.5, 27.25],
          [2.32, 80.8, 27.54],
        ],
        3.95,
        CARBON
      );
      mecha(
        m,
        [
          [-7.4, 98.4, 12],
          [-13.1, 93.2, 18],
          [-14.7, 85.2, 19.7],
        ],
        5.48,
        TINTA
      );
      mecha(
        m,
        [
          [2.5, 98.6, 8],
          [10.6, 94.4, 15.4],
          [15.2, 87.3, 18],
        ],
        5.92,
        TINTA
      );
    });
  }

  function noelle(m) {
    const mangas = brazos(MARFIL, ORO, 0.55, 33);
    Object.assign(mangas[1], { vueltas: 1, rayas: [NEGRO, NEGRO, NEGRO, NEGRO, NEGRO, OROO, MARFIL, MARFIL] });
    base(
      m,
      {
        pestanas: true,
        cejas: '#897792',
        bota: MARFIL,
        calcetin: ORO,
        canaMas: 3,
        brazos: mangas,
      },
      () => {
        prenda(m, MARFIL, 26);
        falda(m, MALVA, { y: 8.4, r: 27.3 });
        // El faldón queda visible entre las dos hojas de la túnica blanca.
        const radio = y => 25.76 + max(0, 16.4 - y) * 0.35;
        const pliegue = (u, v) => {
          const a = (u - 0.5) * 1.68,
            y = 27 - 17.4 * v,
            r = radio(y) + sin(8 * a) ** 2 * v;
          return [r * sin(a), y, 0.9 * r * cos(a)];
        };
        m.pon(sabana(36, 5, pliegue), MALVA);
        const tunica = (u, v) => {
          const abre = 0.15 + 0.49 * v,
            a = mezcla(abre, VUELTA - abre, u);
          const y = 30 - v * (19.86 - 1.52 * cos(a)),
            r = radio(y) + 1.24 + 0.43 * cos(a * 7) * v;
          return [r * sin(a), y, r * cos(a) * 0.9];
        };
        m.pon(sabana(40, 6, tunica), MARFIL);
        m.sin(() => {
          hilo(
            m,
            puntos(42, t => tunica(t, 1)),
            0.63,
            ORO,
            54
          );
          for (const t of [0, 1])
            hilo(
              m,
              puntos(10, v => tunica(t, v)),
              0.56,
              ORO,
              12
            );
        });
        cinturon(m, VINO, 28.4, 4.4, 3.1);
        c.correa(
          m,
          [
            [0.34, 43.4],
            [-0.19, 34],
            [-0.48, 29.7],
            [-0.75, 23],
          ],
          1.68,
          CUERO,
          2.85
        );
        grimorio(m, -1, '#b43041');
        manto(m, NEGRO, CARBON, OROO, a => 25.34 - 3.74 * a + 1.64 * sin(PI * a * 2), { izq: 36, der: 42, r: 0.81 });
        toro(m, 1);
        const orilla = a => 35.68 + 4.1 * abs(a);
        pano(m, -1.65, 0.2, () => 47.1, orilla, 1.75, NEGRO, 22, 5);
        ribete(m, -1.64, 0.14, orilla, 2.07, 0.68, OROO);
        hilo(
          m,
          [
            [-8, 39, 21],
            [-14, 41, 17.91],
            [-15, 37, 18.54],
            [-8, 37, 23.1],
          ],
          1.09,
          ORO,
          15
        );
        hilo(
          m,
          [
            [-7.85, 38.64, 21.68],
            [-13.3, 34.35, 20.5],
            [-18, 32.46, 17.71],
          ],
          0.86,
          OROO,
          9
        );
        broche(m, enRopa(-0.35, 39.1, 3.22), 4.48, ORO, -0.35);
      }
    );
    enCabeza(m, {}, () => {
      const PLATA = '#e1dbee',
        BRILLO = '#f8f7ff';
      pelo(m, LILA, PLATA, 1.6);
      for (const l of [-1, 1]) {
        // Las raíces y las colas siguen el mismo hueso que la cabeza. Pasan por detrás
        // de las orejas y se curvan hacia fuera al llegar a la altura de la manga.
        const cola = [
          [14 * l, 92, -11],
          [25 * l, 97.8, -17.4],
          [34.5 * l, 88, -22.6],
          [38.4 * l, 65.5, -23.4],
          [38 * l, 52.4, -19.2],
          [42.6 * l, 38.3, -20.4],
        ];
        m.tubo(cola, t => 0.31 + 6.76 * (1 - paso(0.68, 1, t)), LILA, { n: 14, tramos: 24 });
        m.tubo(
          cola.slice(1).map(([x, y, z]) => [x - 2 * l, y + 1, z + 3.3]),
          t => 0.13 + 4.75 * (1 - paso(0.65, 1, t)),
          PLATA,
          { n: 10, tramos: 20 }
        );
        m.sin(() => {
          hilo(
            m,
            cola.map(([x, y, z], i) => [x + [2, 2, 2, 2, 1.52, 0][i] * l, y, z + [2, 4.9, 5.9, 5.87, 4.14, 0][i]]),
            0.72,
            BRILLO,
            25
          );
          hilo(
            m,
            cola.map(([x, y, z], i) => [x + [1, 4, 4, 4, 3, 0][i] * l, y, z - [1.3, 4.46, 5.32, 5.25, 3.4, 0][i]]),
            0.85,
            '#a596c5',
            25
          );
        });
        m.cil(7.47, 7.66, 4.72, VINO, { x: 23.7 * l, y: 97.62, z: -16.55, rz: -l * 1.4, n: 18 });
        bola(m, [23.2 * l, 97.42, -9.85], 2.57, ORO);
        mecha(
          m,
          [
            [12 * l, 96, -1],
            [18 * l, 98.3, -4],
            [23.47 * l, 99, -14],
          ],
          5.64,
          LILA
        );
        mecha(
          m,
          [
            [10.7 * l, 94.3, 6],
            [19.6 * l, 89.1, 13.9],
            [22.4 * l, 74.1, 18],
          ],
          4.6,
          LILA,
          BRILLO
        );
      }
      mecha(
        m,
        [
          [0, 98.8, 7],
          [-8, 96.2, 16.5],
          [-16, 88.2, 18.9],
        ],
        6.4,
        PLATA,
        BRILLO
      );
      mecha(
        m,
        [
          [-2, 98.3, 9],
          [0, 93.5, 18.8],
          [6.38, 85.96, 21.6],
        ],
        6.51,
        PLATA,
        BRILLO
      );
      mecha(
        m,
        [
          [4, 97.7, 6],
          [9.3, 92.4, 16.1],
          [16.1, 88.4, 17.4],
        ],
        5.73,
        LILA
      );
    });
  }

  for (const [nombre, traje] of Object.entries({ asta, yami, julius, yuno, noelle })) {
    VESTIR[nombre] = m => {
      traje(m);
      relieve(m);
    };
  }
}

// La ropa deja sombra en los pliegues y bajo el mentón. Se calcula una
// única vez al coser el molde. El tinte permanece sobre el mismo vértice
// al bailar y el personaje comparte el material del resto de la villa.
function relieve(m) {
  const h = 52,
    fila = h * h,
    n = h * fila,
    escala = 0.36;
  let capa = new Uint8Array(n),
    otra = new Uint8Array(n);
  const origen = 26 + 5 * h + 26 * fila;
  for (const { attributes: a } of m.partes) {
    const p = a.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const j = origen + Math.round(p[i] * escala) + Math.round(p[i + 1] * escala) * h + Math.round(p[i + 2] * escala) * fila;
      capa[j] = 255;
    }
  }
  for (const salto of [1, h, fila]) {
    for (let i = salto; i < n - salto; i++) otra[i] = (capa[i - salto] + 2 * capa[i] + capa[i + salto]) >> 2;
    [capa, otra] = [otra, capa];
  }
  function densidad(x, y, z) {
    const a = Math.floor(x),
      b = Math.floor(y),
      d = Math.floor(z);
    const i = origen + a + b * h + d * fila,
      u = x - a,
      v = y - b,
      w = z - d;
    const p0 = capa[i] * (1 - u) + capa[i + 1] * u,
      p1 = capa[i + h] * (1 - u) + capa[i + h + 1] * u;
    const p2 = capa[i + fila] * (1 - u) + capa[i + fila + 1] * u,
      p3 = capa[i + fila + h] * (1 - u) + capa[i + fila + h + 1] * u;
    return ((p0 * (1 - v) + p1 * v) * (1 - w) + (p2 * (1 - v) + p3 * v) * w) / 255;
  }
  for (const { attributes: a } of m.partes) {
    const p = a.position.array,
      normal = a.normal.array,
      c = a.color.array;
    for (let i = 0; i < p.length; i += 3) {
      if (c[i] < 0) continue;
      const x = p[i],
        y = p[i + 1],
        z = p[i + 2],
        nx = normal[i],
        ny = normal[i + 1],
        nz = normal[i + 2];
      const q = densidad(x * escala + 1.6 * nx, y * escala + 1.6 * ny, z * escala + 1.6 * nz);
      const sombra = Math.min(0.56, q * 0.88) * (0.83 - 0.25 * ny);
      const luz = 1 + 0.144 * ny;
      c[i] *= luz * (1 - sombra);
      c[i + 1] *= luz * (1 - sombra * 0.93);
      c[i + 2] *= luz * (1 - sombra * 0.76);
    }
  }
}
