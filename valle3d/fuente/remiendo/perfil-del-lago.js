// Un solo paso de montaña, partido a la altura del puente. Las piedras
// cosidas de ambos estribos aún conservan el dibujo de la misma bóveda.
import * as T from 'three';
import { macizo } from './macizo.js';
import { fbm, mezcla, paso, ruido, tabla, tope } from './util.js';

const { cos, sin, hypot, PI, abs } = Math;
export const perfil = {
  nombre: 'Las dos mitades del desfiladero',
  x: 180,
  y: 184,
  d: 555,
  amplitud: 1.18,
  margen: 21,
  movimiento: `
    float isla=bloque>33.5 ? 1. : bloque>22.5 ? 2. : bloque;
    float t = uTiempo*.39 + isla*2.86;
    q.y += sin(t)*3.36;
    q.x += cos(t*.74 + isla)*1.3;
    if (bloque > 33.5) {
      float a=uTiempo*1.19+bloque*1.78;
      q.y-=7.*(1.-cos(a));
      q.x+=2.1*sin(a);
    } else if (bloque > 22.5) {
      float u=fract(uTiempo*.37+bloque*.382)*2.-1.;
      q.y+=(1.-u*u)*14.;
      q.x+=3.*sin(uTiempo*.9+bloque);
    } else if (bloque>2.5 && bloque<21.5) {
      q.x+=3.*cos(t);
      q.z+=9.*sin(t*.87);
      q.y+=4.2*sin(t*.66);
    }
  `,
  arma({ m, rocas, az, parte, luz, cipres, piel }) {
    const celeste = '#8ffcea',
      ambar = '#ffb755',
      violeta = '#49345d',
      aguja = new T.OctahedronGeometry(1);
    const canto = new T.IcosahedronGeometry(1),
      oro = ['#95502b', '#ffdd79'];
    for (const lado of [-1, 1])
      parte(lado < 0 ? 1 : 2, () => {
        const hielo = lado < 0,
          luzDe = hielo ? celeste : ambar;
        m.en({ x: lado * 76, y: hielo ? 15 : -8, z: hielo ? -6 : 4, rz: lado * 0.054 }, () => {
          // Los estratos se abren en dos quillas desiguales. Sobre ellas,
          // una superficie continua se talla para recibir nieve o escoria.
          piel(1, () =>
            rocas(
              [
                [-49, 5, '#291f44', lado * 14],
                [-37, 24, '#37305b', lado * 8],
                [-25, 42, hielo ? '#354a74' : '#632e42'],
                [-18, 49, violeta],
                [-14, 50, hielo ? '#26799b' : '#ce4831'],
                [-9, 55, hielo ? '#375e85' : '#803e47'],
                [-5, 51, hielo ? '#52b1be' : '#bb5742'],
              ],
              27,
              0.17
            )
          );
          const canales = hielo
            ? [
                [
                  [0, 8, 6.4, 2.6],
                  [17, 12, 4.2, 4.5],
                  [32, 11, 3.1, 8],
                  [43, 15, 2, 5.8],
                  [49, 16, 0.6, 6.4],
                  [54, 16, -2, 6.8],
                  [57, 16, -9, 6.4],
                  [59, 17, -30, 4.5],
                  [60, 17, -46, 3.8],
                  [62, 19, -77, 0.78],
                ],
              ]
            : [
                [
                  [-6, 8, 34, 2.7],
                  [1, 5, 34, 2.46],
                  [7, 3, 31, 3.2],
                  [16, 4, 21, 3.6],
                  [23, -4, 15, 2.4],
                  [29, -5, 9, 3.6],
                  [34, -10, 7, 5.1],
                  [42, -11, 4, 4.6],
                  [49, -8, 1.5, 3.2],
                  [54, -8, 0, 3.1],
                  [57, -8, -7, 3.5],
                  [58, -6, -23, 1.95],
                  [59, -6, -30, 2.8],
                ],
                [
                  [-6, 14, 34, 2.5],
                  [3, 17, 33, 2.8],
                  [12, 18, 26, 1.95],
                  [24, 22, 14, 2.4],
                  [33, 18, 9, 3],
                  [40, 21, 4.6, 2.5],
                  [46, 24, 1, 2],
                  [50, 25, -2, 2.5],
                  [52, 25, -18, 0.6],
                ],
              ];
          const borde = [];
          const cauces = canales.map(filas => {
            const [x, y, r] = [1, 2, 3].map(i => tabla(filas.map(q => [q[0], q[i]])));
            const z0 = filas[0][0],
              fin = filas.at(-1)[0],
              cortes = [];
            for (let i = 0; i < filas.length - 1; i++) {
              const [z] = filas[i],
                d = filas[i + 1][0] - z;
              const n = Math.ceil(Math.max(d / 2.3, abs(y(z + d) - y(z)) / 4));
              for (let k = 0; k < n; k++) {
                const b = z + (k * d) / n;
                cortes.push(b);
                for (const l of [-1, 1])
                  for (const margen of [r(b) * 0.83, r(b) + 1.3]) {
                    const a = x(b) + margen * l;
                    if (hypot(a, b) < 53) borde.push([a, b]);
                  }
              }
            }
            cortes.push(fin);
            return { x, y, r, z0, fin, cortes };
          });
          const cota = (x, z) => {
            const n = fbm(x * 0.063, z * 0.061),
              f = n - 0.44,
              r = hypot(x, z);
            let h;
            if (hielo) {
              const loma = hypot((x + 10) * 0.89, z + 8);
              h = 4 + 10 * f + (1 - paso(3, 41, loma)) * (37 + 28 * f);
            } else {
              const b = hypot(x - 11, z + 8) + f * 4;
              h = 5 + f * 15 + (1 - paso(10, 42, b)) * (35 + f * 33) - 18 * (1 - paso(5, 11, b));
            }
            const pasoPuente = paso(14, 21, -x * lado) * (1 - paso(8, 16, abs(z - 6)));
            h = mezcla(mezcla(h, 2, pasoPuente), -6, paso(46, 55, r));
            for (const c of cauces) {
              const u = tope(z, c.z0, c.fin);
              const d = hypot((z - u) * 2, x - c.x(u)) - c.r(u);
              const lecho = c.y(u);
              h = mezcla(mezcla(lecho - 2, lecho + 1.3 + 0.8 * f, paso(-0.36, 1.28, d)), h, paso(0.96, 6, d));
            }
            return h;
          };
          const escarcha = new T.Color(hielo ? '#dcffff' : '#a84834');
          const peña = new T.Color(hielo ? '#236695' : '#422339');
          const piso = piel(hielo ? 4 : 1, () =>
            macizo(m, {
              ancho: 55,
              fondo: 55,
              pasoMalla: 2.7,
              base: -9,
              cota,
              borde,
              pinta(c, x, y, z, n) {
                const a = ruido(x * 0.13, z * 0.14);
                c.copy(peña).lerp(escarcha, paso(0.1, 1, n) * (0.49 + 0.5 * a));
              },
            })
          );
          // Estrías del frente. Cada columna nace dentro del macizo, con
          // el canto claro arriba y una sombra de añil en el extremo roto.
          for (let i = 0; i < 39; i++) {
            const a = (i * 2 * PI) / 39,
              r = 36 + az() * 14,
              x = r * sin(a),
              z = r * cos(a);
            if (z > 0 && (hielo ? abs(x - 15) < 13 : abs(x - 7) < 25)) continue;
            const largo = 17 + az() ** 2 * 38 + 8 * sin(3 * a + lado),
              ancho = 3.6 + az() * 7;
            const tono = hielo ? '#386690' : '#9e4138';
            m.en({ x, z, y: -13, ry: a, rz: (az() - 0.5) * 0.45, rx: -0.75 + az() * 0.63 }, () => {
              piel(1, () =>
                rocas(
                  [
                    [-largo, ancho * (0.07 + az() * 0.59), '#2a2246', az() * 8 - 4],
                    [-largo * 0.64, ancho * 0.93, '#332b4b'],
                    [-largo * 0.34, ancho, '#40355d'],
                    [-3, ancho * 1.2, tono],
                    [6 + az() * 5, ancho * 0.79, hielo ? '#659dbe' : '#71414c'],
                  ],
                  6,
                  0.21
                )
              );
              if (i % 3 === 0) luz(hielo ? 2 : 3, () => m.cil(0.24, 1.26, largo * 0.54, luzDe, { z: ancho * 0.84, y: -largo * 0.3, rx: 0.13, n: 5 }));
            });
          }
          // Secciones cerradas. El centro es más caliente que las márgenes.
          // Al salir al vacío la anchura disminuye y se ve el reverso.
          for (const c of cauces) {
            const g = new T.BufferGeometry(),
              pos = [],
              col = [],
              ix = [];
            const tono = new T.Color(),
              centro = new T.Color(hielo ? '#40afbf' : '#ffce41');
            const orilla = new T.Color(hielo ? '#d6ffff' : '#ef440e');
            const n = 18;
            c.cortes.forEach((z, i) => {
              const k = paso(46, 56, z);
              for (let j = 0; j < n; j++) {
                const a = (j * 2 * PI) / n,
                  s = sin(a),
                  l = cos(a),
                  b = ruido(l * 3, z * 0.32);
                const d = 1.16 * c.r(z) * l;
                const espesor = (0.66 + 0.45 * b) * s;
                pos.push(c.x(z) + d, c.y(z) + espesor * (1 - k) - 0.12, z + espesor * k);
                tono
                  .copy(centro)
                  .lerp(orilla, tope(l * l + 0.43 * b))
                  .toArray(col, col.length);
                if (i) {
                  const f = i * n + j,
                    h = i * n + ((j + 1) % n);
                  ix.push(f - n, h - n, h, f - n, h, f);
                }
              }
            });
            const fin = pos.length / 3 - 1;
            for (let j = 1; j < n - 1; j++) ix.push(0, j + 1, j, fin, fin - j - 1, fin - j);
            g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
            g.setIndex(ix);
            g.computeVertexNormals();
            piel(hielo ? 3 : 5, () => luz(hielo ? 2 : 3, () => m.pon(g, new Float32Array(col))));
          }
          if (hielo) {
            // Crestas de cristal y abetos plantados a la cota de la nieve.
            for (const [x, z, h, r, a] of [
              [-32, -3, 32, 10, 0.44],
              [-20, -18, 42, 12, 0.29],
              [-9, -7, 47, 10, -0.11],
              [-18, 6, 27, 9, 0.08],
              [3, -19, 31, 8, -0.4],
              [22, -17, 26, 7, -0.31],
              [-33, 13, 17, 6, 0.6],
            ]) {
              m.en({ x, z, y: piso(x, z) - 10, rz: a }, () => {
                piel(4, () =>
                  rocas(
                    [
                      [0, r, '#396193'],
                      [h * 0.48, r * 0.99, '#3097c3'],
                      [h * 0.7, r * 0.79, '#6de1e8'],
                      [h, 0.54, '#edfffa', r * 0.17],
                    ],
                    6,
                    0.13
                  )
                );
              });
            }
            for (let i = 0; i < 66; i++) {
              const x = az() * 92 - 46,
                z = az() * 78 - 31;
              if (hypot(x, z) > 45 || abs(x - 8 - 0.16 * z) < 12 || (x > 18 && z < 18 && z > -8)) continue;
              const h = 9 + az() * 13,
                y = piso(x, z);
              if (y < 23) cipres(x, y - 1, z, h, '#22507a', '#e0ffff');
            }
            for (let i = 0; i < 21; i++) {
              const a = i * 0.34 + 0.46,
                r = 49 + az() * 3,
                x = r * sin(a),
                z = r * cos(a);
              if (z > 0 && x > 4 && x < 26) continue;
              const h = 14 + az() * 27;
              piel(4, () => m.cil(0.24, 3 + az() * 3, h, ['#88e7fa', '#2a6baf'], { x, y: -6 - h / 2, z, n: 6, rz: x * 0.002 }));
            }
            for (let k = 0; k < 4; k++)
              parte(34 + k, () =>
                luz(2, () =>
                  m.pon(aguja, celeste, {
                    x: 18 + k * 1.7,
                    y: -78 - k * 1.9,
                    z: 62,
                    sx: 1.16,
                    sy: 2.42,
                    sz: 1.16,
                  })
                )
              );
          } else {
            // Se ve el interior de la caldera incluso desde el costado.
            // Las lenguas de lava recorren la pendiente real hasta la poza.
            for (let j = 0; j < 44; j++) {
              const a = j * 2.4,
                x = sin(a) * 43,
                z = cos(a) * 43;
              if ((z > 0 && abs(x - 6) < 26) || (x < 0 && abs(z - 6) < 13)) continue;
              const h = 5 + az() * 16,
                r = 2.6 + az() * 3;
              piel(1, () => m.cil(r, r * 0.86, h, ['#37253f', '#844048'], { x, z, y: piso(x, z) + h * 0.29, n: 6, rz: -x * 0.005, ry: a }));
            }
            piel(1, () => m.pon(canto, ['#31223e', '#76323b'], { x: -5, y: -33, z: 51, sx: 17, sy: 8, sz: 14 }));
            luz(3, () => {
              m.esfera(9.5, ambar, { x: 11, y: 33, z: -8, sy: 0.34, n: 14 });
              m.cil(9, 10, 2.35, '#ff6b21', { x: -6, y: -27.69, z: 55, n: 12, sz: 0.68 });
              for (let k = 0; k < 5; k++) m.pon(aguja, '#ff7023', { x: -8 + az() * 4, y: -34 - k * 5, z: 60 + az() * 5, s: 1.01, sy: 2.5 });
            });
          }
          // Una rosca de sillería quebrada. El otro arco conserva las mismas
          // dovelas y el mismo listón de oro, pero le faltan las del remate.
          const pos = (x, y, z) => [-lado * x, y, z];
          for (const z of [0, 13]) {
            m.en({ x: -lado * 32, z }, () => {
              piel(2, () => m.caja(6, 25, 6, ['#382744', '#aa8290'], { y: 13.5 }));
              for (const y of [5, 25]) m.caja(7.5, 2, 7.5, oro, { y });
              m.cil(4.6, 4.2, 2, violeta, { n: 8, y: 27 });
              if (!hielo && z > 0) return;
              for (let i = 0; i < (hielo ? 5 : 3); i++)
                m.en({ rx: z > 0 ? -0.31 * i : 0.31 * i, y: 27, z: z > 0 ? -6.5 : 6.5 }, () => {
                  m.caja(5, 2.72, 4.5, oro, { z: z > 0 ? 6.5 : -6.5 });
                });
            });
          }
          for (let i = 0; i < 7; i++)
            m.en({ ry: (i - 3) * 0.39 }, () => {
              m.pon(canto, oro, { s: 2.47, z: 54, y: -9 });
              luz(3, () =>
                m.tubo(
                  [
                    [-3, 2, 45],
                    [0, 2, 53],
                    [1, -6, 55],
                    [3, -14, 54],
                    [3, -18, 43],
                  ],
                  1.08,
                  luzDe,
                  { n: 5, tramos: 8, tapas: false }
                )
              );
            });
          // Los dos extremos del puente dejan sitio para el cristal central.
          for (let i = 0; i < 7; i++) {
            const x = -lado * (26 + i * 5.4);
            m.caja(5.2, 4, 14, ['#75405a', '#e5b065'], { x, y: 2.7 - i * 0.1, z: 6.5, rz: i === 6 ? 0.11 * lado : 0 });
            if (i === 3)
              for (const z of [0, 13]) {
                m.cil(2, 1.65, 15, '#423453', { x, y: 8.8, z, n: 6 });
                luz(3, () => m.pon(aguja, luzDe, { x, y: 16, z, s: 3, sy: 5.1 }));
              }
          }
          for (const z of [0, 13]) {
            m.caja(34, 2.7, 2.4, violeta, { x: -lado * 43, y: -0.86, z });
            m.tubo([pos(29, -18, z), pos(45, -9, z), pos(58, -1, z)], 1.73, violeta, { tramos: 4, n: 5, tapas: false });
            luz(3, () =>
              m.tubo([pos(32, 13, z), pos(37, 12, z), pos(42, 11, z), pos(49, 8, z), pos(54, 6.5, z), pos(59, 2, z)], 0.83, '#ffcb64', {
                n: 5,
                tramos: 9,
                tapas: false,
              })
            );
          }
        });
      });
    // Fragmentos de la misma cantera. Cada uno describe su propio arco,
    // con profundidad y amplitud distintas en los dos lados de la grieta.
    const orbita = [
      [165, -8, -44],
      [146, 42, -38],
      [124, 68, -53],
      [78, 85, -20],
      [43, 69, 8],
      [24, 85, -22],
      [-41, 78, 7],
      [-76, 111, 9],
      [-114, 109, -35],
      [-143, 76, -51],
      [-165, 27, -16],
      [-168, -27, -7],
      [-128, -73, 44],
      [-85, -100, 31],
      [-39, -86, 19],
      [-16, -68, -12],
      [40, -104, 27],
      [89, -92, -3],
      [141, -78, -24],
    ];
    for (const [j, [x, y, z]] of orbita.entries()) {
      const r = 1.7 + az() * 5;
      parte(j + 3, () =>
        luz(j % 4 === 0 ? 3 : 0, () =>
          m.pon(j % 4 === 0 ? aguja : canto, j % 4 ? [violeta, j % 2 ? '#7b8dad' : '#984a49'] : j % 8 ? celeste : ambar, {
            x,
            y,
            z,
            s: r,
            sy: r * 1.55,
            rz: j * 0.51,
          })
        )
      );
    }
    parte(22, () =>
      luz(3, () => {
        m.pon(aguja, ['#395e9d', '#ffbb49'], { sx: 7.5, sy: 18.3, sz: 7.5, y: -7, z: 7 });
        m.pon(aguja, '#8affff', { sx: 3.6, sy: 10, sz: 3.6, y: -7, z: 12 });
        m.tubo(
          [
            [-8, -30, 4],
            [-2, -22, 9],
            [0.3, -8, 9],
            [6, 8, 4],
            [1, 17, 3],
            [9, 33, 2],
          ],
          1.32,
          celeste,
          { n: 5, tramos: 11, tapas: false }
        );
      })
    );
    for (let j = 0; j < 11; j++)
      parte(23 + j, () =>
        luz(3, () =>
          m.pon(aguja, j % 2 ? ambar : '#ff8851', { x: 88 + (az() - 0.5) * 30, y: 35 + az() * 15, z: 6, s: 1 + az(), sy: 2.5, rz: az() - 0.5 })
        )
      );
  },
};
