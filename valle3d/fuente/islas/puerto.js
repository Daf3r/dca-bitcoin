// Amarre del barco de línea junto al tren, embarcadero, carga y secadero de la ladera.
// Solo una malla móvil. Los cabos comparten el desplazamiento de sus dos extremos y la pasarela pivota en la torre.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, Modelo } from './util.js';
import { trama, cose, tablon, casco, gajos, manga, CORAL, CORALO, TURQ, TURQO, LONA, ROBLE, SOL, SOGA, TABLA, TABLAO, LATON } from './casas.js';
import { M } from './paleta.js';
import { fibra, matePuerto } from './veta-puerto.js';

export const TRAS = {
  v: ' attribute vec4 tras; varying vec4 vTras; uniform float uDoce;',
  p: 'vTras = vec4(tras.rgb, tras.a > .5 ? smoothstep(tras.a, tras.a + .32, uDoce) : 0.);',
  c: 'diffuseColor.rgb = mix(diffuseColor.rgb, vTras.rgb, vTras.a);',
};
const lonaAlViento = (sopla) =>
  `{ float r = dato.x < 3.5 ? smoothstep(.42, 1., uLona) : smoothstep(0., .46, uLona); transformed.y -= dato.y*(1. - r); transformed.z -= dato.z*(1. - r); if (dato.x < 3.5) transformed.y += .05*r*${sopla}*sin(uHoraIslas*2.1 + position.x*1.4 + position.z); transformed.y -= step(r, .002)*300.; }`;
export const DE_LLUVIA = lonaAlViento('1.');

/** Una lona de franjas que baja hacia quien mira, con su orilla en ondas. (x, y, z), el piso debajo; `h`, la verga de atrás; `cae`, cuánto más baja va la de delante. */
export function lonita(m, x, y, z, w, d, h, cae, c, b = '#fff1da') {
  const de = m.partes.length;
  const n = Math.max(5, Math.round(w / 0.62) | 1),
    F = 4,
    pos = [],
    mapa = [],
    col = [],
    k = new T.Color(),
    en = (i, f, a) => {
      const u = f / F;
      return [x - w / 2 + (i * w) / n, y + h - cae * u - 0.22 * Math.sin(Math.PI * u) + a, z - d / 2 + d * u];
    };
  for (let i = 0; i < n; i++) {
    for (const a of [0.03, -0.03])
      for (let f = 0; f < F; f++) {
        k.set(i % 2 ? b : c);
        if (a < 0) k.multiplyScalar(0.66);
        const A = en(i, f, a),
          B = en(i, f + 1, a),
          C = en(i + 1, f + 1, a),
          D = en(i + 1, f, a);
        for (const q of a > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) {
          pos.push(...q);
          mapa.push(trama(M.lona, +(q === C || q === D), (f + +(q === B || q === C)) / F));
          col.push(k.r, k.g, k.b);
        }
      }
    const [p, q, r] = en(i + 0.5, F, 0);
    m.pon(new T.CircleGeometry(w / n / 2, 8, Math.PI, Math.PI), i % 2 ? b : c, { x: p, y: q, z: r + 0.04, sy: 1.15 });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  fibra(m, M.lona, de);
  m.pon(g, new Float32Array(col));
  m.partes.at(-1).attributes.hueso.array.set(mapa);
}
export function palosDeLona(m, x, y, z, w, d, h, cae) {
  for (const s of [-1, 1])
    for (const l of [-1, 1]) {
      const H = h - (l > 0 ? cae : 0);
      m.cil(0.1, 0.08, H + 0.3, ROBLE, { x: x + s * (w / 2 - 0.12), y: y + H / 2 - 0.05, z: z + (l * d) / 2, n: 6 }).esfera(0.13, '#ffce5a', {
        x: x + s * (w / 2 - 0.12),
        y: y + H + 0.14,
        z: z + (l * d) / 2,
        n: 6,
      });
    }
  for (const l of [-1, 1]) m.cil(0.075, 0.075, w + 0.3, ROBLE, { x, y: y + h - (l > 0 ? cae : 0) + 0.02, z: z + (l * d) / 2, rz: Math.PI / 2, n: 6 });
}

/** Un palo del puerto: su cofa, una verga con la vela aferrada y los obenques. */
function palo(m, x, z, alto, { cofa = 0.72, verga = 0, tono = LONA, ry = 0, obenque = 1.66 } = {}) {
  const y = altura(x, z) - 0.4;
  m.en({ x, y, z, ry }, () => {
    m.cil(0.3, 0.13, alto, [ROBLE, TABLA], { y: alto / 2, n: 8 })
      .cil(0.62, 0.56, 0.9, TABLAO, { y: 0.45, n: 10 })
      .esfera(0.2, LATON, { y: alto + 0.08, n: 8 });
    for (const k of [0.3, 0.52]) m.cil(0.3, 0.3, 0.3, SOGA, { y: alto * k, n: 8 });
    m.cil(0.5, 0.86, 0.5, TABLA, { y: alto * cofa, n: 10 }).cil(0.92, 0.92, 0.1, LONA, { y: alto * cofa + 0.28, n: 10 });
    for (const s of [-1, 1]) {
      // Los arraigados clavan la pareja de obenques a la altura real de la ladera, a este lado de la acera.
      const q = s * obenque,
        pie = altura(x + q * Math.cos(ry), z - q * Math.sin(ry)) - y + 0.19;
      m.caja(0.221, 0.243, 1.23, ROBLE, { x: q, y: pie - 0.13 });
      for (const k of [-0.5, 0.5]) {
        m.cil(0.123, 0.101, 0.75, TABLAO, { x: q, y: pie - 0.29, z: k, n: 6 });
        m.cil(0.132, 0.129, 0.093, LATON, { x: q, y: pie + 0.012, z: k, n: 6 });
        m.tubo(
          [
            [s * 0.5, alto * cofa - 0.2, k * 0.4],
            [q, pie, k],
          ],
          0.05,
          SOGA,
          { n: 5, tramos: 1, tapas: false },
        );
      }
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        m.caja(0.05, 0.05, mezcla(0.4, 1, t), SOGA, { x: s * mezcla(0.5, obenque, t), y: mezcla(alto * cofa - 0.2, pie, t) });
      }
    }
    if (verga) {
      m.cil(0.09, 0.09, verga, ROBLE, { y: alto * 0.88, z: 0.22, rz: Math.PI / 2, n: 6 }).cil(0.26, 0.26, verga * 0.84, tono, {
        y: alto * 0.88 - 0.24,
        z: 0.26,
        rz: Math.PI / 2,
        n: 8,
      });
      for (let i = 0; i < 5; i++) m.cil(0.29, 0.29, 0.1, SOGA, { x: (i / 4 - 0.5) * verga * 0.76, y: alto * 0.88 - 0.24, z: 0.26, rz: Math.PI / 2, n: 8 });
    }
  });
  return [x, y + alto, z];
}
const noray = (m, x, z, s = 1) => {
  m.torno(
    [
      [0.4, -0.1],
      [0.3, 0.06],
      [0.21, 0.2],
      [0.19, 0.46],
      [0.36, 0.54],
      [0.37, 0.64],
      [0.24, 0.76],
      [0, 0.79],
    ],
    TURQO,
    { x, y: PISO, z, s, n: 12 },
  );
  for (const k of [0.24, 0.37])
    m.pon(new T.TorusGeometry(0.25 * s, 0.075 * s, 5, 12).rotateX(Math.PI / 2 + (k > 0.3 ? 0.12 : -0.1)), SOGA, { x, y: PISO + k * s, z });
};

