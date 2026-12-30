// (543) El andén del pueblo, pegado al viaducto: donde el tren se para cuando trae visitas. Está siempre; la gente y el tren que se detiene
// están en `forasteros.js`. Sus medidas son las del tren: a su lado, un oso mide metro y medio.
import * as T from 'three';
import { anillo } from './arcos.js';
import { altura } from './terreno.js';
import { VIA_SUYA } from './via-suya.js';

/** El suelo del andén: su centro, cuánto gira con la vía y a qué altura se pisa. */
export const ANDEN = { x: -67, z: 31.17, ry: 0.03, y: 7.0, ancho: [-6.8, 6.2], fondo: [0.86, 4.7], grada: [3.5, 5.5] };
/** Del andén al valle: `x`, a lo largo de la vía; `z`, desde ella hacia quien mira. */
export const enAnden = (x, z) => [ANDEN.x + x * Math.cos(ANDEN.ry) + z * Math.sin(ANDEN.ry), ANDEN.z - x * Math.sin(ANDEN.ry) + z * Math.cos(ANDEN.ry)];
/** La casita de los boletos, al pie de la grada: por detrás de ella llega y se va la gente. */
export const TAQUILLA = [5.2, 13.6];
const PIE = 10.3, GRADAS = 14;
/** El suelo que pisa quien anda por la estación: el andén, la grada y la tierra. */
export function pisoDeAnden(x, z) {
  if (z <= ANDEN.fondo[1]) return ANDEN.y;
  const abajo = altura(...enAnden(x, PIE)) + 0.06, k = (z - ANDEN.fondo[1]) / (PIE - ANDEN.fondo[1]), suave = (v) => (v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v));
  if (k >= 1) return abajo + (altura(...enAnden(x, z)) - abajo) * suave((z - PIE - 0.6) / 0.6);
  // Los pies van por el canto de los escalones, y ni arriba ni abajo la grada empieza de golpe.
  return ANDEN.y + (abajo - ANDEN.y) * k + 0.1 * suave(k * 6) * suave((1 - k) * 6);
}
/** Donde no crece nada: la grada, la casita y el claro que las une. */
export const enEstacion = (x, z, r) => { const dx = x - ANDEN.x, dz = z - ANDEN.z; return dx > ANDEN.ancho[0] - 0.6 - r && dx < ANDEN.ancho[1] + 1.6 + r && dz > 0 && dz < (dx > 1.6 - r ? 16.4 : 6.2) + r; };

