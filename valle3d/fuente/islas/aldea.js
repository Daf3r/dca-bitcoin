// Trece casas. Las puertas y herrajes siguen perteneciendo al pueblo y las familias conservan su casa y sus gestos.
import * as T from 'three';
import { ALEROS, mata, puerta, PUERTAS, TECHOS, viveEn } from './pueblo.js';
import { altura } from './terreno.js';
import { mezclaColor, semilla } from './util.js';
import {
  altoDeLona,
  forro,
  tablon,
  LLENO,
  manga,
  manguerote,
  ojoDeBuey,
  perfilDe,
  puntal,
  techoDe,
  tejado,
  gajos,
  CORAL,
  TURQ,
  SOL,
  LATON,
  LONA,
  ROBLE,
  SOGA,
  TABLA,
  TABLAO,
} from './casas.js';
import { PORTALES, puertoQuieto } from './puerto.js';
export * from '../aldea.js';
export { tejado };

const MAD = '#8a5230';

export function casa(m, v, o) {
  // La sombra del muro y del casco ya cubre las de los remaches, flores, ojos de buey y adornos.
  m.chica = 2;
  m.fino = false;
  m.detalle = Math.min(m.detalle, 0.74);
  v.detalle = Math.min(v.detalle, 0.75);
  const {
      x,
      z,
      ry = 0,
      w = 5.4,
      d = 4.6,
      h = 2.75,
      alto = 1.95,
      color,
      zoc,
      semi = 1,
      puertaEn = 0,
      pc = MAD,
      arcoP = false,
      flores = true,
      chimenea,
      vidrios = [-1, 1],
      extra,
      vive,
    } = o,
    [que, , , proa] = techoDe(semi);
  const az = semilla(semi * 31 + 7),
    y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02,
    lado = mezclaColor(color, '#6b4a6e', 0.16),
    junta = mezclaColor(color, '#5a3a4a', 0.3),
    Z = d / 2;
  m.en({ x, y, z, ry }, () =>
    v.en({ x, y, z, ry }, () => {
      m.caja(w + 0.12, 1.6, d + 0.12, '#a57a60', { y: -0.72 })
        .pon(new T.BoxGeometry(w, h - 0.14, d), (px) => (Math.abs(px) > w / 2 - 0.02 ? lado : color), { y: (h - 0.14) / 2 })
        .caja(w + 0.09, 0.5, d + 0.09, zoc, { y: 0.25 });
      forro(m.partes.at(-2));
      // Las tablas del forro y los cuatro postes blancos.
      for (let i = 0; i < 5; i++) m.caja(w + 0.03, 0.035, d + 0.03, junta, { y: 0.78 + i * 0.42 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.28, h - 0.3, 0.28, LONA, { x: a * (w / 2 - 0.08), y: h / 2 - 0.15, z: b * (Z - 0.08) });
      const B = Z + 0.48,
        H = que === 'casco' ? alto * 1.32 + 0.4 : alto * 1.24 + 0.4,
        e = (-alto * 0.42) / Z,
        L = w / 2 + 0.8;
      for (const s of [-1, 1]) {
        const t = (s * (proa ?? 1) * w) / 2 / L;
        const pared = Array.from({ length: 13 }, (_, i) => {
          const q = -Z + (i * d) / 12;
          if (que === 'lona') return [q, e + altoDeLona(w / 2, Math.abs(q) / B, w + 0.42 * 1.7, H) - 0.02];
          const u = Math.min(1, Math.abs(q) / manga(t, B + 0.06, LLENO(w, L)));
          // La popa baja en los costados. El hastial se recoge bajo las tracas sin mover la cumbrera.
          return [q, Math.max(-0.12, e + perfilDe(u) * puntal(t, H) - 0.064 - (t < 0 ? 0.18 * u : 0))];
        });
        const contorno = [[-Z, -0.14], ...pared, [Z, -0.14]].map((p) => new T.Vector2(...p));
        m.placa(new T.Shape(contorno), 0.03, lado, { x: s * (w / 2 - 0.02) - 0.015, y: h - 0.02, ry: Math.PI / 2, bisel: 0 });
        ojoDeBuey(m, v, s * (w / 2 + 0.02), 1.62, 0, 0.46, (s * Math.PI) / 2);
        ojoDeBuey(m, v, s * (w / 2 + 0.02), h + 0.72, 0, 0.32, (s * Math.PI) / 2);
      }
      m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));
      const punto = (px, py, pz) => new T.Vector3(px, py, pz).applyMatrix4(m.m).toArray(),
        za = d / 2 + 0.62;
      // En un casco la borda se recoge en la proa. Las gotas cuelgan de la parte recta.
      const tope = que === 'casco' ? Math.min(w / 2 - 0.4, 2.6) : w / 2 + 0.3;
      const ya = h + e - (que === 'casco' ? 0.12 : 0.29);
      ALEROS.push([punto(-tope, ya, za), punto(tope, ya, za)]);
      if (vive) TECHOS[vive] = { cumbre: punto(0, h + e + H + 0.17, 0)[1], cuesta: H / B };
      PUERTAS.push([...punto(puertaEn, 1.42, Z + 0.2), ry]);
      const de = m.partes.length;
      puerta(m, puertaEn, Z, 0.95, 1.85, pc, { enArco: arcoP, marco: LONA });
      if (vive) viveEn(vive, de, punto(puertaEn, 1.1, Z + 0.1));
      for (const s of vidrios) {
        const vx = puertaEn * 0.2 + s * (w / 2 - 1.05);
        ojoDeBuey(m, v, vx, 1.66, Z + 0.03, 0.5);
        if (flores) {
          m.bloque(1.25, 0.28, 0.36, TABLAO, { x: vx, y: 0.92, z: Z + 0.24, r: 0.05 });
          mata(m, vx, 1.0, Z + 0.26, 0.62, az, undefined, 7);
        }
      }
      // En el casco, un ojo de buey sobre la puerta: el cuarto de arriba. Donde hay letrero, no.
      if (que === 'casco' && !extra) {
        const u = 0.8;
        ojoDeBuey(m, v, puertaEn, h + e + perfilDe(u) * H + 0.06, u * (B + 0.06) + 0.12, 0.4, 0, -Math.atan2(B * 1, H * (0.22 + 2.34 * u * u)));
      }
      if (!extra) {
        const [lx, ly, lz] = [puertaEn, 2.12, Z + 0.3];
        if (que === 'lona') {
          // (819) Bajo la lona el farol va al lado de la puerta, en su brazo: colgado en medio, el gancho salía por encima de la tela y la luz asomaba por debajo de las ondas.
          const fx = lx + (semi % 2 ? 0.76 : -0.76);
          m.caja(0.06, 0.06, 0.28, ROBLE, { x: fx, y: 1.86, z: Z + 0.13 }).cil(0.13, 0.03, 0.15, LATON, { x: fx, y: 1.76, z: Z + 0.22, n: 8 }).cil(0.07, 0.1, 0.05, LATON, { x: fx, y: 1.46, z: Z + 0.22, n: 8 });
          v.cil(0.075, 0.095, 0.21, '#fff3d0', { x: fx, y: 1.585, z: Z + 0.22, n: 8 });
        } else {
          m.cil(0.05, 0.05, 0.3, ROBLE, { x: lx, y: ly + 0.22, z: lz, n: 5 }).cil(0.17, 0.05, 0.14, LATON, { x: lx, y: ly + 0.17, z: lz, n: 8 });
          v.cil(0.12, 0.12, 0.22, '#fff3d0', { x: lx, y: ly, z: lz, n: 8 });
        }
        PORTALES.push([...punto(lx, ly, lz), ry]);
      }
      if (chimenea) {
        // Alrededor de la chimenea el collar de madera sigue el perfil de la tabla o la lona.
        const tapa = (px, pz) => {
          const t = (px * (proa ?? 1)) / L;
          return (
            h +
            e +
            (que === 'casco' ? perfilDe(Math.abs(pz) / manga(t, B + 0.06, LLENO(w, L))) * puntal(t, H) : altoDeLona(px, Math.abs(pz) / B, w + 0.42 * 1.7, H))
          );
        };
        manguerote(m, chimenea, tapa(chimenea, -0.5), -0.5, 0.86, -1.15, tapa);
      }
      const fondo = punto(0, 0, -Z - 0.25);
      trasera(m, v, semi, w, Z, pc, altura(fondo[0], fondo[2]) - y);
      if (extra) {
        const antes = m.partes.length;
        extra({ w, d, h, az });
        // Saca de la quilla los dos rótulos y ambas patas. Los mostradores, libros y macetas quedan donde estaban.
        if (que === 'casco')
          for (const sx of [-0.55, 0.55])
            m.tubo(
              [
                [sx, h + 0.48, Z - 0.08],
                [sx, h + 0.03, Z + 0.59],
              ],
              0.068,
              ROBLE,
              { n: 5, tramos: 1 },
            );
        if (que === 'casco')
          for (let i = antes; i < m.partes.length; i++) {
            const g = m.partes[i];
            g.computeBoundingBox();
            if (g.boundingBox.max.y < y + h + 0.28) break;
            g.translate(Math.sin(ry) * 0.97, semi === 2 ? -0.25 : -0.15, Math.cos(ry) * 0.97);
          }
      }
    }),
  );
}