/** Dos cajas, un barril y el rollo de cabo junto al último noray del muelle. */
function carga(m, x, z) {
  const caja = (s, o, c) =>
    m.en(o, () => {
      m.bloque(s, s * 0.86, s, c, { y: s * 0.43, r: 0.03 });
      for (const k of [0.09, 0.77]) m.bloque(s + 0.05, s * 0.12, s + 0.05, TABLAO, { y: s * k, r: 0.02 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(s * 0.12, s * 0.8, s * 0.12, TABLAO, { x: a * s * 0.47, y: s * 0.43, z: b * s * 0.47 });
    });
  caja(1.15, { x, y: PISO, z, ry: 0.2 }, TABLA);
  caja(0.78, { x: x + 0.06, y: PISO + 0.99, z: z - 0.05, ry: -0.25 }, '#d8a878');
  m.en({ x: x + 1.12, y: PISO, z: z - 0.34 }, () => {
    m.torno(
      [
        [0, 0],
        [0.4, 0],
        [0.5, 0.36],
        [0.53, 0.62],
        [0.5, 0.88],
        [0.4, 1.22],
        [0.34, 1.22],
        [0.34, 1.17],
        [0, 1.17],
      ],
      (px, _py, pz) => (Math.floor(Math.atan2(pz, px) * 2.6 + 20) % 2 ? TABLA : '#b9774a'),
      { n: 16 },
    );
    for (const [y, r] of [
      [0.24, 0.475],
      [0.98, 0.475],
    ])
      m.torno(
        [
          [r - 0.03, -0.05],
          [r + 0.035, -0.05],
          [r + 0.035, 0.05],
          [r - 0.03, 0.05],
        ],
        TURQO,
        { y, n: 16 },
      );
  });
  for (let i = 0; i < 4; i++)
    m.pon(new T.TorusGeometry(0.44 - (i % 2) * 0.05, 0.085, 5, 14).rotateX(Math.PI / 2), i % 2 ? '#d9b27a' : SOGA, {
      x: x + 1.3,
      y: PISO + 0.08 + i * 0.13,
      z: z + 0.93,
    });
}
export const PORTALES = [];

/** La torre de amarre, al lado del andén: se sube por dentro y arriba espera el barco. */
export const LONAS = { puerto: null };
export const TORRE = { x: -57.2, z: 41.4, y: 12.5 },
  BARCO = { x: -49.2, y: 12.8, z: 41.8, s: 0.9 },
  BOTE = { x: -31.6, y: 12.6, z: 57.6, palo: [-34.6, 59.4, 8.4] };
const FANALES = [
  [4.1, 1.45],
  [-3.9, 2.35],
]; // a proa y a popa, en medidas del barco
function torreDeAmarre(m, v, hal) {
  const { x, z, y: Y } = TORRE,
    y0 = altura(x, z) - 0.6,
    H = Y - y0;
  m.en({ x, y: y0, z }, () =>
    v.en({ x, y: y0, z }, () => {
      const a = (y) => mezcla(1.75, 1.1, y / H);
      for (const i of [-1, 1])
        for (const k of [-1, 1])
          m.tubo(
            [
              [i * a(0), 0, k * a(0)],
              [i * a(H), H, k * a(H)],
            ],
            0.17,
            ROBLE,
            { n: 6, tramos: 1 },
          );
      for (let p = 0; p < 2; p++) {
        const b = (p * H) / 2,
          c = ((p + 1) * H) / 2;
        for (let l = 0; l < 4; l++)
          m.en({ ry: (l * Math.PI) / 2 }, () =>
            m
              .tubo(
                [
                  [-a(b), b, a(b)],
                  [a(c), c, a(c)],
                ],
                0.08,
                TABLA,
                { n: 4, tramos: 1 },
              )
              .caja(2 * a(c), 0.14, 0.14, TABLAO, { y: c, z: a(c) }),
          );
      }
      // Dos tiros de escalera, con sus zancas, descansillo y hueco en la plataforma de llegada.
      for (const s of [-1, 1]) {
        const base = s < 0 ? 0 : H / 2,
          n = 13;
        const punto = (t, z) => [s * (1.16 - 2.32 * t), base + (H * t) / 2 - 0.08, s * 0.52 + z];
        for (const z of [-0.34, 0.34]) m.tubo([punto(0, z), punto(1, z)], 0.096, ROBLE, { n: 5, tramos: 1 });
        for (let i = 1; i <= n; i++) {
          const [x, y, z] = punto(i / n, 0);
          tablon(m, i, 0.35, 0.085, 0.83, i % 2 ? '#d8b083' : LONA, { x, y: y + 0.034, z });
        }
      }
      tablon(m, 0, 0.56, 0.14, 1.92, TABLAO, { x: 1.13, y: H / 2 - 0.07 });
      // La escotilla se abre en el costado contrario a la pasarela.
      for (const z of [-1.56, -0.04, 1.53]) m.caja(3.88, 0.24, 0.22, ROBLE, { y: H, z });
      for (const x of [-1.83, 0.02, 1.83]) m.caja(0.19, 0.19, 3.4, TABLAO, { x, y: H });
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * 0.484,
          c = i % 2 ? '#d8b083' : '#c79a6a';
        if (i > 0 && i < 4) {
          tablon(m, i, 0.47, 0.085, 1.72, c, { x, y: H + 0.15, z: -0.84 });
          tablon(m, i, 0.47, 0.085, 0.67, c, { x, y: H + 0.15, z: 1.365 });
        } else tablon(m, i, 0.47, 0.085, 3.4, c, { x, y: H + 0.15 });
      }

      for (const [p, q] of [
        [
          [-1.85, 1.6],
          [1.85, 1.6],
        ],
        [
          [-1.85, -1.6],
          [1.85, -1.6],
        ],
        [
          [-1.85, -1.6],
          [-1.85, 1.6],
        ],
      ]) {
        for (let i = 0; i <= 4; i++) m.cil(0.07, 0.07, 0.95, LONA, { x: mezcla(p[0], q[0], i / 4), y: H + 0.6, z: mezcla(p[1], q[1], i / 4), n: 6 });
        for (const k of [0.62, 1.02])
          m.tubo(
            [
              [p[0], H + k, p[1]],
              [(p[0] + q[0]) / 2, H + k - 0.07, (p[1] + q[1]) / 2],
              [q[0], H + k, q[1]],
            ],
            0.045,
            SOGA,
            { n: 4, tramos: 4 },
          );
      }
      m.cil(0.16, 0.1, 2.6, [ROBLE, TABLA], { x: -1.5, y: H + 1.3, z: -1.3, n: 7 }).esfera(0.18, LATON, { x: -1.5, y: H + 2.65, z: -1.3, n: 8 });
      m.cil(0.26, 0.3, 0.1, CORAL, { x: 1.7, y: H + 1.35, z: 1.45, n: 9 })
        .cil(0.32, 0.07, 0.26, CORAL, { x: 1.7, y: H + 1.98, z: 1.45, n: 9 })
        .cil(0.07, 0.07, 1.2, ROBLE, { x: 1.7, y: H + 0.7, z: 1.45, n: 6 });
      v.cil(0.2, 0.2, 0.46, '#fff3d0', { x: 1.7, y: H + 1.62, z: 1.45, n: 9 });
    }),
  );
  hal.push([x + 1.7, Y + 1.62, z + 1.45, 2.6], ...FANALES.map(([a, b]) => [BARCO.x + a * BARCO.s, BARCO.y + b * BARCO.s, BARCO.z + 0.3, 2.8]));
  // Separa la amarra del alero de la última casa del barrio.
  const [ax, ay, az] = posteDeProa();
  m.cil(0.3, 0.24, 1.3, ROBLE, { x: ax, y: ay - 0.3, z: az, n: 8 }).cil(0.32, 0.32, 0.14, LATON, { x: ax, y: ay + 0.35, z: az, n: 8 });
}

const posteDeProa = () => [-41.4, altura(-41.4, 42) + 0.7, 42];

/** Un canasto de mandarinas, recién bajado de las terrazas. */
function canasto(m, x, y, z, s) {
  m.en({ x, y, z, s }, () => {
    m.torno([[0, 0.02], [0.3, 0.02], [0.42, 0.34], [0.36, 0.34], [0, 0.24]], '#c98d4e', { n: 12 });
    for (let i = 0; i < 7; i++) m.esfera(0.13, i % 3 ? '#f08a2c' : '#f7b23c', { x: i ? 0.2 * Math.cos(i * 1.05) : 0, y: i ? 0.34 : 0.45, z: i ? 0.2 * Math.sin(i * 1.05) : 0, n: 6, m: 4 });
  });
}

/** Lo que se mueve con el aire, en una sola malla: el barco y el bote amarrados, las velas puestas a secar, la manga de viento y los gallardetes. dato: qué hace, cuánto, a qué compás y cuánto se enciende de noche. */
export function aire() {
  const partes = [],
    junto = (f, dato) => {
      const m = new Modelo();
      f(m);
      const g = m.geometria(),
        p = g.attributes.position,
        d = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) d.set(dato(p.getX(i), p.getY(i), p.getZ(i)), i * 4);
      g.setAttribute('dato', new T.BufferAttribute(d, 4));
      partes.push(g);
    };
  const globoLargo = (m, R, L, tonos, y) => {
    const P = [
        [0, -1],
        [0.34, -0.95],
        [0.66, -0.78],
        [0.9, -0.46],
        [1, -0.05],
        [0.95, 0.38],
        [0.76, 0.72],
        [0.42, 0.93],
        [0, 1],
      ],
      n = 12;
    for (let i = 0; i < n; i++) {
      const g = new T.LatheGeometry(
        P.map(([a, b]) => new T.Vector2(a * R, b * L)),
        1,
        (i / n) * 6.2832,
        6.2832 / n,
      ).rotateZ(-Math.PI / 2);
      m.pon(g, tonos[i % tonos.length], { y });
      cose(m, g);
    }
  };
  // El barco del puerto.
  junto(
    (m) =>
      m.en({ x: BARCO.x, y: BARCO.y, z: BARCO.z, s: BARCO.s }, () => {
        m.en({ rx: Math.PI }, () => casco(m, 4.6, 1.75, 2.1, CORAL, CORALO, 1, { cubierta: '#d8b083', banda: LONA, timon: false }));
        for (const s of [-1, 1])
          for (let i = 0; i < 8; i++) {
            const t = -0.9 + i * 0.23;
            m.cil(0.05, 0.05, 0.62, LONA, { x: t * 4.6, y: 0.3, z: s * manga(t, 1.75) * 0.96, n: 5 });
          }
        for (const s of [-1, 1])
          m.tubo(
            Array.from({ length: 9 }, (_, i) => {
              const t = -0.92 + i * 0.232;
              return [t * 4.6, 0.6, s * manga(t, 1.75) * 0.96];
            }),
            0.05,
            SOGA,
            { n: 4, tramos: 14 },
          );
        // La carga del día, trincada entre la rueda y la proa: cajas, un barril, costales y la fruta de las terrazas.
        m.en({ x: 1.1, y: -PISO * 0.74, z: 0.42, ry: 0.12, s: 0.74 }, () => carga(m, 0, 0));
        for (const [x, z, k] of [[2.5, -0.34, 1], [2.9, 0.12, 0.86]]) m.esfera(0.34 * k, '#ead6ae', { x, y: 0.27 * k, z, sy: 0.84, n: 9 }).cil(0.1, 0.16, 0.16, '#ead6ae', { x, y: 0.58 * k, z, n: 7 });
        canasto(m, -0.35, 0, -0.72, 1);
        // La camareta de popa, el timón y el farol de proa.
        m.bloque(2.1, 1.15, 1.9, LONA, { x: -2.6, y: 0.58, r: 0.06 })
          .bloque(2.2, 0.2, 2, TURQ, { x: -2.6, y: 0.12, r: 0.04 })
          .cil(1.12, 1.12, 2.3, TURQ, { x: -2.6, y: 1.05, rz: Math.PI / 2, sx: 0.42, n: 12 });
        for (const k of [-0.5, 0.5])
          m.pon(new T.TorusGeometry(0.22, 0.06, 5, 12), LATON, { x: -2.6 + k, y: 0.66, z: 0.97 }).cil(0.2, 0.2, 0.05, '#ffe2a0', {
            x: -2.6 + k,
            y: 0.66,
            z: 0.96,
            rx: Math.PI / 2,
            n: 10,
          });
        m.pon(new T.TorusGeometry(0.36, 0.05, 5, 14).rotateY(Math.PI / 2), ROBLE, { x: -1, y: 0.85 })
          .cil(0.08, 0.08, 0.8, ROBLE, { x: -1, y: 0.4, n: 6 })
          .cil(0.1, 0.05, 2, ROBLE, { x: 5.6, y: 0.36, rz: -1.3, n: 6 });
        globoLargo(
          m,
          2.55,
          6.6,
          [TURQ, LONA, TURQ, LONA, TURQ, SOL].map((c, i) => `#${(parseInt(c.slice(1), 16) + 21 + i).toString(16).padStart(6, '0')}`),
          5.7,
        ); // Las seis señas (21 a 26) permiten cambiar solo las lonas para la fiesta.
        // El globo y sus anillos comparten secciones. Ningún chicote termina en el aire.
        for (const [t, r] of [
          [-0.46, 0.9],
          [-0.05, 1],
          [0.38, 0.95],
        ])
          m.pon(new T.TorusGeometry(2.55 * r, 0.06, 4, 24).rotateY(Math.PI / 2), SOGA, { x: t * 6.6, y: 5.7 });
        for (const [a, t, r] of [
          [-3.6, -0.46, 0.9],
          [-1.2, -0.05, 1],
          [1.2, -0.05, 1],
          [3.4, 0.38, 0.95],
        ]) {
          for (const s of [-1, 1]) {
            const z = s * manga(a / 4.6, 1.75) * 0.96;
            const alto = [t * 6.6, 5.7 - 2.55 * r * 0.5, s * 2.55 * r * 0.866],
              hacia = (k, cae) => [mezcla(a, alto[0], k), mezcla(0.6, alto[1], k) - cae, mezcla(z, alto[2], k) - s * cae * 0.5];
            // El cabo pasa por la borda con su panza, da tres vueltas en la cornamusa y lo que sobra queda enrollado en la cubierta.
            m.tubo([[a, 0.2, z - s * 0.3], [a, 0.62, z - s * 0.02], hacia(0.34, 0.3), hacia(0.7, 0.22), alto], 0.055, SOGA, { n: 4, tramos: 7, tapas: false })
              .bloque(0.5, 0.1, 0.2, ROBLE, { x: a, y: 0.09, z: z - s * 0.3, r: 0.02 })
              .cil(0.06, 0.06, 0.66, LATON, { x: a, y: 0.26, z: z - s * 0.3, rz: Math.PI / 2, n: 6 });
            for (const k of [-0.09, 0, 0.09]) m.pon(new T.TorusGeometry(0.12, 0.045, 3, 6).rotateY(Math.PI / 2 + k * 3), SOGA, { x: a + k, y: 0.21, z: z - s * 0.3 });
            if (a > -3) for (const k of [0, 1]) m.pon(new T.TorusGeometry(0.3 - k * 0.07, 0.06, 3, 10).rotateX(Math.PI / 2), SOGA, { x: a + 0.1, y: 0.1 + k * 0.09, z: z - s * 0.82 });
          }
        }
        for (const g of [0, 1, -1])
          m.en({ x: -5.2, y: 5.7, rx: g * 1.9 }, () =>
            m.placa(
              new T.Shape(
                [
                  [0.9, 1.1],
                  [-0.3, 2.7],
                  [-1.7, 2.7],
                  [-1.4, 0.4],
                  [-0.6, 0.3],
                ].map(([a, b]) => new T.Vector2(a, b)),
              ),
              0.12,
              CORAL,
              { z: -0.06, bisel: 0.02 },
            ),
          );
      }),
    (x, y) => {
      const X = (x - BARCO.x) / BARCO.s,
        Y = (y - BARCO.y) / BARCO.s;
      return [1.2, 0.34, 0, Y > 2.9 ? 0.5 : 0.1 + 0.8 * Math.max(...FANALES.map(([a, b]) => Math.exp(-((X - a) ** 2 + (Y - b) ** 2) / 1.6)))];
    },
  );
  // Sus dos fanales, a proa y a popa. La luz se mece con él.
  junto(
    (m) => {
      for (const [a, b] of FANALES) m.en({ x: BARCO.x + a * BARCO.s, y: BARCO.y + b * BARCO.s, z: BARCO.z }, () => m.cil(0.2, 0.2, 0.42, '#ffe2a0', { n: 8 }));
    },
    () => [1.2, 0.34, 0, 1.6],
  );
  junto(
    (m) => {
      for (const [a, b] of FANALES)
        m.en({ x: BARCO.x + a * BARCO.s, y: BARCO.y + b * BARCO.s, z: BARCO.z }, () =>
          m
            .cil(0.27, 0.27, 0.09, LATON, { y: -0.24, n: 8 })
            .cil(0.3, 0.06, 0.24, LATON, { y: 0.32, n: 8 })
            .cil(0.06, 0.06, b, ROBLE, { y: -0.25 - b * 0.45, n: 5 }),
        );
    },
    () => [1.2, 0.34, 0, 0.5],
  );
  // La pasarela: quieta en la torre y suelta sobre la cubierta, así que sube y baja con el barco.
  {
    const a = [TORRE.x + 1.6, TORRE.y + 0.22],
      b = [BARCO.x - 3.6, BARCO.y + 0.16],
      L = b[0] - a[0],
      g = Math.atan2(b[1] - a[1], L);
    junto(
      (m) =>
        m.en({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: BARCO.z, rz: g }, () => {
          tablon(m, 0, L, 0.09, 0.95, '#d8b083');
          for (let i = 0; i < 6; i++) tablon(m, i, 0.1, 0.06, 0.95, TABLAO, { x: (i / 5 - 0.5) * L * 0.86, y: 0.07 });
        }),
      (x) => [1, 0.34 * Math.max(0, Math.min(1, (x - a[0]) / L)), 0, 0.2],
    );
  }
  // El bote, amarrado al palo de las casas de atrás.
  junto(
    (m) =>
      m.en({ x: BOTE.x, y: BOTE.y, z: BOTE.z, ry: 0.3 }, () => {
        m.en({ rx: Math.PI }, () => casco(m, 1.9, 0.85, 1, TURQ, TURQO, 1, { filas: 4, cubierta: '#d8b083', timon: false }));
        m.en({ y: 3.5 }, () =>
          gajos(
            m,
            [
              [0.3, -1.75],
              [0.95, -1.1],
              [1.5, -0.1],
              [1.5, 0.7],
              [1.05, 1.4],
              [0.4, 1.72],
              [0, 1.76],
            ],
            12,
            [CORAL, LONA, SOL, LONA],
            0,
          ),
        );
        m.pon(new T.TorusGeometry(0.32, 0.07, 5, 12).rotateX(Math.PI / 2), CORALO, { y: 1.74 });
        // Cada cabo baja del aro con su panza hasta la cornamusa, y ahí queda dado vuelta.
        for (const [a, b] of [
          [-1.2, -0.46],
          [-1.2, 0.46],
          [1.12, -0.42],
          [1.12, 0.42],
        ]) {
          const s = Math.sign(b), en = (t, cae) => [mezcla(a, a * 0.24, t), mezcla(0.12, 1.76, t) - cae, mezcla(b, b * 0.56, t)];
          m.tubo([[a + 0.1, 0.13, b - s * 0.02], en(0, 0), en(0.34, 0.14), en(0.7, 0.1), en(1, 0)], 0.032, SOGA, { n: 4, tramos: 6, tapas: false })
            .bloque(0.3, 0.06, 0.11, ROBLE, { x: a, y: 0.05, z: b, r: 0.015 })
            .cil(0.034, 0.034, 0.36, LATON, { x: a, y: 0.14, z: b, rz: Math.PI / 2, n: 6 });
          for (const k of [-0.05, 0.05]) m.pon(new T.TorusGeometry(0.066, 0.027, 3, 6).rotateY(Math.PI / 2 + k * 5), SOGA, { x: a + k, y: 0.12, z: b });
        }
        for (const [y, r] of [[0.05, 0.2], [0.11, 0.17]]) m.pon(new T.TorusGeometry(r, 0.036, 3, 10).rotateX(Math.PI / 2), SOGA, { x: 0.78, y, z: 0.1 });
        // Lo que lleva: un cajón, el canasto de mandarinas, un costal y los dos remos.
        m.bloque(0.46, 0.36, 0.42, '#d59a5b', { x: -0.72, y: 0.2, z: 0.12, ry: 0.24, r: 0.02 }).bloque(0.49, 0.06, 0.45, ROBLE, { x: -0.72, y: 0.33, z: 0.12, ry: 0.24, r: 0.015 });
        m.esfera(0.22, '#ead6ae', { x: -0.66, y: 0.19, z: -0.34, sy: 0.86, n: 9 }).cil(0.06, 0.1, 0.1, '#ead6ae', { x: -0.66, y: 0.4, z: -0.34, n: 7 });
        canasto(m, 0.02, 0.02, 0.26, 0.62);
        for (const z of [-0.36, -0.46]) m.cil(0.024, 0.024, 1.5, TABLA, { x: 0.34, y: 0.09, z, rz: Math.PI / 2, n: 6 }).bloque(0.36, 0.03, 0.13, CORAL, { x: 1.06, y: 0.09, z, r: 0.01 });
      }),
    (_x, y) => [1, 0.26, 2.1, y > BOTE.y + 1.6 ? 0.75 : 0],
  );
  // Sus amarras: sueltas en el palo y firmes en la borda.
  const [px, pz, ph] = BOTE.palo,
    py = altura(px, pz) - 0.4 + ph * 0.94;
  for (const [a, b, cae, fase, q] of [
    [[px, py, pz], [BOTE.x - 1.5, BOTE.y, BOTE.z + 0.4], 0.35, 2.1, 0.26],
    [[TORRE.x - 1.5, TORRE.y + 2.4, TORRE.z - 1.3], [BARCO.x - 3.9, BARCO.y + 0.4, BARCO.z], 0.3, 0, 0.34],
    [posteDeProa(), [BARCO.x + 4.1, BARCO.y - 0.1, BARCO.z], 0.3, 0, 0.34],
  ])
    junto(
      (m) =>
        m.tubo(
          Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
          }),
          0.06,
          SOGA,
          { n: 4, tramos: 12 },
        ),
      (x) => [1, q * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), fase, 0],
    );
  // Las velas puestas a secar, entre sus palos.
  for (const [a, b, h, c, fase] of TENDIDAS) {
    const tensa = (t) => mezcla(a[1], b[1], t) - 2 * t * (1 - t);
    const en = (t, y) => [mezcla(a[0], b[0], t), tensa(t) + y, mezcla(a[2], b[2], t)];
    junto(
      (m) => {
        const n = 9;
        // El borde de cada franja toma la altura del cabo en los dos extremos, también al recogerla.
        for (let i = 0; i < n; i++) {
          const tira = new T.PlaneGeometry(1, 1, 1, 4);
          const pos = tira.attributes.position;
          for (let j = 0; j < pos.count; j++) {
            const t = (i + pos.getX(j) + 0.5) / n;
            pos.setXYZ(j, ...en(t, -h * (0.72 + 0.28 * t) * (0.5 - pos.getY(j))));
          }
          tira.computeVertexNormals();
          m.pon(tira, i % 2 ? LONA : c);
          cose(m, tira);
        }
        m.tubo(
          Array.from({ length: n + 1 }, (_, i) => en(i / n, 0.021)),
          0.05,
          SOGA,
          { n: 4, tramos: 12 },
        );
      },
      (x, y) => [-1, Math.max(0, tensa((x - a[0]) / (b[0] - a[0])) - y), fase, 0.12],
    );
  }
  // La lona del andén de la torre: se tiende cuando llueve, para quien espera el barco.
  {
    const q = [TORRE.x - 0.3, TORRE.y + 0.1, TORRE.z, 3.5, 3.6, 4.2, 0.8];
    junto(
      (m) => lonita(m, ...q, CORAL),
      (_x, y, z) => [3, y - q[1] - q[5], z - q[2] + q[4] / 2, 0.12],
    );
    junto(
      (m) => palosDeLona(m, ...q),
      (_x, y) => [4, y - q[1] + 0.5, 0, 0],
    );
  }
  // La manga de viento de la torre y los gallardetes de los palos.
  junto(
    (m) =>
      m.en({ x: MANGA[0], y: MANGA[1], z: MANGA[2] }, () => {
        // Un mismo aro es el final de una franja y el principio de la siguiente.
        const r = (i) => mezcla(0.46, 0.2, i / 5);
        const aro = (i, j) => {
          const a = (j * Math.PI) / 5;
          return [0.19 + i * 0.46, -0.032 * i * i + r(i) * Math.cos(a), r(i) * Math.sin(a)];
        };
        for (let i = 0; i < 5; i++) {
          const puntos = [];
          for (let j = 0; j < 10; j++) {
            const a = aro(i, j),
              b = aro(i + 1, j),
              c = aro(i + 1, j + 1),
              d = aro(i, j + 1);
            puntos.push(...a, ...c, ...b, ...a, ...d, ...c);
          }
          const geo = new T.BufferGeometry();
          geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
          geo.computeVertexNormals();
          m.pon(geo, i % 2 ? LONA : CORAL);
        }
        fibra(m, M.lona, 0);
        m.pon(new T.TorusGeometry(r(0), 0.035, 4, 10), LONA, { x: 0.19, ry: Math.PI / 2 });
        for (const s of [-1, 1])
          m.tubo(
            [
              [-0.1, 0, 0],
              [0.19, s * r(0), 0],
            ],
            0.025,
            SOGA,
            { n: 4, tramos: 1 },
          );
      }),
    (x) => [0, 0.09 * Math.max(0, x - MANGA[0] - 0.4), 0.4, 0.15],
  );
  for (const [x, y, z, c, l] of GALLARDETES)
    junto(
      (m) => {
        m.pon(new T.PlaneGeometry(l, 0.62, 8, 1).translate(l / 2, 0, 0), c, { x: x + 0.14, y: y - 0.35, z });
        fibra(m, M.lona, 0);
      },
      (q) => [2, (q - x - 0.14) / l, x, 0.2],
    );
  const p = new T.Mesh(
    mergeGeometries(partes),
    matePuerto(
      { side: T.DoubleSide },
      {
        cabezaV: `attribute vec4 dato;
      varying float vLuz, vFarol;
      uniform float uHoraIslas, uAirePuerto, uBote, uLona;
      ${TRAS.v}`,
        color: TRAS.c,
        cabeza: 'varying vec4 vTras; varying float vLuz, vFarol; uniform float uHoraIslas, uGala;',
        // El mismo viento recorre la manga y las lonas tendidas. El cabo y las costuras no se despegan.
        // Los extremos de la pasarela y los amarres se mecen con la cubierta.
        vertice: /* glsl */ `
      ${TRAS.p}
      vFarol = step(.49, dato.w)*step(dato.w,.51);
      vLuz = dato.w;
      if (dato.x > .5 && dato.x < 1.5 && vFarol > .5)
        vLuz *= mix(.12,1.7,clamp(.42-.8*normal.y,0.,1.));
      float soplo = uAirePuerto;
      if (dato.x > 2.5) {
        ${lonaAlViento('soplo')}
      } else if (dato.x < .5) {
        float va = sin(uHoraIslas*1.5 + dato.z + position.x*.5 + position.y*.35)*.65
                 + sin(uHoraIslas*2.6 + dato.z*2. + position.y*.8)*.35;
        float fuerza = dato.y;
        if (dato.x < -.5) {
          float recoge = .93*smoothstep(0.,.5,uLona);
          transformed.y += dato.y*recoge;
          fuerza = .05*max(0.,dato.y-.4)*(1.-recoge);
        }
        transformed.z += va*fuerza*soplo;
      } else if (dato.x < 1.5) {
        float bote = step(2.,dato.z);
        float inclina = (position.x - ${BARCO.x.toFixed(1)})*.014*sin(uHoraIslas*.47 + 1.);
        transformed.y += bote*uBote*dato.y/.26;
        transformed.y += soplo*dato.y*(sin(uHoraIslas*.62 + dato.z) + (1.-bote)*inclina/.34);
      } else {
        transformed.y += sin(uHoraIslas*2.4 - dato.y*5. + dato.z)*.22*dato.y*soplo;
        transformed.z += cos(uHoraIslas*2.4 - dato.y*5. + dato.z)*.16*dato.y*soplo;
      }
    `,
        brillo: /* glsl */ `
      outgoingLight += diffuseColor.rgb*vec3(1.1,.78,.5)*uNoche*vLuz;
      outgoingLight += diffuseColor.rgb*vec3(1.05,.72,.42)*uNoche*vFarol*uGala*(.78 + .16*sin(uHoraIslas*.8));
    `,
      },
    ),
  );
  // Entre fiestas no existe el atributo. Evita cargar cuatro números por vértice para un día del año.
  p.material.defaultAttributeValues = { tras: [0, 0, 0, 0] };
  p.name = 'El puerto al viento';
  p.receiveShadow = true;
  LONAS.puerto = p;
  // (937) Al apagar el 3D se suelta: por esta referencia se quedaba en memoria la escena entera. Solo si sigue siendo el suyo, porque un cierre tardío no debe borrar el puerto que ya se armó de nuevo.
  p.userData.suelta = () => { if (LONAS.puerto === p) LONAS.puerto = null; };
  return p;
}
const TENDIDAS = [
    [[34.4, 13.3, 60.4], [38.4, 13.1, 61], 2.8, CORAL, 0],
    [[38.4, 13.1, 61], [42.2, 13.4, 61.4], 2.5, TURQ, 1.7],
  ],
  GALLARDETES = [],
  MANGA = [0, 0, 0];

