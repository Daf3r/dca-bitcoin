// Ropa de los oficios que siguen en la plaza. Se cose en el modelo habitual para conservar sus objetos,
// cambios de ropa y gestos de trabajo. Los oficios de la nave llegan por separado con su tripulación.
import * as T from 'three';
import { MANO_D } from './huesos.js';
import { mezcla, paso, tope } from './util.js';
import { CORAL, CREMA, TURQ, SOL, MAR } from './paleta.js';

const CUERO = '#a8673c',
  HEBILLA = '#7a4528',
  AZUL = '#31618a',
  MIEL = '#d99a2e',
  TEJA = '#b9503c';
/** Aquí ninguna tela pide un material propio por su color (870): la ropa lleva el tejido de todos. */
export const TELAS = {};

// Dos hilos cruzados dan matiz a la tela. Se tiñe el molde una sola vez, antes de vestir al oso.
// Así el dibujo sigue al brazo y no hace falta duplicar el material de la familia ni su contorno.
function sarga(m, desde, pulido = false) {
  for (let k = desde; k < m.partes.length; k++) {
    const { position: p, color: c, normal: n } = m.partes[k].attributes;
    for (let i = 0; i < p.count; i++) {
      if (c.getX(i) < 0) continue; // Valores de luz reservados en la piel.
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      // Las vueltas de la tela se aclaran por arriba. El cuero, los cristales y el latón tienen un destello más estrecho.
      const vuelta = 0.093 * n.getY(i);
      const destello = pulido ? 0.46 * Math.max(0, 0.66 * n.getZ(i) + 0.57 * n.getY(i) - 0.48 * n.getX(i)) ** 6 : 0;
      const hilo = 0.114 * Math.cos(0.33 * x + 0.68 * y - 0.26 * z) + 0.087 * Math.cos(0.36 * x - 0.48 * y + 0.32 * z);
      const tono = 0.98 + vuelta + (pulido ? 0.42 * hilo : hilo);
      c.setXYZ(i, tono * c.getX(i) + destello, tono * c.getY(i) + 0.9 * destello, tono * c.getZ(i) + 0.72 * destello);
    }
  }
}

// El canalé alterna dos pasadas del borde. El último meridiano comparte color con
// el primero aun cuando el perfil lejano utilice un número impar de lados.
function canale(g, filas = 4) {
  const c = g.attributes.color,
    lados = c.count / filas - 1;
  for (let i = 0; i <= lados; i++)
    for (let j = 1; j < filas - 1; j++) {
      const k = i * filas + j,
        claro = ((i === lados ? 0 : i) + j) % 2,
        hilo = 0.064 * claro;
      const tono = claro ? 1.096 : 0.773;
      c.setXYZ(k, tono * c.getX(k) + hilo, tono * c.getY(k) + 0.92 * hilo, tono * c.getZ(k) + 0.74 * hilo);
    }
}

