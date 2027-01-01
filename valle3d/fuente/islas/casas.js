// Las casas de Las islas del cielo comparten con la orilla y el teleférico la forma de los botes y la confección de las velas.
// Medidas en metros. El casco mira hacia ±x. Los dibujos del tejado y la chimenea siguen la semilla de la casa.
import * as T from 'three';
import { apuntaVentana } from './camino.js';
import { M } from './paleta.js';

// En mallas rígidas la parte entera de «hueso» elige la fibra. En la fracción caben dos
// coordenadas de nueve bits exactos en Float32, incluso en la pared (21). El cero reserva la proyección libre.
export const trama = (tipo, u, v) => tipo + 1 + (1 + Math.round(u * 511) * 512 + Math.round(v * 511)) / 524288;
export function cose(m, g, tipo = M.lona, a = 0, b = 1) {
  const h = m.partes.at(-1).attributes.hueso.array,
    uv = g.attributes.uv;
  for (let i = 0; i < h.length; i++) h[i] = trama(tipo, a + (b - a) * uv.getX(i), uv.getY(i));
}

// Cuatro esquinas por cara de caja. La madera sigue el lado largo y cada fila empieza
// en otra veta. Las medidas locales se guardan en una muestra de ocho metros por lado.
export function forro(g, w = 0, d = 0, fila = 0) {
  const h = g.attributes.hueso.array;
  for (let i = 0; i < h.length; i++) {
    const u = i % 2,
      v = i % 4 < 2 ? 1 : 0;
    h[i] = w ? trama(M.madera, (w > d ? w * u : d * v) / 8, ((w > d ? d * v : w * u) + 0.5 * fila) / 8) : trama(M.pared, u, v);
  }
}
export function tablon(m, fila, w, h, d, c, o) {
  m.caja(w, h, d, c, o);
  forro(m.partes.at(-1), w, d, fila);
}

export const CORAL = '#e2735a',
  CORALO = '#b5503f',
  TURQ = '#3fa9a5',
  TURQO = '#2a7f80',
  SOL = '#f7c65b',
  SOLO = '#d8973a',
  LILA = '#a88be0',
  LONA = '#fff1da',
  ROBLE = '#7a4a32',
  TABLA = '#c98a5a',
  TABLAO = '#a86a44',
  SOGA = '#e9c98b',
  LATON = '#ffce5a';

/** Qué lleva cada casa arriba, por su semilla: un casco (color, fondo y hacia qué lado mira la proa) o una lona de dos tonos. Dos vecinas nunca llevan lo mismo. */
const TECHOS = {
  2: ['casco', SOL, SOLO, -1],
  3: ['lona', CORAL],
  4: ['casco', TURQ, TURQO, 1],
  5: ['lona', TURQ],
  6: ['casco', CORAL, CORALO, -1],
  7: ['lona', SOL],
  8: ['casco', CORAL, CORALO, 1],
  9: ['lona', TURQ],
  10: ['casco', SOL, SOLO, 1],
  11: ['casco', TABLA, ROBLE, -1],
  12: ['lona', CORAL],
  13: ['casco', TURQ, TURQO, 1],
  14: ['lona', SOL],
  57: ['casco', CORAL, CORALO, -1],
  77: ['casco', TABLA, ROBLE, 1],
};
/** (902) El color del casco de «Mi casa», el que se escoge en el pueblo (calles.js: techo). La tienda de la foto (casitas.js) va con lona: abierta por delante, un casco le taparía los estantes. */
const ELEGIDO = { barro: TECHOS[6], cafe: ['casco', TABLA, ROBLE, -1], pino: ['casco', TURQ, TURQO, -1], casita8: TECHOS[5] };
export const techoDe = (semi) =>
  TECHOS[semi] ??
  [
    ['casco', CORAL, CORALO, 1],
    ['lona', TURQ],
    ['casco', SOL, SOLO, -1],
    ['lona', CORAL],
    ['casco', TURQ, TURQO, 1],
  ][semi % 5];

/** Un casco de tablas traslapadas, boca abajo: la borda en y = 0 y la quilla arriba. `L`, medio largo; `B`, media manga; `H`, puntal; `proa`, hacia qué lado mira. */
export const manga = (t, B, t0 = 0.3) => {
    const s = Math.max(0, (Math.abs(t) - t0) / (1 - t0));
    return B * (1 - (t > 0 ? 0.96 * s ** 1.75 : 0.4 * s ** 2));
  },
  LLENO = (w, L) => Math.max(0.3, (w / 2 / L - 0.32) / 0.68),
  puntal = (t, H) => H * (1 - (t > 0 ? 0.24 : 0.12) * Math.abs(t) ** 3.4),
  perfilDe = (u) => 1 - 0.22 * u - 0.78 * u ** 3;