/** Fachadas de servicio. Cada desembarco toma su altura en el terreno que hay detrás, no la de la calle delantera. */
function trasera(m, v, semi, w, z, color, desnivel) {
  const lado = semi % 2 ? 1 : -1,
    h = Math.min(0.19, Math.max(-0.78, desnivel)),
    x = lado * 0.72;
  m.en({ z: -z, y: h, ry: Math.PI }, () =>
    v.en({ z: -z, y: h, ry: Math.PI }, () => {
      // Puerta de cuarterones con pasador, bisagras y umbral. No forma parte de las hojas que se abren en las visitas.
      m.caja(1.22, 1.94, 0.11, LONA, { x, y: 0.97, z: 0.045 }).caja(1, 1.84, 0.1, color, { x, y: 0.92, z: 0.112 });
      for (const y of [0.48, 1.32]) {
        m.caja(0.78, 0.65, 0.028, mezclaColor(color, ROBLE, 0.18), { x, y, z: 0.177 });
        m.caja(0.31, 0.08, 0.035, ROBLE, { x: x - lado * 0.42, y, z: 0.208 });
      }
      m.esfera(0.063, LATON, { x: x + lado * 0.36, y: 0.88, z: 0.219, n: 6, m: 4 });
      m.caja(1.52, 0.34, 0.52, TABLAO, { x, y: -0.1, z: 0.21 }).caja(1.56, 0.075, 0.55, TABLA, { x, y: 0.065, z: 0.21 });
      m.caja(1.49, 0.1, 0.58, ROBLE, { x, y: 2, z: 0.25, rx: 0.16 });
      for (const l of [-1, 1]) m.caja(0.095, 0.39, 0.09, TABLA, { x: x + l * 0.57, y: 1.84, z: 0.23, rx: 0.88 });

      // La ventana del obrador tiene dos hojas, el alféizar se usa para la despensa del día.
      const a = -lado * (w / 2 - 1.31);
      m.caja(1.34, 1, 0.115, ROBLE, { x: a, y: 1.35, z: 0.055 });
      v.caja(1.16, 0.8, 0.043, '#467a87', { x: a, y: 1.36, z: 0.116 });
      for (const s of [-1, 0, 1]) m.caja(0.06, 0.84, 0.05, LONA, { x: a + s * 0.57, y: 1.36, z: 0.15 });
      m.caja(1.2, 0.06, 0.055, LONA, { x: a, y: 1.42, z: 0.15 }).caja(1.54, 0.12, 0.44, TABLA, { x: a, y: 0.86, z: 0.22 });
      if (semi === 2) {
        for (let i = 0; i < 4; i++) m.esfera(0.15, i % 2 ? '#f2ad54' : '#db9546', { x: a - 0.48 + 0.32 * i, y: 1.05, z: 0.28, sy: 0.62, n: 7 });
      } else if (semi === 4) {
        for (let i = 0; i < 6; i++) {
          const alto = 0.32 + 0.045 * (i % 4);
          m.caja(0.12, alto, 0.17, [CORAL, SOL, TURQ][i % 3], { x: a - 0.36 + i * 0.14, y: 0.92 + alto / 2, z: 0.28, rz: i === 5 ? -0.22 : 0 });
        }
      } else if (semi % 3 === 0) {
        for (const s of [-1, 1]) m.caja(0.35, 1, 0.12, color, { x: a + s * 0.82, y: 1.35, z: 0.14, ry: -s * 0.28 });
        m.cil(0.19, 0.14, 0.25, CORAL, { x: a, y: 1.04, z: 0.29, n: 9 });
        for (const s of [-1, 0, 1]) m.esfera(0.135, s ? '#509850' : '#6db755', { x: a + s * 0.19, y: s ? 1.21 : 1.31, z: 0.3, sy: 1.44, rz: -0.69 * s, n: 6 });
      } else if (semi % 3 === 1) {
        m.caja(1.35, 0.16, 0.08, ROBLE, { x: a, y: 0.52, z: 0.08 });
        for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.24, 0.044, 4, 11), SOGA, { x: a, y: 0.43, z: 0.18 + i * 0.065 });
      } else {
        for (const s of [-1, 1])
          m.cil(0.13, 0.16, 0.26, s < 0 ? TURQ : CORAL, { x: a + s * 0.29, y: 1.05, z: 0.31, n: 7 }).cil(0.11, 0.11, 0.1, LONA, {
            x: a + s * 0.29,
            y: 1.21,
            z: 0.31,
            n: 7,
          });
      }
    }),
  );
}