/** Los palos y lo demás que va quieto. */
export function puertoQuieto(m, v, hal) {
  GALLARDETES.length = 0;
  const alza = (q, c, l = 2.6) => GALLARDETES.push([...q, c, l]);
  {
    const [x, y, z] = palo(m, ...BOTE.palo, { verga: 0 });
    MANGA.splice(0, 3, x + 0.1, y - 0.5, z);
  }
  alza(palo(m, -26.2, 61.2, 8.6, { verga: 4, tono: '#f2a18d' }), TURQ);
  for (const [i, [a, b]] of TENDIDAS.entries())
    for (const q of i ? [b] : [a, b]) {
      const y = altura(q[0], q[2]) - 0.4;
      m.cil(0.2, 0.12, q[1] - y + 0.5, [ROBLE, TABLA], { x: q[0], y: (q[1] + y + 0.5) / 2, z: q[2], n: 7 }).esfera(0.17, LATON, {
        x: q[0],
        y: q[1] + 0.55,
        z: q[2],
        n: 7,
      });
    }
  torreDeAmarre(m, v, hal);
  // El borde de la cubierta: los norays, con un cabo que cuelga de uno a otro. En el reparto de correo quedan libres los dos pequeños y el perro.
  const N = [
    [-31.7, 112.7],
    [-36, 113.35],
    [-40.3, 113.9],
    [-44.7, 114.4],
    [-49.2, 114.65],
    [-53.5, 114.92],
  ];
  for (const [x, z] of N) noray(m, x, z, 1.55);
  for (let i = 1; i < N.length; i++) {
    const [a, b] = [N[i - 1], N[i]];
    m.tubo(
      Array.from({ length: 11 }, (_, k) => {
        const t = k / 10;
        return [mezcla(a[0], b[0], t), PISO + 0.62 - 0.42 * 4 * t * (1 - t), mezcla(a[1], b[1], t) + 0.05];
      }),
      0.085,
      SOGA,
      { n: 6, tramos: 18 },
    );
  }
  // Al poniente del banco. El borde oriental se lo dejamos al reparto y a los paseos del perro.
  carga(m, -56.2, 113.4);
  // La luz de cada puerta de atrás, debajo del alero.
  for (const [x, y, z, ry] of PORTALES) {
    hal.push([x, y, z + 0.35, 3.4]);
    for (const s of [-1.6, 1.6]) hal.push([x + s * Math.cos(ry), y - 0.45, z + 0.3 - s * Math.sin(ry), 1.7]);
  }
}