export function vistenMundo({ CABEZA, CUERPO, ORO, FONDO, anchoTorso, boton, base, bigote, correa, enRopa, falda, pano, prenda, sabana }, piezas) {
  /** Las antiparras subidas a la frente: dos cristales con su aro y la correa por detrás. Van dentro del sitio de un gorro. */
  function antiparras(m, correa_, aro, { y = 8.4, z = 26.6, r = 29.4 } = {}) {
    const desde = m.partes.length;
    m.torno(
      [
        [r, y - 4],
        [r + 1.5, y - 3.4],
        [r + 1.1, y - 0.6],
        [r - 0.8, y],
      ],
      correa_,
      { sz: 0.93, n: 28 },
    );
    for (const s of [-1, 1])
      m.en({ x: s * 9.2, y, z, rx: -0.3, ry: s * 0.34 }, () =>
        m
          .cil(7.2, 6.8, 3.2, HEBILLA, { rx: Math.PI / 2, n: 24 })
          .pon(new T.TorusGeometry(6.4, 1.4, 7, 20), aro, { z: 1.6 })
          .pon(new T.SphereGeometry(5.9, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#9fdfe4', { rx: Math.PI / 2, z: 1.2, sy: 0.34 })
          .sin(() => m.esfera(1, '#ffffff', { x: -2.1, y: 2.1, z: 2.9, sx: 1.4, sy: 1, sz: 0.4, n: 9 })),
      );
    m.bloque(3.6, 2.1, 2, HEBILLA, { y: y + 0.2, z: z + 2, r: 0.8 });
    sarga(m, desde, true);
  }
  /** El gorro de aviador: tela ceñida, orejeras que cuelgan a los lados de la cara y borra en la orilla. */
  function gorroDeAire(m, tela_, borra, aro = SOL, correa_ = HEBILLA) {
    const desde = m.partes.length;
    m.hueso = CABEZA;
    // Las orejeras, primero: bajan por fuera de los mofletes, un poco abiertas, con su cinta suelta.
    for (const l of [-1, 1])
      m.en({ x: 31.4 * l, y: 80, z: -3, rz: 0.13 * l, ry: 0.08 * l }, () => {
        const f = new T.Shape();
        f.moveTo(-10.5, 3);
        f.lineTo(10.5, 3);
        f.bezierCurveTo(10.8, -9, 8.6, -20, 0, -22.5);
        f.bezierCurveTo(-8.6, -20, -10.8, -9, -10.5, 3);
        m.en({ ry: Math.PI / 2 }, () =>
          m.placa(f, 2.4, tela_, { z: -1.2, bisel: 0.8, curva: 9 }).tubo(
            [
              [-10.6, 0, 0],
              [-9.8, -10, 0],
              [-6.6, -18.6, 0],
              [0, -22.8, 0],
              [6.6, -18.6, 0],
              [9.8, -10, 0],
              [10.6, 0, 0],
            ],
            1.9,
            borra,
            { n: 7, tramos: 24 },
          ),
        );
        m.tubo(
          [
            [0.4 * l, -23, 0],
            [1.6 * l, -29, 1.6],
            [0.6 * l, -34.5, 2.4],
          ],
          0.9,
          correa_,
          { n: 6, tramos: 8 },
        ).bloque(1.6, 3, 2.6, ORO, { x: 0.8 * l, y: -33.6, z: 2.2, r: 0.5 });
      });
    m.en({ y: 81.5, z: -1.4, rx: -0.2 }, () => {
      m.torno(
        [
          [26, -2.6],
          [29.4, -1.8],
          [30, 1],
          [29.6, 6],
          [28.2, 11],
          [25.4, 15.6],
          [20.6, 19.6],
          [14, 22.4],
          [7, 23.8],
          [0, 24.2],
        ],
        tela_,
        { sz: 0.93, n: 28 },
      ).torno(
        [
          [28.6, -3.4],
          [30.9, -2.4],
          [31.1, -0.2],
          [29.6, 0.6],
        ],
        borra,
        { sz: 0.93, n: 28 },
      );
      canale(m.partes.at(-1));
      m.tubo(
        Array.from({ length: 17 }, (_, i) => {
          const a = -1.36 + (i * 2.72) / 16;
          return [0, 24.6 * Math.cos(a) ** 0.72, 28.4 * 0.93 * Math.sin(a)];
        }),
        0.9,
        correa_,
        { n: 7, tramos: 26 },
      );
      sarga(m, desde);
      antiparras(m, correa_, aro);
    });
  }
  /** El gorro de mar: la banda, la copa blanda y su borla, echado a un lado. La borla nunca es blanca: entre las orejas parecía otra. */
  function gorroDeMar(m, copa, banda, borla, l = 1) {
    const desde = m.partes.length;
    m.hueso = CABEZA;
    m.en({ y: 85, z: -1, rx: -0.08, rz: -0.07 * l }, () =>
      m
        .torno(
          [
            [25.4, -1.6],
            [28.2, -0.8],
            [28.4, 5],
            [26.6, 6.2],
          ],
          banda,
          { sz: 0.92, n: 28 },
        )
        .torno(
          [
            [28.2, 1.2],
            [29, 1.6],
            [29, 3],
            [28.2, 3.4],
          ],
          CREMA,
          { sz: 0.92, n: 28 },
        )
        .torno(
          [
            [26, 4],
            [31.6, 6.6],
            [33, 10],
            [29.6, 13.4],
            [18.6, 16],
            [0, 16.8],
          ],
          copa,
          { sz: 0.93, n: 26 },
        )
        .esfera(4.4, borla, { y: 18.6, sy: 0.86, n: 14 }),
    );
    canale(m.partes[desde]);
    sarga(m, desde);
  }
  /** La gorra de capitán: la banda, la copa ancha y plana, y la visera corta. */
  function gorraDeCapitan(m, copa, banda, vis) {
    const desde = m.partes.length;
    m.hueso = CABEZA;
    m.en({ y: 83.4, z: -0.8, rx: -0.09 }, () => {
      m.torno(
        [
          [26, -1.2],
          [28.4, -0.2],
          [28.8, 6.4],
          [27, 7],
        ],
        banda,
        { sz: 0.92, n: 28 },
      ).torno(
        [
          [27, 5.8],
          [30.4, 8],
          [34.4, 12.4],
          [34.6, 14.4],
          [31.6, 16.6],
          [17, 18.4],
          [0, 19],
        ],
        copa,
        { sz: 0.92, n: 28 },
      );
      canale(m.partes[desde]);
      sarga(m, desde);
      const visera = m.partes.length;
      m.torno(
        [
          [28.8, 5.2],
          [29.7, 5.8],
          [28.9, 6.6],
        ],
        ORO,
        { sz: 0.92, n: 28 },
      );
      m.cil(17.3, 17.5, 1.7, vis, { z: 24.8, y: -1.42, sz: 0.687, rx: 0.17, n: 28 });
      m.cil(16.8, 16.8, 0.73, ORO, { z: 25, y: -2.2, sz: 0.683, rx: 0.17, n: 28 });
      for (const l of [-1, 1]) m.esfera(1.6, ORO, { x: 26.4 * l, y: 2.6, z: 10.6, n: 9 });
      sarga(m, visera, true);
    });
  }

  function cuello(m, c) {
    const desde = m.partes.length;
    m.torno(
      [
        [13, 43.4],
        [19.4, 43.2],
        [21.4, 45],
        [20.4, 47],
        [17, 47.8],
      ],
      c,
      { sz: 0.96, n: 28 },
    ).torno(
      [
        [13, 46.6],
        [18.8, 47],
        [20, 49],
        [17.8, 51.2],
        [12, 52.6],
      ],
      c,
      { sz: 0.95, n: 28 },
    );
    for (const g of m.partes.slice(desde)) canale(g, 5);
    sarga(m, desde);
  }
  Object.assign(piezas.panadera, {
    cinta(m) {
      const desde = m.partes.length;
      m.torno(
        [
          [28, 1.6],
          [29, 2.2],
          [29, 6.4],
          [28, 7],
        ],
        TURQ,
        { sz: 0.92, n: 26 },
      );
      canale(m.partes.at(-1));
      sarga(m, desde);
    },
    cuello: (m) => cuello(m, TURQ),
  });
  piezas.globero.gorro = (m) => gorraDeCapitan(m, CREMA, MAR, '#3a2a2a');
  Object.assign(piezas.musico, {
    mangas: ['#2a3263', '#2a3263'],
    pecho(m) {
      // El tono original de la chaqueta sigue respondiendo a la elección de la familia.
      rayas(m, '#2a3263');
    },
    cuello: (m) => cuello(m, CORAL),
    gorro: (m) => gorroDeMar(m, CORAL, AZUL, SOL),
  });
  Object.assign(piezas.cartero, {
    pecho(m) {
      const desde = m.partes.length;
      m.torno(
        [
          [anchoTorso(15) + 0.4, 13],
          [anchoTorso(15) + 3.4, 13.6],
          [anchoTorso(16) + 3.6, 16],
          [anchoTorso(17) + 1, 17.4],
        ],
        CREMA,
        { sz: FONDO + 0.02, n: 26 },
      );
      m.sin(() => {
        for (const y of [30, 37]) boton(m, 0, y, 1.5, ORO);
      });
      sarga(m, desde, true);
      cuello(m, CREMA);
    },
    gorro: (m) => gorroDeAire(m, CUERO, CREMA),
  });

  // Los cuatro oficios de la montaña. Conservan en las manos los útiles del boceto.
  function rayas(m, color) {
    const desde = m.partes.length;
    // Mismos 34 lados que la camisa y un poco de holgura hasta el borde de cada franja.
    for (let y = 26; y < 49; y += 8)
      m.torno(
        [
          [anchoTorso(y) + 2.18, y],
          [anchoTorso(y + 2) + 2.32, y + 2],
          [anchoTorso(y + 4) + 2.18, y + 4],
        ],
        color,
        { sz: FONDO + 0.02, n: 34 },
      );
    sarga(m, desde);
  }
  /** El gorro de lana con orejeras, trenzas y borla: el de quien todavía no vuela. */
  function gorroDeLana(m, a, b, borla = SOL) {
    const desde = m.partes.length;
    m.hueso = CABEZA;
    m.en({ y: 81.5, z: -1.2, rx: -0.12 }, () =>
      m
        .torno(
          [
            [26, -2.4],
            [29.8, -1.4],
            [30.4, 1.6],
            [30, 6.4],
            [28.6, 11.4],
            [25.6, 16.2],
            [20.6, 20.4],
            [13.6, 23.4],
            [6.6, 24.8],
            [0, 25.2],
          ],
          a,
          { sz: 0.93, n: 26 },
        )
        .torno(
          [
            [30.2, 7],
            [30.9, 8],
            [30, 11],
            [28.6, 11.6],
          ],
          b,
          { sz: 0.93, n: 26 },
        )
        .torno(
          [
            [25.8, 16.4],
            [25.4, 17.6],
            [21.6, 20.8],
            [20, 20.8],
          ],
          b,
          { sz: 0.93, n: 24 },
        )
        .torno(
          [
            [28.8, -3],
            [31.6, -2],
            [31.9, 2.4],
            [30, 3.6],
          ],
          b,
          { sz: 0.93, n: 26 },
        )
        .esfera(5.4, borla, { y: 28.4, n: 14 })
        .esfera(1, a, { x: 2.4, y: 31, z: 2.2, sx: 2.2, sy: 1.8, sz: 2.2, n: 9 }),
    );
    for (const g of m.partes.slice(desde + 1, desde + 4)) canale(g);
    for (const l of [-1, 1])
      m.en({ x: 31 * l, y: 80, z: -3, rz: 0.12 * l }, () => {
        m.esfera(1, a, { y: -5, sx: 2.6, sy: 11.6, sz: 9.4, n: 16 });
        m.tubo(
          [
            [0, -15, 0],
            [1.4 * l, -22, 1.4],
            [0.8 * l, -30, 2.4],
          ],
          (t) => 1.5 - 0.3 * t,
          b,
          { n: 7, tramos: 10 },
        ).esfera(2.5, a, { x: 0.8 * l, y: -31.6, z: 2.5, n: 10 });
      });
    sarga(m, desde);
  }
  /** La bufanda: dos vueltas al cuello y las puntas, una delante y otra que el aire se lleva por detrás. */
  function bufandaAlAire(m, a, b, { l = 1, delante = true, vuela = true } = {}) {
    const desde = m.partes.length;
    m.torno(
      [
        [13, 43.4],
        [19.4, 43.2],
        [21.4, 45],
        [20.4, 47],
        [17, 47.8],
      ],
      a,
      { sz: 0.96, n: 26 },
    ).torno(
      [
        [13, 46.6],
        [18.8, 47],
        [20, 49],
        [17.8, 51.2],
        [12, 52.6],
      ],
      a,
      { sz: 0.95, n: 26 },
    );
    for (const g of m.partes.slice(desde)) canale(g, 5);
    if (delante) {
      const c = 0.5 * l,
        w = 0.2;
      pano(
        m,
        c - w,
        c + w,
        () => 45,
        () => 25.5,
        2.7,
        a,
        8,
        8,
      );
      for (const y of [28.4, 32.6])
        pano(
          m,
          c - w,
          c + w,
          () => y + 1.9,
          () => y,
          3.05,
          b,
          8,
          2,
        );
      for (let i = 0; i < 5; i++) {
        const g = c - w + ((i + 0.5) / 5) * 2 * w,
          p = enRopa(g, 25.6, 2.8),
          q = enRopa(g, 23.2, 3.2);
        m.tubo([p, q], 0.62, b, { n: 5, tramos: 2 });
      }
    }
    if (vuela) {
      // la tela por sus dos caras, en franjas; termina en flecos
      const en = (u, v) => [
        mezcla(5, 42, u) * l,
        45 + 9 * u * u + 3.4 * Math.sin(u * 6.6) * u + (v - 0.5) * (7.5 + 3.5 * u),
        -14.6 - 9 * u + 2.6 * Math.sin(u * 5.2 + 0.6) * u,
      ];
      for (const [u0, u1, c, n] of [
        [0, 0.62, a, 16],
        [0.62, 0.72, b, 3],
        [0.72, 0.82, a, 3],
        [0.82, 0.92, b, 3],
        [0.92, 1, a, 3],
      ]) {
        m.sin(() => {
          for (const s of [0, 1])
            m.pon(
              sabana(n, 3, (u, v) => en(mezcla(u0, u1, s ? 1 - u : u), v)),
              c,
            );
        });
        for (const v of [0, 1])
          m.tubo(
            [0, 0.33, 0.66, 1].map((u) => en(mezcla(u0, u1, u), v)),
            0.85,
            c,
            { n: 5, tramos: n },
          );
      }
      for (let i = 0; i < 5; i++) {
        const p = en(1, 0.06 + i * 0.22),
          q = en(1.09, i * 0.25);
        m.tubo([p, q], 0.75, b, { n: 5, tramos: 2 });
      }
    }
    sarga(m, desde);
  }
  /** El chaleco de borra: abierto, sin mangas, con la orilla gruesa y clara. `acolchado`, el de costuras. */
  function chaleco(m, color, borra, { abre = 0.36, y0 = 16, escote = 33, cuello = true, acolchado = false } = {}) {
    const desde = m.partes.length;
    const sube = (a) => mezcla(escote, 50.6, paso(abre, abre + 0.75, a > Math.PI ? 6.2832 - a : a) ** 0.8),
      G = 1.6;
    pano(m, abre, 6.2832 - abre, sube, () => y0, G, color, 40, 8);
    for (const s of [-1, 1])
      m.tubo(
        [
          ...Array.from({ length: 8 }, (_, i) => enRopa(s * abre, mezcla(y0, escote, i / 7), G)),
          ...Array.from({ length: 9 }, (_, i) => {
            const a = abre + ((i + 1) / 9) * 0.75;
            return enRopa(s * a, sube(a), G);
          }),
        ],
        1.9,
        borra,
        { n: 7, tramos: 26 },
      );
    m.tubo(
      Array.from({ length: 41 }, (_, i) => enRopa(mezcla(abre, 6.2832 - abre, i / 40), y0, G)),
      1.7,
      borra,
      { n: 7, tramos: 46 },
    );
    if (acolchado)
      for (const y of [y0 + 2.2, y0 + 6.8, y0 + 11.4])
        m.sin(() =>
          m.tubo(
            Array.from({ length: 33 }, (_, i) => enRopa(mezcla(abre + 0.05, 6.2332 - abre, i / 32), y, G)),
            0.6,
            acolchado,
            { n: 5, tramos: 38 },
          ),
        );
    if (cuello)
      m.torno(
        [
          [12, 44.6],
          [20.6, 44.4],
          [22.4, 46.8],
          [20.6, 49.4],
          [14, 51],
        ],
        borra,
        { sz: 0.96, n: 26 },
      );
    sarga(m, desde);
  }
  /** Un rollo de cabo, para llevar en la mano o al hombro. */
  function rollo(m, r, o, n = 4) {
    const desde = m.partes.length;
    m.en(o, () => {
      for (let i = 0; i < n; i++) {
        const g = new T.TorusGeometry(r - (i % 2) * 0.9, 1.35, 7, 26),
          uv = g.attributes.uv;
        m.pon(g, i % 2 ? '#d9b27a' : '#ecca92', { z: (i - (n - 1) / 2) * 2.2 });
        const c = m.partes.at(-1).attributes.color;
        for (let j = 0; j < c.count; j++) {
          const tono = 1 + 0.22 * Math.cos(2 * Math.PI * (uv.getX(j) * 11 + uv.getY(j) * 2));
          c.setXYZ(j, c.getX(j) * tono, c.getY(j) * tono, c.getZ(j) * tono);
        }
      }
      m.bloque(3.4, 3.4, n * 2.4, CORAL, { y: r, r: 0.8 });
    });
    sarga(m, desde);
  }
  return {
    /** Quien cala los cascos en la primera isla: camiseta de rayas, mandil de cuero, gorro de lana y mazo. */
    calafate(m) {
      const B = { rayas: [CREMA, AZUL], vueltas: 3, manga: CREMA, largo: 0.62 };
      base(
        m,
        {
          orejas: 'lado',
          bigote: true,
          cejas: '#a9a2b4',
          pantalon: '#4a5b74',
          bota: '#6b4028',
          brazos: [
            { ...B, codo: [-28, 32, 4], mano: [-25, 22, 11], cierra: 0.42 },
            { ...B, codo: [30, 34, 5], agarra: { p: [36, 41, 18], eje: [0.26, 1, 0] } },
          ],
        },
        () => {
          prenda(m, CREMA, 24);
          rayas(m, AZUL);
          const desde = m.partes.length;
          pano(
            m,
            -1.2,
            1.2,
            (a) => mezcla(43.5, 29.6, paso(0.46, 0.76, Math.abs(a))),
            (a) => 12.4 + 5 * tope((Math.abs(a) - 0.7) / 0.5) ** 2,
            1.8,
            CUERO,
            40,
            9,
          );
          correa(
            m,
            [
              [-3.05, 29.4],
              [-2, 29.2],
              [-1, 29.2],
              [0, 29],
              [1, 29.2],
              [2, 29.2],
              [3.05, 29.4],
            ],
            1.6,
            HEBILLA,
            1.8,
          );
          for (const l of [-1, 1])
            correa(
              m,
              [
                [0.46 * l, 42.8],
                [0.62 * l, 47.4],
                [1.4 * l, 50.8],
                [2.4 * l, 50.6],
              ],
              1.4,
              HEBILLA,
              1,
            );
          // Los dos cabos del mandil se atan detrás, debajo de la camisa.
          m.bloque(6.7, 4.6, 2.52, HEBILLA, { y: 29.4, z: -23.44, r: 1 });
          m.cil(1.2, 1.2, .62, SOL, { y: 29.4, z: -24.76, rx: Math.PI / 2, n: 10 });
          sarga(m, desde);
          m.hueso = MANO_D;
          const mazo = m.partes.length;
          m.en({ x: 36, y: 41, z: 18, rz: -0.254 }, () => {
            m.cil(1.7, 1.9, 32, '#c98a45', { y: 4, n: 12 }).cil(6, 6, 15, '#a8622e', { y: 20, rz: Math.PI / 2, n: 20 });
            for (const l of [-1, 1]) m.cil(6.3, 6.3, 1.6, SOL, { x: 6.2 * l, y: 20, rz: Math.PI / 2, n: 20 });
          });
          sarga(m, mazo, true);
          m.hueso = CUERPO;
        },
      );
      bigote(m, '#cfc8d6', 1);
      gorroDeLana(m, CORAL, CREMA);
    },
    /** Quien otea desde el balcón del millón: chaquetón, bufanda, gorro de aviador y su catalejo. */
    vigia(m) {
      const B = { manga: AZUL, puno: CREMA };
      base(
        m,
        {
          orejas: 'lado',
          pestanas: true,
          boca: 'abierta',
          cejas: false,
          pantalon: '#6b5138',
          bota: HEBILLA,
          brazos: [B, { ...B, codo: [29, 36, 7], agarra: { p: [31, 43, 20], eje: [0.55, 1, 0.12] } }],
        },
        () => {
          prenda(m, AZUL, 13, { borde: CREMA });
          const desde = m.partes.length;
          for (const y of [20, 27, 34]) for (const l of [-1, 1]) boton(m, 5 * l, y, 1.5, ORO, 0.3);
          sarga(m, desde, true);
          bufandaAlAire(m, SOL, CREMA, { delante: true });
          m.hueso = MANO_D;
          const lente = m.partes.length;
          m.en({ x: 31, y: 43, z: 20, rz: -0.5, rx: 0.12 }, () => {
            m.cil(2.6, 2.9, 13, HEBILLA, { y: -3, n: 16 })
              .cil(3.4, 3.4, 2, ORO, { y: -10, n: 16 })
              .cil(3.3, 3.3, 11, CUERO, { y: 8, n: 16 })
              .cil(3.7, 3.7, 1.8, ORO, { y: 3, n: 16 })
              .cil(4.2, 4.2, 9, HEBILLA, { y: 17.6, n: 16 })
              .cil(4.8, 4.8, 2.2, ORO, { y: 22.6, n: 16 })
              .cil(4, 4, 0.6, '#9fdfe4', { y: 23.8, n: 16 });
          });
          sarga(m, lente, true);
          m.hueso = CUERPO;
        },
      );
      gorroDeAire(m, CUERO, CREMA);
    },
    /** Quien cose las velas, junto a las casas de arriba: vestido, chaleco de costuras y la lona doblada en los brazos. */
    velera(m) {
      base(
        m,
        {
          orejas: 'lado',
          cola: false,
          pestanas: true,
          bota: TEJA,
          cejas: '#d2ab8c',
          brazos: [-1, 1].map((l) => ({
            manga: TURQ,
            puno: CREMA,
            codo: [28 * l, 31, 9],
            mano: [18 * l, 21, 24],
            dedos: [-0.6 * l, -0.1, 0.8],
            palma: [0, 1, 0],
            cierra: 0.3,
          })),
        },
        () => {
          prenda(m, TURQ, 24);
          falda(m, TURQ, {
            r: 29,
            capas: [
              [8.4, 2.4, CREMA],
              [13, 1.4, SOL],
            ],
          });
          chaleco(m, SOL, CREMA, { y0: 27, escote: 36, acolchado: MIEL });
          // El fardo acompaña el torso y las dos manos que lo sujetan.
          m.hueso = CUERPO;
          const desde = m.partes.length;
          const fardo = [
            [CREMA, 30, 0.03],
            [CORAL, 28.6, -0.04],
            [CREMA, 29.4, 0.05],
            [CORAL, 27.6, -0.02],
          ];
          for (const [i, [c, w, ry]] of fardo.entries()) m.bloque(w, 3.7, 15, c, { y: 23.6 + i * 3.5, z: 26, ry, r: 1.6 });
          m.bloque(3, 15, 15.8, HEBILLA, { x: -7, y: 28.8, z: 26, r: 1 });
          sarga(m, desde);
        },
      );
      m.hueso = CABEZA;
      const desde = m.partes.length;
      m.en({ y: 82.6, z: -0.8, rx: -0.12 }, () =>
        m
          .torno(
            [
              [27, -1],
              [28.8, 0.4],
              [28.4, 7],
              [26.2, 12.8],
              [21.2, 17.8],
              [12, 21.4],
              [0, 22.4],
            ],
            CORAL,
            { sz: 0.93, n: 24 },
          )
          .torno(
            [
              [28.6, -0.8],
              [29.8, 0.4],
              [29.6, 3.6],
              [28.4, 4.6],
            ],
            CREMA,
            { sz: 0.93, n: 24 },
          ),
      );
      canale(m.partes.at(-1));
      for (const g of [-0.9, 0.35]) m.esfera(1, CREMA, { x: 26 + 5 * Math.cos(g), y: 80 + 7 * Math.sin(g), z: -13, sx: 7, sy: 2.8, sz: 2, rz: g, n: 12 }); // el nudo, a un lado
      sarga(m, desde);
    },
    /** Quien amarra y suelta los puentes, en la pasarela: camisa clara, chaleco, gorro de mar y un rollo de cabo. */
    contramaestra(m) {
      base(
        m,
        {
          orejas: 'lado',
          pestanas: true,
          pantalon: AZUL,
          bota: HEBILLA,
          cejas: false,
          brazos: [
            { manga: CREMA, puno: TURQ, codo: [-31, 41, 6], mano: [-35, 57, 12], dedos: [-0.12, 1, 0.1], palma: [0.1, 0, 1], cierra: 0.12 },
            { manga: CREMA, puno: TURQ, codo: [27.5, 32, 2], agarra: { p: [31, 18, 8], eje: [0, 0.05, 1] }, dedos: [0.05, -1, 0], palma: [-1, 0, 0] },
          ],
        },
        () => {
          prenda(m, CREMA, 15);
          chaleco(m, CORAL, CREMA, { cuello: false });
          m.torno(
            [
              [13, 44.6],
              [19.4, 45.4],
              [18.8, 48.6],
              [12, 52],
            ],
            TURQ,
            { sz: 0.95, n: 28 },
          );
          canale(m.partes.at(-1));
          m.hueso = MANO_D;
          rollo(m, 10, { x: 31, y: 8, z: 8 }, 3);
          m.hueso = CUERPO;
        },
      );
      gorroDeMar(m, CREMA, AZUL, CORAL, -1);
    },
  };
}