/** La cúpula de globo deja sitio al repique, la esfera y la cruz. */
export function remate(m, R) {
  gajos(
    m,
    [
      [R * 0.86, 0],
      [R * 1.14, 0.5],
      [R * 1.22, 1.15],
      [R * 1.04, 1.9],
      [R * 0.6, 2.45],
      [0.2, 2.68],
      [0, 2.7],
    ],
    16,
    [CORAL, LONA],
    10.05,
  );
  m.pon(new T.TorusGeometry(R * 1.23, 0.05, 4, 20).rotateX(Math.PI / 2), SOGA, { y: 11.2 });
  return 0.75;
}

/** La rosa del compás se repite en el pabellón y en los respaldos de los bancos. */
function rosa(m) {
  const puntas = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8,
      r = i % 2 ? 0.074 : i % 4 ? 0.16 : 0.225;
    return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  });
  m.pon(new T.ShapeGeometry(new T.Shape(puntas)), LONA, { z: 0.018 });
  // El botón de latón atraviesa la estrella y se mete en la loza. (901) Antes las dos piezas quedaban en el aire, a centímetro y medio.
  m.cil(0.041, 0.041, 0.106, LATON, { z: 0.033, rx: Math.PI / 2, n: 7 });
}
export const KIOSCO = {
  perfil: (R) => [
    [R + 0.72, 0],
    [R + 0.98, 0.7],
    [R + 0.94, 1.45],
    [R + 0.44, 2.3],
    [R * 0.62, 2.95],
    [R * 0.22, 3.3],
    [0.16, 3.34],
  ],
  punta: 0.84,
  gajo: (i) => (i % 2 ? LONA : [CORAL, SOL, TURQ, CORAL, SOL, TURQ, CORAL, TURQ][i / 2]),
  borde: LATON,
  sello: rosa,
};
export const LOZA = { lados: 14, esmalte: TURQ, canto: CORAL, tabla: TABLA, hierro: '#275363' };