/** `m`, lo quieto; `v`, lo que alumbra de noche. Devuelve dónde están los faroles. */
export function anden(m, v) {
  const { P, PO, PC, VE, VO, MAD, zocalo: ZO, barro: BA, pomo: POMO = VO, vara: VARA = VE } = VIA_SUYA?.tonos ?? { P: '#d8c7a2', PO: '#b7a37f', PC: '#ecdfc0', VE: '#2f6b5e', VO: '#1f4a42', MAD: '#8a5a34', pomo: '#1f4a43', vara: '#2f6b5f', zocalo: '#5f9c93', barro: '#b9562f' }, TEJA = '#c9502f', { x: X, z: Z, ry, y: Y, ancho: [x0, x1], fondo: [z0, z1], grada: [g0, g1] } = ANDEN, L = x1 - x0, cx = (x0 + x1) / 2, F = z1 - z0, cz = (z0 + z1) / 2, focos = [];
  const abajo = (x, z) => altura(...enAnden(x, z));
  const poste = (x, z) => {
    m.cil(0.05, 0.075, 1.9, VO, { x, y: Y + 0.95, z, n: 8, de: 'metal' }).cil(0.13, 0.16, 0.14, VO, { x, y: Y + 0.07, z, n: 10, de: 'metal' }).cil(0.2, 0.05, 0.14, POMO, { x, y: Y + 2.32, z, n: 6, de: 'metal' }).cil(0.07, 0.12, 0.08, POMO, { x, y: Y + 1.93, z, n: 6, de: 'metal' });
    v.cil(0.15, 0.1, 0.28, '#fff0cc', { x, y: Y + 2.11, z, n: 6 });
    focos.push([...enAnden(x, z), Y + 2.1]);
  };
  m.en({ x: X, z: Z, ry }, () => v.en({ x: X, z: Z, ry }, () => {
    // El tablero, con su canto claro, y las losas.
    m.bloque(L, 0.34, F, PC, { x: cx, y: Y - 0.17, z: cz, r: 0.05 }).bloque(L + 0.16, 0.16, F + 0.1, PO, { x: cx, y: Y - 0.42, z: cz + 0.04, r: 0.04 });
    for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) m.caja(L / 13 - 0.05, 0.02, F / 4 - 0.05, '#dccba6', { x: x0 + (i + 0.5) * (L / 13), y: Y + 0.004, z: z0 + (j + 0.5) * (F / 4) });
    m.caja(L, 0.022, 0.16, '#f2b63c', { x: cx, y: Y + 0.008, z: z0 + 0.32 });
    // Los pilares, con sus arcos, hasta la ladera.
    const n = 4, vano = L / n, r = vano / 2 - 0.36, alto = Y - 0.5, ANILLO = anillo(r, { n: 11, alto: 0.36, clave: 0.5 });
    if (VIA_SUYA) VIA_SUYA.frente(m, x0, x1, alto, z1 - 0.1);
    for (let i = 0; i < (VIA_SUYA ? 0 : n); i++) {
      const x = x0 + (i + 0.5) * vano;
      const h = new T.Shape();
      h.moveTo(-vano / 2, alto).lineTo(vano / 2, alto).lineTo(vano / 2, -4.8).lineTo(r, -4.8).lineTo(r, alto - 0.5 - r).absarc(0, alto - 0.5 - r, r, 0, Math.PI, false).lineTo(-r, -4.8).lineTo(-vano / 2, -4.8);
      m.placa(h, 0.5, P, { x, z: z1 - 0.62, curva: 12 });
      ANILLO(m, { x, y: alto - 0.5 - r, z: z1 - 0.12 }, i);
    }
    for (let i = 0; i <= n; i++) { const x = tope(x0 + i * vano, x0 + 0.34, x1 - 0.34); if (!VIA_SUYA) m.bloque(0.9, 0.24, 0.8, PC, { x, y: alto - 0.5 - r, z: z1 - 0.38, r: 0.04 }); if (i === 0 || i === n) m.caja(0.6, alto + 4.8, F - 0.5, P, { x: x + (i ? -0.02 : 0.02), y: (alto - 4.8) / 2, z: cz - 0.25 }); }
    // La baranda de hierro, que deja libre la grada.
    for (const [a, b] of [[x0 + 0.08, g0], [g1, x1 - 0.08]]) {
      const l = b - a, q = Math.max(1, Math.round(l / 1.1));
      m.caja(l, 0.07, 0.09, VE, { x: (a + b) / 2, y: Y + 0.6, z: z1 - 0.1, de: 'metal' }).caja(l, 0.05, 0.05, VE, { x: (a + b) / 2, y: Y + 0.16, z: z1 - 0.1, de: 'metal' });
      for (let i = 0; i <= q; i++) m.cil(0.045, 0.045, 0.66, VO, { x: a + (i / q) * l, y: Y + 0.32, z: z1 - 0.1, n: 7, de: 'metal' }).esfera(0.075, POMO, { x: a + (i / q) * l, y: Y + 0.68, z: z1 - 0.1, n: 8, de: 'metal' });
      for (let i = 0; i < q * 3; i++) m.cil(0.018, 0.018, 0.44, i % 4 === 1 ? VARA : VE, { x: a + ((i + 0.5) / (q * 3)) * l, y: Y + 0.38, z: z1 - 0.1, n: 5, de: 'metal' });
    }
    for (const x of [x0 + 0.1, x1 - 0.1]) m.caja(0.09, 0.07, F - 0.7, VE, { x, y: Y + 0.6, z: cz + 0.25, de: 'metal' }).caja(0.05, 0.05, F - 0.7, VE, { x, y: Y + 0.16, z: cz + 0.25, de: 'metal' });
    // La grada, escalón por escalón, con su baranda.
    const y1 = abajo((g0 + g1) / 2, PIE), paso = (PIE - z1) / GRADAS, sube = (Y - y1) / GRADAS, gx = (g0 + g1) / 2, w = g1 - g0;
    for (let i = 0; i < GRADAS; i++) { const y = Y - (i + 1) * sube; m.bloque(w, 0.5, paso + 0.05, i % 2 ? PC : '#e3d4b0', { x: gx, y: y + sube - 0.25 - 0.02, z: z1 + (i + 0.5) * paso, r: 0.025 }).caja(w - 0.1, 1.5, paso, P, { x: gx, y: y - 0.9, z: z1 + (i + 0.5) * paso }); }
    const cae = Math.atan2(Y - y1, PIE - z1), largo = Math.hypot(Y - y1, PIE - z1);
    for (const x of [g0 + 0.06, g1 - 0.06]) {
      m.caja(0.08, 0.08, largo, VE, { x, y: (Y + y1) / 2 + 0.72, z: (z1 + PIE) / 2, rx: cae, de: 'metal' });
      for (let i = 0; i <= 5; i++) { const k = i / 5; m.cil(0.04, 0.04, 0.76, VO, { x, y: Y + (y1 - Y) * k + 0.36, z: z1 + (PIE - z1) * k, n: 7, de: 'metal' }); }
    }
    m.bloque(w + 0.7, 0.16, 1, PO, { x: gx, y: y1 - 0.02, z: PIE + 0.5, r: 0.05 });
    // El techito de teja, con su banca, el reloj y la campana de los trenes.
    const tx = x0 + 1.95, a = 3.3, t0 = z0 + 1.05, t1 = z1 - 0.25;
    for (const x of [tx - a / 2 + 0.14, tx + a / 2 - 0.14]) for (const z of [t0, t1]) m.bloque(0.13, 2.5, 0.13, MAD, { x, y: Y + 1.25, z, r: 0.03 }).bloque(0.24, 0.16, 0.24, PC, { x, y: Y + 0.08, z, r: 0.03 });
    m.bloque(a + 0.2, 0.14, 0.14, MAD, { x: tx, y: Y + 2.5, z: t0, r: 0.03 }).bloque(a + 0.2, 0.14, 0.14, MAD, { x: tx, y: Y + 2.5, z: t1, r: 0.03 });
    const tm = (t0 + t1) / 2, medio = (t1 - t0) / 2 + 0.35, cae2 = 0.42;
    if (VIA_SUYA) m.en({ x: tx, y: Y + 2.52, z: tm }, () => VIA_SUYA.techo(m, a, medio * 2 - 0.7, (medio - 0.35) * 0.56, { a: 0.3, semi: 3 }));
    else {
      for (const l of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const d = (j + 0.5) / 4, z = tm + l * medio * d; m.cil(0.21, 0.21, medio / 4 / Math.cos(cae2) + 0.09, j % 2 === i % 2 ? TEJA : '#b9462a', { x: tx - a / 2 - 0.16 + (i + 0.5) * ((a + 0.32) / 9), y: Y + 3.16 - medio * d * Math.tan(cae2), z, rx: Math.PI / 2 + l * cae2, sz: 0.55, n: 9 }); }
      m.cil(0.13, 0.13, a + 0.42, '#a83f26', { x: tx, y: Y + 3.24, z: tm, rz: Math.PI / 2, n: 10 });
    }
    for (const l of [-1, 1]) m.placa(new T.Shape([[-medio + 0.5, 0], [0, (medio - 0.5) * Math.tan(cae2)], [medio - 0.5, 0]].map(([p, q]) => new T.Vector2(p, q))), 0.05, PC, { x: tx + l * (a / 2 + 0.05) - 0.025, y: Y + 2.52, z: tm, ry: Math.PI / 2, bisel: 0 });
    m.bloque(1.9, 0.09, 0.5, MAD, { x: tx, y: Y + 0.48, z: t0 + 0.42, r: 0.03 }).bloque(1.9, 0.44, 0.08, MAD, { x: tx, y: Y + 0.82, z: t0 + 0.16, rx: -0.12, r: 0.03 });
    for (const l of [-1, 1]) m.caja(0.09, 0.46, 0.44, VO, { x: tx + l * 0.78, y: Y + 0.23, z: t0 + 0.4, de: 'metal' });
    // El cartel del pueblo: un corazón de montañita, como en la cinta del guía; sin letras.
    m.bloque(1.5, 0.56, 0.09, VE, { x: tx, y: Y + 2.16, z: t1 + 0.02, r: 0.05, de: 'madera' }).bloque(1.36, 0.42, 0.05, PC, { x: tx, y: Y + 2.16, z: t1 + 0.06, r: 0.04 });
    for (const [x, h, c] of [[-0.24, 0.24, '#5f8f86'], [0.16, 0.3, '#2f6b5e'], [0.44, 0.17, '#7aa79c']]) if (VIA_SUYA) m.en({ x: tx + x, y: Y + 1.99, z: t1 + 0.07 }, () => VIA_SUYA.cerro(m, h)); else m.placa(new T.Shape([[-0.22, 0], [0, h], [0.22, 0]].map(([p, q]) => new T.Vector2(p, q))), 0.03, c, { x: tx + x, y: Y + 1.99, z: t1 + 0.08, bisel: 0 });
    m.esfera(0.07, '#f2b63c', { x: tx - 0.5, y: Y + 2.27, z: t1 + 0.1, sz: 0.4, n: 12 });
    m.torno([[0, 0.3], [0.07, 0.28], [0.12, 0.2], [0.14, 0.06], [0.2, 0]], '#e0a93c', { x: tx + a / 2 + 0.3, y: Y + 1.95, z: t1, n: 16 }).esfera(0.05, VO, { x: tx + a / 2 + 0.3, y: Y + 1.95, z: t1, n: 8 }).caja(0.36, 0.06, 0.06, VO, { x: tx + a / 2 + 0.18, y: Y + 2.28, z: t1 });
    // Dos macetas con geranios y un baúl que nadie ha venido a buscar.
    for (const x of [2.7, 6.2 - 0.45]) {
      m.torno([[0.13, 0], [0.2, 0.3], [0.24, 0.32], [0.24, 0.38], [0.2, 0.36]], BA, { x, y: Y, z: z1 - 0.46, n: 14 });
      for (let i = 0; i < 9; i++) { const g = i * 2.4, q = 0.05 + (i % 3) * 0.07; m.esfera(0.12, i % 3 ? '#4f9a5a' : '#3f8450', { x: x + Math.cos(g) * q, y: Y + 0.45 + (i % 2) * 0.08, z: z1 - 0.46 + Math.sin(g) * q, n: 8 }); if (i % 2) m.esfera(0.065, i % 4 === 1 ? '#e0452f' : '#f27a6a', { x: x + Math.cos(g) * (q + 0.07), y: Y + 0.57, z: z1 - 0.46 + Math.sin(g) * (q + 0.07), n: 8 }); }
    }
    poste(-2.9, z1 - 0.32);
    VIA_SUYA?.adorno(m, Y, z1);
    poste(3.2, z1 - 0.32);
    // La casita de los boletos, de espaldas a la vía: la ventanilla y la puerta dan al pueblo.
    const [hx, hz] = TAQUILLA, hy = abajo(hx, hz) - 0.06, W = 3.5, D = 2.3, H = 2.1;
    m.en({ x: hx, y: hy, z: hz }, () => v.en({ x: hx, y: hy, z: hz }, () => {
      m.bloque(W + 0.24, 0.3, D + 0.24, PO, { y: 0.1, r: 0.05 }).bloque(W, H, D, '#f4e4c0', { y: H / 2 + 0.1, r: 0.05 }).bloque(W + 0.04, 0.5, D + 0.04, ZO, { y: 0.45, r: 0.04 });
      m.placa(new T.Shape([[-D / 2, 0], [0, 0.86], [D / 2, 0]].map(([p, q]) => new T.Vector2(p, q))), W - 0.1, '#f4e4c0', { x: -(W - 0.1) / 2, y: H + 0.08, ry: Math.PI / 2, bisel: 0 });
      if (VIA_SUYA) m.en({ y: H + 0.08 }, () => VIA_SUYA.techo(m, W, D, 1.0, { a: 0.2, semi: 5 }));
      else {
        for (const l of [-1, 1]) for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { const d = (j + 0.5) / 4, q = D / 2 + 0.34; m.cil(0.19, 0.19, q / 4 / Math.cos(0.62) + 0.1, j % 2 === i % 2 ? TEJA : '#b9462a', { x: -W / 2 - 0.2 + (i + 0.5) * ((W + 0.4) / 11), y: H + 1.06 - q * d * 0.714, z: l * q * d, rx: Math.PI / 2 + l * 0.62, sz: 0.55, n: 9 }); }
        m.cil(0.13, 0.13, W + 0.5, '#a83f26', { y: H + 1.13, rz: Math.PI / 2, n: 10 });
      }
      m.bloque(0.98, 1.66, 0.08, VO, { x: -0.95, y: 0.98, z: D / 2 + 0.01, r: 0.03, de: 'madera' }).bloque(0.82, 1.5, 0.08, VE, { x: -0.95, y: 0.95, z: D / 2 + 0.04, r: 0.03, de: 'madera' }).esfera(0.05, '#f2b63c', { x: -0.66, y: 0.95, z: D / 2 + 0.11, n: 8 });
      m.bloque(1.16, 0.98, 0.08, VO, { x: 0.75, y: 1.42, z: D / 2 + 0.01, r: 0.03, de: 'madera' }).bloque(1.4, 0.08, 0.34, MAD, { x: 0.75, y: 0.9, z: D / 2 + 0.14, r: 0.02 });
      v.caja(1.0, 0.82, 0.03, '#4c7f8a', { x: 0.75, y: 1.42, z: D / 2 + 0.06 });
      m.caja(0.05, 0.82, 0.05, VO, { x: 0.75, y: 1.42, z: D / 2 + 0.08, de: 'madera' });
      for (let i = 0; i < 6; i++) m.caja(0.26, 0.05, 0.6, i % 2 ? '#fff4de' : '#e0503a', { x: 0.1 + i * 0.26, y: 2.02, z: D / 2 + 0.3, rx: 0.42 });
    }));
  }));
  return focos.map(([x, z, y]) => [x, y, z, 1.1]);
}
const tope = (v, a, b) => Math.min(b, Math.max(a, v));