export function casco(
  m,
  L,
  B,
  H,
  color,
  fondo,
  proa = 1,
  { filas = 6, cubierta = TABLAO, timon = true, banda = LONA, lanza = 0.34, arrufo = 0.12, t0 = 0.3 } = {},
) {
  const q0 = 1 - t0,
    T_ = [-1, -1 + q0 * 0.45, -t0, -t0 / 3, t0 / 3, t0, t0 + q0 * 0.3, t0 + q0 * 0.55, t0 + q0 * 0.8, 1],
    U_ = [],
    pos = [],
    mapa = [],
    col = [],
    c = new T.Color();
  let s = [0],
    q = [1, 0];
  for (let i = 1; i <= 60; i++) {
    const u = 1 - i / 60,
      p = [u, perfilDe(u)];
    s.push(s.at(-1) + Math.hypot((p[0] - q[0]) * B, (p[1] - q[1]) * H));
    q = p;
  }
  for (let f = 0; f <= filas; f++) {
    const o = (f / filas) * s[60];
    let i = 0;
    while (i < 59 && s[i + 1] < o) i++;
    U_.push(1 - (i + (o - s[i]) / (s[i + 1] - s[i])) / 60);
  }
  // La roda lanza hacia adelante en la borda, y la borda se arrufa en las puntas: es lo que dice que esto fue un barco.
  const P = (t, u, lado, k) => {
    const b = manga(t, B, t0),
      h = puntal(t, H),
      y = perfilDe(u);
    return [
      proa * (t * L + (t > 0 ? t ** 6 * (1 - y) * H * lanza : 0)),
      y * h - arrufo * H * Math.abs(t) ** 2.6 * (1 - y) + k * 0.35,
      lado * (u * b + k),
      trama(M.madera, (t + 1) / 2, 0.5 + 0.5 * lado * u),
    ];
  };
  const cara = (A, B_, C, D, giro) => {
    for (const p of giro ? [A, B_, C, A, C, D] : [A, C, B_, A, D, C]) {
      pos.push(p[0], p[1], p[2]);
      mapa.push(p[3]);
    }
    for (let i = 0; i < 6; i++) c.toArray(col, col.length);
  };
  for (const lado of [1, -1])
    for (let f = 0; f < filas; f++)
      for (let i = 0; i < T_.length - 1; i++) {
        const a = T_[i],
          b = T_[i + 1],
          g = lado * proa > 0,
          tono = f === 0 ? ROBLE : f === 1 ? banda : f >= filas - 2 ? fondo : color;
        c.set(tono).multiplyScalar(0.94 + ((i * 7 + f * 5) % 4) * 0.035);
        cara(P(a, U_[f], lado, 0.09), P(b, U_[f], lado, 0.09), P(b, U_[f + 1], lado, 0.015), P(a, U_[f + 1], lado, 0.015), g);
        c.multiplyScalar(0.55);
        cara(P(a, U_[f], lado, -0.02), P(b, U_[f], lado, -0.02), P(b, U_[f], lado, 0.09), P(a, U_[f], lado, 0.09), g);
      }
  // La roda no basta para tapar la junta vertical entre las tracas de babor y estribor en los cascos más anchos.
  c.set(ROBLE);
  for (let f = 0; f < filas; f++) {
    const a = U_[f],
      b = U_[f + 1];
    cara(P(1, a, 1, 0.09), P(1, a, -1, 0.09), P(1, b, -1, 0.015), P(1, b, 1, 0.015), proa > 0);
  }
  c.set(cubierta);
  for (let i = 0; i < T_.length - 1; i++) {
    const a = T_[i],
      b = T_[i + 1];
    cara(P(a, 0.98, 1, 0), P(b, 0.98, 1, 0), P(b, 0.98, -1, 0), P(a, 0.98, -1, 0), proa < 0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
  m.partes.at(-1).attributes.hueso.array.set(mapa);
  // El espejo de popa, la quilla con su roda y el timón.
  // (902) El espejo baja con la misma curva que las tracas: antes iba derecho y dejaba una rendija por la que se veía el valle.
  const popa = (u) => perfilDe(u) * puntal(-1, H) - arrufo * H * (1 - perfilDe(u));
  const e = new T.Shape(
    U_.map((u) => new T.Vector2(u * manga(-1, B, t0), popa(u))).concat(
      U_.slice(0, -1)
        .reverse()
        .map((u) => new T.Vector2(-u * manga(-1, B, t0), popa(u))),
    ),
  );
  m.placa(e, 0.1, fondo, { x: -proa * L - 0.05, ry: Math.PI / 2, bisel: 0.01 });
  const K = [
    [-1.02, 0.02],
    [-1.02, 0.6],
    [-1, 0.95],
  ]
    .map(([t, y]) => [proa * t * L, y * puntal(-1, H) + 0.06, 0])
    .concat(
      [-0.7, -0.3, 0.1, 0.5, 0.8, 0.95].map((t) => [proa * t * L, puntal(t, H) + 0.08, 0]),
      [0.92, 0.66, 0.33, 0, -0.1].map((y) => [proa * (L + 0.06 + (1 - y) * H * lanza), y * puntal(1, H) - arrufo * H * (1 - y), 0]),
    );
  m.tubo(K, 0.13, ROBLE, { n: 5, tramos: 26 });
  // (902) El timón queda por debajo de la borda: más alto, le salía por encima del toldo a la casa de al lado.
  if (timon)
    m.placa(
      new T.Shape(
        [
          [0, -0.1],
          [0.62, -0.16],
          [0.56, H * 0.42],
          [0.2, H * 0.66],
          [0, H * 0.66],
        ].map(([a, b]) => new T.Vector2(a, b)),
      ),
      0.1,
      banda === LONA ? color : banda,
      { x: -proa * (L + 0.14), z: proa > 0 ? -0.05 : 0.05, ry: proa > 0 ? Math.PI : 0 },
    );
}

/** La misma curva guía el faldón, las paredes de los hastiales y el arranque del manguerote. */
export function altoDeLona(x, u, w, h) {
  const t = (2 * x) / w,
    a = h + 0.34 * t * t,
    b = -0.02 + 0.16 * t * t;
  return a + (b - a) * u - 0.3 * Math.sin(Math.PI * u);
}

/** Una lona tendida sobre su cumbrera: cae con panza, sube en las puntas y termina en ondas. */
export function lona(m, W, B, H, tono) {
  const inicio = m.partes.length;
  const n = Math.max(5, Math.round(W / 0.62) | 1),
    F = 5,
    pos = [],
    mapa = [],
    col = [],
    c = new T.Color(),
    pt = (x, u, lado, k = 0) => [x, altoDeLona(x, u, W, H) + k, lado * B * u];
  for (const lado of [1, -1])
    for (let i = 0; i < n; i++) {
      const x0 = -W / 2 + (i * W) / n,
        x1 = x0 + W / n;
      for (let f = 0; f < F; f++)
        for (const k of [0.03, -0.03]) {
          c.set(i % 2 ? LONA : tono);
          if (k < 0) c.multiplyScalar(0.6);
          const q = [pt(x0, f / F, lado, k), pt(x1, f / F, lado, k), pt(x1, (f + 1) / F, lado, k), pt(x0, (f + 1) / F, lado, k)],
            g = lado * k > 0;
          for (const j of g ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
            pos.push(...q[j]);
            mapa.push(trama(M.lona, +(j === 1 || j === 2), (f + +(j >= 2)) / F));
          }
          for (let j = 0; j < 6; j++) c.toArray(col, col.length);
        }
      const [x, y, z] = pt((x0 + x1) / 2, 1, lado);
      // La onda del borde: solo la mitad que asoma, con el doble de cortes. De cerca, en la tele, se le veían las esquinas. (904)
      m.pon(new T.CylinderGeometry(W / n / 2, W / n / 2, 0.05, m.redondo(10), 1, false, -Math.PI / 2, Math.PI), i % 2 ? LONA : tono, { x, y: y + 0.03, z: z + lado * 0.03, rx: Math.PI / 2 });
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
  for (let i = inicio; i < m.partes.length - 1; i++) m.partes[i].attributes.hueso.array.fill(M.lona + 1);
  m.partes.at(-1).attributes.hueso.array.set(mapa);
  m.tubo(
    [-1.14, -0.5, 0, 0.5, 1.14].map((t) => [(t * W) / 2, H + 0.34 * t * t + 0.04, 0]),
    0.1,
    ROBLE,
    { n: 5, tramos: 10 },
  );
  for (const s of [-1, 1]) m.esfera(0.17, LATON, { x: s * W * 0.57, y: H + 0.49, n: 8 });
}

/** El techo del puerto, con las medidas del de hoy: se apoya en y = 0 y su alero cae donde caía. */
export function tejado(m, w, d, alto, { a = 0.42, semi = 1, elegido } = {}) {
  const [que, c, f, proa] = ELEGIDO[elegido] ?? techoDe(semi),
    B = d / 2 + a + 0.06;
  m.en({ y: (-alto * a) / (d / 2) }, () => {
    if (que === 'lona') return lona(m, w + a * 1.7, B, alto * 1.24 + 0.4, c);
    const H = alto * 1.32 + 0.4;
    if (semi === 77) {
      // La iglesia da de frente al campanario. Detrás, el alero cubre el hastial de la sacristía.
      m.en({ x: 0.4 }, () => casco(m, w / 2 + 0.45, B + 0.06, H, c, f, proa, { timon: false, arrufo: 0, t0: 0.84, lanza: 0.205 }));
    } else casco(m, w / 2 + 0.8, B + 0.06, H, c, f, proa, { t0: LLENO(w, w / 2 + 0.8) });
  });
}

/** Una ventana redonda, de latón. */
export function ojoDeBuey(m, v, x, y, z, r = 0.5, ry = 0, rx = 0) {
  m.en({ x, y, z, ry, rx }, () =>
    v.en({ x, y, z, ry, rx }, () => {
      apuntaVentana(m.m, r * 1.72, r * 1.72, 0.082, false, true); // (904) la tele la abre: cortina, luz y la sombra de quien vive ahí
      m.pon(new T.TorusGeometry(r, r * 0.2, 4, 14), LATON, { z: 0.05 }).cil(r, r, 0.08, ROBLE, { rx: Math.PI / 2, n: 14 });
      v.cil(r * 0.86, r * 0.86, 0.05, '#3f7480', { z: 0.05, rx: Math.PI / 2, n: 14 });
      m.caja(r * 1.7, 0.05, 0.05, LATON, { z: 0.09 }).caja(0.05, r * 1.7, 0.05, LATON, { z: 0.09 });
    }),
  );
}

/** La manga de aire de los barcos, donde hoy va la chimenea. */
export function manguerote(m, x, y, z, s = 1, ry = -1.15, techo = null) {
  m.en({ x, y, z, s, ry }, () => {
    m.tubo(
      [
        [0, -0.5, 0],
        [0, 0.7, 0],
        [0, 1.15, 0.12],
        [0, 1.36, 0.5],
      ],
      0.27,
      SOL,
      { n: 9, tramos: 8 },
    )
      .pon(new T.CylinderGeometry(0.62, 0.28, 0.5, 14, 1, true).rotateX(Math.PI / 2), SOL, { y: 1.42, z: 0.72, rx: -0.2 })
      .pon(new T.TorusGeometry(0.62, 0.07, 5, 16), SOLO, { y: 1.47, z: 0.96, rx: -0.2 })
      .cil(0.58, 0.58, 0.04, CORALO, { y: 1.44, z: 0.86, rx: Math.PI / 2 - 0.2, n: 14 });
    const collar = new T.CylinderGeometry(0.34, 0.34, 0.135, 12);
    if (techo) {
      const p = collar.attributes.position,
        a = Math.cos(ry),
        b = Math.sin(ry);
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i) * s,
          pz = p.getZ(i) * s;
        const h = techo(x + a * px + b * pz, z - b * px + a * pz);
        p.setY(i, p.getY(i) + (h - y) / s);
      }
      collar.computeVertexNormals();
    }
    m.pon(collar, ROBLE, { y: 0.047 });
  });
}

/** Un globo a medio inflar: gajos de colores entre franjas de lona. Sirve de techo al kiosco y de cúpula al campanario. */
export function gajos(m, perfil, n, tonos, y, giro = 0) {
  const forma = perfil.map(([a, b]) => new T.Vector2(a, b)),
    paso = (2 * Math.PI) / n;
  const g = new T.LatheGeometry(forma, 2, 0, paso);
  for (let i = 0; i < n; i++) {
    m.pon(g, tonos[i % tonos.length], { y, ry: paso * i + giro });
    cose(m, g);
  }
}