/** Forro de roble con arrollamientos de cabo y caperuza de señal. Cada lámpara y su halo se quedan en su anclaje. */
export function adornaPlaza(m, v, hal) {
  for (const [x, y, z] of hal)
    m.en({ x, y: y - 4.16, z }, () => {
      m.cil(0.147, 0.105, 3.72, [ROBLE, TABLAO], { y: 1.87, n: 8 });
      for (const a of [0.88, 3.37]) for (let i = 0; i < 3; i++) m.cil(0.167, 0.167, 0.067, SOGA, { y: a + i * 0.076, n: 9 });
      m.cil(0.39, 0.36, 0.11, LATON, { y: 3.78, n: 12 }).cil(0.5, 0.098, 0.36, CORAL, { y: 4.69, n: 12 });
      m.pon(new T.TorusGeometry(0.16, 0.037, 5, 12), LATON, { y: 5.01 });
    });
  // La sacristía tiene salida hacia las casas de la cuesta.
  m.en({ x: -51.2, y: 0.4, z: 86.35, ry: Math.PI }, () =>
    v.en({ x: -51.2, y: 0.4, z: 86.35, ry: Math.PI }, () => {
      puerta(m, 0.34, 0, 1.23, 2.43, ROBLE, { enArco: true, marco: CORAL });
      for (const s of [-1, 1]) ojoDeBuey(m, v, s * 1.92, 2.08, -0.015, 0.44);
      m.caja(2, 0.18, 0.72, TABLAO, { x: 0.34, y: 0.04, z: 0.3 });
      m.caja(1.97, 0.17, 0.16, TABLA, { x: 0.34, y: 2.75, z: 0.05 });
    }),
  );
  puertoQuieto(m, v, hal);
}

/** Una pequeña escuela de navegación. Sus puertas, campana y los marcos donde se miden los chicos siguen operativos. */
export function adornaEscuela(m, w, d) {
  // El patio del descansillo está 12 cm por debajo del umbral. Las juntas siguen los peldaños
  // y dejan paso al centro, por las losas que toman los chicos al salir de clase.
  for (let i = 0; i < 11; i++) {
    const z = d / 2 + 0.21 + 0.4 * i;
    for (const s of [-1, 1]) {
      const a = i < 6 ? 1.58 : 1.04,
        b = s < 0 ? 4.55 : 4.16;
      const c = (i + s) % 3 ? '#dba671' : '#e3b47c';
      tablon(m, i, b - a, 0.12, 0.388, c, { x: (s * (a + b)) / 2, y: -0.147, z });
    }
  }
  for (const s of [-1, 1]) {
    for (const i of [0, 2, 4, 6, 8, 10]) m.cil(0.034, 0.034, 0.019, '#614331', { x: s * (s < 0 ? 4.43 : 4.04), y: -0.088, z: d / 2 + 0.21 + 0.4 * i, n: 5 });
  }
  // La puerta trasera da al aula. Hay libros al sol detrás de las dos ventanas.
  m.en({ z: -d / 2, ry: Math.PI }, () => {
    puerta(m, 0, 0, 1.04, 2.19, TURQ, { marco: LONA });
    m.caja(1.64, 0.15, 0.72, TABLAO, { y: -0.056, z: 0.33 });
    m.caja(1.55, 0.12, 0.34, TABLA, { y: 2.58, z: 0.12 });
    for (const s of [-1, 1])
      m.en({ x: s * 2.34, y: 1.93, z: 0.05 }, () => {
        m.caja(1.56, 1.69, 0.16, LONA);
        m.caja(1.37, 1.49, 0.05, '#387a8e', { z: 0.086 });
        m.caja(0.069, 1.5, 0.084, TABLA, { z: 0.132 });
        m.caja(1.4, 0.072, 0.084, TABLA, { z: 0.132, y: 0.18 });
        m.caja(1.68, 0.14, 0.32, TABLAO, { y: -0.82, z: 0.095 });
        for (const [i, c] of [CORAL, SOL, LONA, TURQ].entries()) {
          const h = 0.32 + 0.066 * ((i + (s > 0 ? 1 : 0)) % 3);
          m.caja(0.118, h, 0.116, c, { x: s * (0.21 + 0.121 * i), y: h / 2 - 0.75, z: 0.197 });
        }
      });
  });
  for (const s of [-1, 1]) {
    m.en({ x: s * (w / 2 + 0.05), y: 3.93, ry: (s * Math.PI) / 2 }, () => {
      m.pon(new T.TorusGeometry(0.42, 0.086, 5, 16), LONA, { z: 0.07 });
      for (let i = 0; i < 4; i++) m.pon(new T.TorusGeometry(0.42, 0.09, 5, 3, 0.52), CORAL, { z: 0.07, rz: (i * Math.PI) / 2 });
    });
    m.caja(0.12, 2.3, 0.15, ROBLE, { x: s * (w / 2 - 0.17), y: 1.87, z: d / 2 + 0.066 });
    for (let i = 0; i < 2; i++) m.cil(0.135, 0.135, 0.13, SOGA, { x: s * (w / 2 - 0.17), y: 0.97 + i * 1.74, z: d / 2 + 0.066, n: 6 });
  }
}
