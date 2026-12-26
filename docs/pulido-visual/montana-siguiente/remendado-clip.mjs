// Los clips de la gente del mundo remendado, en la plaza: `node remendado-clip.mjs <faroles|tormenta|estira|rey|hechicero|tren> <carpeta>` deja `<carpeta>/<clip>/0000.png…` y lo une en `<carpeta>/ro-<clip>.mp4`.
// CUADROS=0,30,60 hace solo esos, para mirarlos antes; ANCHO=960, más chico. Todo sale del segundo que toca, como en la app.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , cual, carpeta] = process.argv, FPS = 24, AN = Number(process.env.ANCHO ?? 1280);
const tope = (x) => Math.min(1, Math.max(0, x)), paso = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, punto = (a, b, k) => a.map((n, i) => mezcla(n, b[i], k)), entre = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t));
const suma = (a, b) => a.map((n, i) => n + b[i]), por = (a, k) => a.map((n) => n * k);
/** Una postura entre dos, y un punto del oso puesto en el valle. */
const postura = (a, b, k) => Object.fromEntries(Object.keys(a).map((c) => [c, punto(a[c], b[c], k)]));
const enMundo = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, c = Math.cos(ry), n = Math.sin(ry); return [p[0] + (x * c + z * n) * s, (p[1] ?? PISO) + y * s, p[2] + (z * c - x * n) * s]; };
const PISO = 0.32;
/** Hacia dónde gira algo que apunta a +z para ir de `a` a `b`. */
const apunta = (a, b) => { const d = b.map((n, i) => n - a[i]), l = Math.hypot(...d); return { r: [Math.atan2(-d[1], d[2]), Math.asin(d[0] / l), 0], l }; };
const CAE = { en: [31, 24, 9], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], polo: [40, 30, -6] };

// ── El del visor prende los faroles ──
const FAROL = [[-19.2, 4.62, 105.4], [-22.4, 4.62, 97.3], [-29.1, 4.62, 95.6], [-36.9, 4.62, 95.7]], TIROS = [[3, 1.35], [2, 2.75], [1, 4.05], [0, 5.35]];
const SIEN = { en: [33, 62, 5], dedos: [-0.3, 0.8, 0.42], palma: [-0.95, -0.2, -0.1], polo: [52, 40, -8] };
const faroles = (t) => {
  const yo = { p: [-41.2, null, 101.2], alto: 3.6 }, hacia = (i) => Math.atan2(FAROL[i][0] - yo.p[0], FAROL[i][2] - yo.p[2]);
  // Gira de uno al otro sin parar en seco, y al final da la cara.
  const angulos = [[-1, 0.72], ...TIROS.map(([i, s]) => [s - 0.12, hacia(i)]), [6.75, 0.62]];
  let ry = angulos[0][1], da = 0;
  for (let i = 1; i < angulos.length; i++) { const [s, a] = angulos[i], k = paso(s - 0.62, s, t); ry = mezcla(ry, a, k); da = Math.max(da, Math.sin(Math.PI * k)); }
  const lleva = paso(0.1, 0.75, t) * (1 - paso(6, 6.7, t)), F = [0, 0, 0, 0, 1, 1], cosas = [];
  for (const [i, s] of TIROS) {
    const u = t - s, k = entre(u, 0, 0.09, 0.36, 0.56);
    F[i] = u < 0.12 ? 0 : tope(paso(0.12, 0.3, u) + 0.5 * Math.exp(-3.4 * Math.max(0, u - 0.3)) * paso(0.12, 0.3, u));
    { const c = paso(-0.45, 0, u) * (1 - paso(0.3, 0.6, u)), z = enMundo([0, 77.5, 32], { ...yo, ry }); if (c > 0.01) cosas.push({ que: 'destelloR', con: [30 * c, '#ff2a14', 0.7 * c], p: z, s: yo.alto / 100 }); }
    if (k < 0.01) continue;
    const a = enMundo([0, 77.5, 31], { ...yo, ry: hacia(i) }), { r, l } = apunta(a, FAROL[i]), e = yo.alto / 100;
    cosas.push({ que: 'rayoR', con: [l / e, 40 * (0.55 + 0.45 * k), k], p: a, r, s: e }, { que: 'destelloR', con: [62 * k, '#ffb070', k], p: FAROL[i], s: e });
  }
  const mira = TIROS.reduce((q, [, s]) => Math.max(q, entre(t, s - 0.3, s, s + 0.5, s + 0.8)), 0), nino = Math.max(...TIROS.map(([, s]) => entre(t, s + 0.15, s + 0.35, s + 0.6, s + 0.9)));
  const e2 = TIROS.reduce((q, [i, s]) => mezcla(q, Math.atan2(FAROL[i][0] + 37.5, FAROL[i][2] - 99.8), paso(s - 0.2, s + 0.3, t)), 1.2);
  const lejos = paso(0.55, 2.1, t) * (1 - paso(6.1, 7.9, t));
  return {
    t: 5 + t, p: punto([-36.1, 3.5, 109.3], [-23.4, 4.7, 116.2], lejos), o: punto([-40.6, 2.75, 101.2], [-31.8, 3.6, 99.2], lejos), fov: mezcla(36, 41, lejos), horas: ['tarde', 'noche', mezcla(0.62, 0.86, paso(0, 7.4, t))], altitud: 1, faroles: F, sinBichos: true,
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5], [-40, 98, 2.2]], cosas,
      osos: [
        { quien: 'visor', ...yo, ry, t: 1 + t, fase: 0, manos: [postura(CAE, SIEN, lleva), CAE], pose: { anda: 0.45 * da, zanco: t * 1.6, cielo: 0.42 * mira, mece: 0, baja: 0.25 * entre(t, 6.7, 6.95, 7, 7.3) } },
        { quien: 'osezno', alto: 2.5, p: [-37.5, null, 99.8], ry: mezcla(e2, 0.5, paso(6, 6.8, t)), t: 3 + t, fase: 0.4, pose: { brinca: 0.8 * nino, saluda: 0.9 * paso(5.6, 6, t), brazo: 0, cielo: 0.5 * mira } },
      ],
    },
  };
};

// ── El del martillo trae la tormenta ──
const LLEVA = { en: [38, 34, 22], dedos: [0.05, 0.1, 1], palma: [-1, 0.05, 0.1], polo: [42, 24, -2] }, ALTO = { en: [50, 86, 5], dedos: [0.02, 0.3, 0.95], palma: [-0.92, 0.36, -0.1], polo: [50, 52, -4] }, PUNO = { en: [33, 25, 12], dedos: [0.1, -0.75, 0.6], palma: [-0.8, 0, -0.4], polo: [42, 28, -4] };
const GOLPES = [[1.95, 0, 1], [2.32, 3, 0.7], [4.5, 5, 0.55]];
const tormenta = (t) => {
  const sube = paso(0.75, 1.55, t), yo = { p: [-36.6, null, 105], ry: 0.12, alto: 3.8 }, baja = entre(t, 0.35, 0.7, 0.75, 1.2), gris = paso(0.7, 2.2, t), agua = paso(2.1, 3.3, t), d = Math.max(...GOLPES.map(([s, , k]) => k * (t < s ? 0 : Math.exp(-5.5 * (t - s))) * (t - s > 0.1 && t - s < 0.16 ? 0.4 : 1)));
  const punta = enMundo([46, 108, 10], yo), e = yo.alto / 100, cosas = [];
  for (const [s, n, k] of GOLPES) { const u = t - s; if (u >= 0 && u < 0.34) { const f = (u > 0.09 && u < 0.15 ? 0.35 : 1) * (1 - paso(0.2, 0.34, u)); cosas.push({ que: 'relampagoR', con: [760, n, f * (0.6 + 0.4 * k)], p: punta, s: e }, { que: 'destelloR', con: [150 * k, '#9cc8ff', 0.9 * f], p: punta, s: e }); } }
  if (sube > 0.6 && t < 5.1) cosas.push({ que: 'destelloR', con: [30 + 8 * Math.sin(t * 19), '#7fb6ff', 0.5 * paso(0.6, 1, sube)], p: punta, s: e });
  const v = 0.15 + 0.55 * paso(1.2, 2.3, t);
  return {
    t: 5 + t, p: punto([-37.2, 3.5, 119.5], [-37, 3.2, 121.4], paso(0.6, 3.4, t)), o: punto([-37, 3.4, 104], [-37, 4.3, 104], paso(0.6, 1.9, t)), fov: 33, horas: ['dia'], altitud: 1, destello: d,
    tiempo: { lluvia: agua, gris, viento: 0.2 + 0.6 * paso(1, 2.4, t), charcos: 0.9 * paso(2.6, 6, t), arco: 0, doble: 0, mar: 0 },
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5]], borra: [[-37.8, 112, 2.8]], cosas,
      osos: [
        { quien: 'martillo', ...yo, t: 1 + t, fase: 0, da: [[1, { que: 'martilloR'}]], manos: [PUNO, postura(LLEVA, ALTO, sube * (1 - paso(5.1, 5.9, t)))], pose: { baja: 0.5 * baja, cielo: 0.8 * sube * (1 - paso(4.9, 5.6, t)), gira: 0.3 * paso(5, 5.7, t), mira: [0.35 * sube, 0], viento: v, mece: 0 } },
        { quien: 'osezna', alto: 2.5, p: [-31.7, null, 106.6], ry: -0.5, t: 2 + t, fase: 0.7, da: [[0, { que: 'paraguas' }]], manos: ['parasol', null], pose: { brinca: 0.7 * entre(t, 2, 2.2, 3, 3.4), cielo: 0.35 * sube, saluda: entre(t, 2.9, 3.3, 5.2, 5.6), brazo: 1 } },
      ],
    },
  };
};

// ── El que se estira pasa el pan de un lado al otro de la plaza ──
const RECIBE = { en: [12, 32, 38], dedos: [-0.15, 0.1, 1], palma: [-0.1, 1, -0.05], polo: [38, 24, 8] }, ESPERA = { en: [13, 28, 29], dedos: [-0.3, -0.1, 0.9], palma: [-0.6, 0.6, 0], polo: [38, 24, 4] }, SOSTIENE = { en: [24, 40, 30], dedos: [0, 0.05, 1], palma: [0, 1, 0], polo: [38, 24, 6] };
const aMedidas = (w, { p, ry, alto }) => { const s = alto / 100, d = [(w[0] - p[0]) / s, (w[1] - PISO) / s, (w[2] - p[2]) / s], c = Math.cos(ry), n = Math.sin(ry); return [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; };
const estira = (t) => {
  const e = 0.035, x = -36.4, va = paso(0.7, 2.6, t), viene = paso(3.25, 4.9, t), k = va * (1 - viene), yo = { p: [x - 118 * e, null, 105], ry: 0.3, alto: 3.5 }, ella = { p: [x + 118 * e, null, 105], ry: -0.95, alto: 3.5 }, tiene = t >= 2.9, pide = paso(1.6, 2.4, t), suyo = paso(3.3, 3.9, t);
  // El brazo pasa por encima del osezno, baja antes de llegar a ella y le entra de frente, a la altura de la barriga: el pan nunca le pasa por la cara, ni al llegar ni al soltarlo.
  const PAN = [0, 42, 42], dy = ella.ry - yo.ry, dedos = [-Math.sin(dy), -0.03, -Math.cos(dy)], en = aMedidas(enMundo(PAN, ella), yo).map((n, i) => n - 4.6 * dedos[i] - (i === 1 ? 5.8 : 0)), via = [[42, 54, 20], [66, 94, 32], [104, 103, 46], suma(suma(en, por(dedos, -44)), [0, 22, 0]), suma(suma(en, por(dedos, -24)), [0, 1, 0])], MIO = { ...RECIBE, en: [12, 33, 34] };
  return {
    t: 5 + t, p: [-36.4, 3.9, 121], o: [-36.4, 2.5, 105], fov: 29, horas: ['dia'], altitud: 1,
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5]], borra: [[-37.8, 112, 2.8]],
      osos: [
        { quien: 'inventor', ...yo, t: 1 + t, fase: 0, ...(!tiene && { da: [[1, { que: 'panR', p: [0, 1, 0] }]] }), manos: [CAE, tiene ? postura(SOSTIENE, CAE, paso(4.5, 5.2, t)) : SOSTIENE], pose: { alarga: { lado: 1, k, firme: 1, en, via, dedos, palma: [0, 1, 0] }, gira: 0.3 * paso(0.1, 0.6, t) * (1 - paso(5, 5.6, t)), mira: [0.6, 0.1], brinca: 0, saluda: 0, mece: 0.2 * Math.sin(t * 1.7) } },
        { quien: 'abuela', ...ella, t: 1 + t, fase: 0.3, guarda: true, ...(tiene && { junto: [{ que: 'panR', p: punto(PAN, [0, 43, 38], suyo) }] }), manos: Array(2).fill(tiene ? postura(RECIBE, MIO, suyo) : postura(ESPERA, RECIBE, pide)), pose: { mira: [-0.2, 0.1], baja: 0.4 * entre(t, 3.3, 3.8, 4.4, 5), mece: 0 } },
        { quien: 'osezno', alto: 2.2, p: [x, null, 105.4], ry: 0, t: 3 + t, fase: 0.4, guarda: true, pose: { gira: mezcla(-0.75, 0.75, paso(1.1, 2.7, t) * (1 - paso(3.5, 4.6, t))), cielo: 0.9 * entre(t, 0.9, 1.6, 4.2, 5), brinca: 0.8 * entre(t, 4.9, 5.1, 5.6, 6) } },
      ],
    },
  };
};
// ── El rey y los oseznos: a las cuatro, con su café ──
const LADO = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Un paseo de `a` a `b` entre dos segundos: por dónde va, cuánto anda y cuántos pasos lleva (`largo`, lo que da en dos). */
const camina = (t, t0, t1, a, b, largo) => { const k = paso(t0, t1, t), l = Math.hypot(b[0] - a[0], b[2] - a[2]); return { p: [mezcla(a[0], b[0], k), null, mezcla(a[2], b[2], k)], anda: entre(t, t0, t0 + 0.25, t1 - 0.3, t1), zanco: (k * l) / largo }; };
const APOYA = { en: [41, 36.5, 20], dedos: [0.02, -0.45, 1], palma: [-0.1, -1, -0.4], polo: [48, 30, 0] }, TAZA = { en: [24, 42, 30], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [42, 28, 4] }, TAZA_BAJA = { en: [33, 32, 28], dedos: [-0.45, 0.05, 0.88], palma: [-0.88, 0, -0.45], polo: [46, 26, 2] };
const OFRECE = { en: [31, 21, 38], dedos: [-0.05, -0.12, 1], palma: [-0.12, 1, 0.1], polo: [48, 30, 6] }, AGARRA = { en: [31, 21, 38], dedos: [-0.35, -0.05, 0.94], palma: [-0.94, 0.05, -0.35], polo: [48, 30, 6] }, HUELE = { en: [26, 43, 31], dedos: [-0.55, 0.12, 0.83], palma: [-0.83, 0, -0.55], polo: [44, 30, 4] };
const rey = (t) => {
  const e = 0.034, T0 = 5.05, yo = { p: [-34, 1.17, 102], ry: 0.1, alto: 3.4 }, N = 2.3, tiene = t >= T0;
  // La patita del osezno se encuentra con la del rey: de ahí sale dónde se para.
  const W = enMundo([-OFRECE.en[0], OFRECE.en[1], OFRECE.en[2]], yo), ry1 = 0.92, L = [6, 0, 31], GRADA = 0.585, SENTADO = 0.42, c = Math.cos(ry1), n = Math.sin(ry1), s = N / 100, SITIO = [W[0] - (L[0] * c + L[2] * n) * s, null, W[2] - (L[2] * c - L[0] * n) * s], alta = (W[1] - GRADA) / s - 5;
  const BANCO = [-35.75, null, 103.62], BANCA = [-32.1, null, 103.46], ELLA = [-31.25, null, 104.9];
  const llega = camina(t, 0.1, 2.1, [-42.6, null, 107.4], [-38.3, null, 105.7], 1.75), va = camina(t, 3.05, 3.95, [-38.3, null, 105.7], SITIO, 1.5), escalon = paso(3.55, 3.9, t), nino = t < 2.6 ? llega : va, asoma = camina(t, 0.3, 2.3, [-26.4, null, 106], ELLA, 1.75);
  const susto = entre(t, 2.15, 2.4, 3, 3.3), pide = paso(3.7, 4.5, t) * (1 - paso(5.2, 5.8, t)), feliz = entre(t, 6.5, 6.7, 7.2, 7.4), sube = paso(7.5, 8.3, t), subeElla = paso(7.7, 8.5, t);
  const TRAE = { en: [15, 40, 29], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [36, 26, 4] }, DA = { en: [L[0], alta, L[2]], dedos: [-0.35, 0.1, 0.93], palma: [-0.93, 0.05, -0.35], polo: [38, 44, 4] };
    const manoFlor = tiene ? postura(postura(AGARRA, HUELE, paso(5.25, 6.1, t)), { ...TAZA_BAJA, en: [30, 33, 27] }, paso(7.1, 8, t)) : postura(postura(APOYA, OFRECE, paso(3.75, 4.55, t)), AGARRA, paso(4.6, 5, t));
  const lejos = paso(2.2, 4, t) * (1 - paso(6.4, 8.2, t)), oye = paso(1.9, 2.6, t) * (1 - paso(8.4, 9.2, t)), mira = paso(5.3, 6, t) * (1 - paso(6.2, 6.6, t)), asiente = entre(t, 6.25, 6.45, 6.55, 6.8), toma = Math.max(1 - paso(1.5, 2.1, t), paso(8.8, 9.6, t));
  return {
    t: 5 + t, p: punto([-33.6, 3.6, 119.4], [-32.9, 3.3, 113.4], lejos), o: punto([-34.1, 3.5, 102], [-34.9, 2.7, 102.6], lejos), fov: 31, horas: ['dia', 'tarde', 0.3], altitud: 1, sinBichos: true,
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5]], borra: [[-37.8, 112, 2.8]], cosas: [{ que: 'tronoR', p: yo.p, r: [0, 0.1, 0], s: e }],
      osos: [
        { quien: 'rey-trono', ...yo, t: 1 + t, fase: 0.0012, da: [[1, { que: 'cafeR' }], ...(tiene ? [[0, { que: 'florR', s: 0.72 }]] : [])], manos: [manoFlor, postura(TAZA_BAJA, TAZA, toma)], pose: { gira: -0.5 * oye * (1 - 0.72 * mira), baja: 0.35 * oye * (1 - mira) + 0.5 * asiente + 0.2 * toma, mece: 0, mira: [-0.4 * mira, 0] } },
        { quien: 'osezno', alto: N, p: sube > 0 ? [mezcla(SITIO[0], BANCO[0], sube), mezcla(GRADA, SENTADO, sube) + 0.5 * Math.sin(Math.PI * sube), mezcla(SITIO[2], BANCO[2], sube)] : [nino.p[0], mezcla(PISO, GRADA, escalon) + 0.22 * Math.sin(Math.PI * escalon), nino.p[2]], ry: mezcla(mezcla(LADO([-42.6, 0, 107.4], [-38.3, 0, 105.7]), ry1, paso(1.9, 2.4, t)), 0.12, paso(7.1, 7.8, t)), t: 3 + t, fase: 0.4, guarda: true, ...(!tiene && { da: [[1, { que: 'florR' }]] }),
          manos: [CAE, tiene ? postura(DA, CAE, paso(5.15, 5.8, t)) : postura(TRAE, DA, pide)], pose: { anda: nino.anda, zanco: nino.zanco, sienta: paso(0.45, 1, sube), baja: 0.5 * susto, cielo: 0.75 * paso(3.6, 4.4, t) * (1 - paso(6.9, 7.4, t)), brinca: feliz ? ((t - 6.5) / 0.5) % 1 * feliz : 0, gira: 0.7 * paso(8.9, 9.5, t), mece: 0 } },
        { quien: 'osezna', alto: N * 0.96, p: subeElla > 0 ? [mezcla(ELLA[0], BANCA[0], subeElla), SENTADO + 0.62 * Math.sin(Math.PI * subeElla), mezcla(ELLA[2], BANCA[2], subeElla)] : asoma.p, ry: mezcla(mezcla(LADO([-26.4, 0, 106], ELLA), -0.95, paso(2, 2.5, t)), -0.02, paso(7.3, 8, t)), t: 2 + t, fase: 0.8, guarda: true,
          pose: { anda: asoma.anda, zanco: asoma.zanco, sienta: paso(0.45, 1, subeElla), baja: 0.3 * entre(t, 2.3, 2.6, 3.1, 3.4), saluda: entre(t, 2.7, 3, 3.6, 4) + 0.9 * entre(t, 6.5, 6.8, 7.3, 7.6), brazo: feliz ? 0 : 1, cielo: 0.4 * paso(3.8, 4.6, t) * (1 - paso(7, 7.6, t)), brinca: feliz ? ((t - 6.6) / 0.5) % 1 * feliz : 0, gira: -0.6 * paso(9, 9.6, t), mece: 0 } },
      ],
    },
  };
};

// ── El hechicero cierra una rasgadura, al atardecer ──
const hechicero = (t) => {
  const e = 0.035, FIN = [-34, null, 105.2], baja = paso(0.7, 2.5, t), pisa = paso(7.7, 8.7, t), flota = 1 - pisa, y = mezcla(mezcla(7.4, 1.15, baja), PISO, pisa) + 0.07 * Math.sin(t * 2.3) * flota * baja;
  const yo = { p: [mezcla(-24.6, FIN[0], baja), y, mezcla(103, FIN[2], baja)], ry: mezcla(mezcla(-1.62, -0.5, paso(1.75, 2.75, t)), 0.1, paso(7, 7.8, t)), alto: 3.5 }, freno = entre(t, 0.6, 0.9, 2, 2.9);
  const ROTA = { p: [-38.1, 0.42, 106], r: [0, 0.12, 0], s: e }, ALTO_R = 130, nace = paso(0.15, 0.75, t), cierra = paso(6.75, 7.5, t);
  // Trece puntadas: cada una clava, tira y sigue.
  const q = tope((t - 3.15) / 3.45) * 13, i = Math.min(12, Math.floor(q)), hecho = (i + paso(0.35, 0.95, q - i)) / 13 * (q >= 13 ? 1 : 1), u = tope(hecho), late = q > 0 && q < 13 ? Math.sin(Math.PI * tope((q - i) / 0.95)) : 0;
  const arma = paso(2.5, 3.1, t) * (1 - paso(6.9, 7.6, t)), sigue = paso(3, 3.4, t) * (1 - paso(6.6, 7.2, t));
  const PLAN = { en: [34, 30, 22], dedos: [0.35, -0.2, 0.9], palma: [-0.3, -0.95, 0], polo: [48, 26, -4] }, COSE = { en: [33, mezcla(34, 66, u) + 3 * late, 31 - 3 * late], dedos: [0.05, 0.6, 0.8], palma: [-0.2, -0.65, 0.65], polo: [47, 28, 2] }, GUIA = { en: [40, 46 + 2 * Math.sin(t * 2.6), 19], dedos: [0.3, 0.9, 0.3], palma: [-0.1, -0.35, 0.95], polo: [50, 30, -4] }, REVERENCIA = { en: [8, 36, 28], dedos: [-0.95, 0.2, 0.1], palma: [0, -0.1, -1], polo: [40, 24, 4] };
  const venia = entre(t, 8.7, 9.05, 9.5, 9.9), m0 = postura(postura(PLAN, COSE, sigue), CAE, paso(7.2, 8, t)), m1 = postura(postura(PLAN, GUIA, arma), CAE, paso(7.2, 8, t));
  const aro = (m, lado, r, f, giro) => ({ que: 'anilloR', con: [r * f, giro, f], p: enMundo([(lado ? 1 : -1) * (m.en[0] + 13), m.en[1] + (lado ? 9 : 13), m.en[2] + (lado ? 12 : 21)], yo), r: [-0.1, yo.ry + (lado ? 0.2 : 0), 0], s: e });
  const cosas = [];
  if (nace > 0.01 && cierra < 0.99) cosas.push({ que: 'costuraR', con: [ALTO_R * mezcla(0.25, 1, nace) , u, nace * (1 + 0.06 * Math.sin(t * 7)), 1 - cierra], ...ROTA });
  if (arma > 0.02) {
    const A = aro(m0, 0, 21, arma, 0.4 + t * 1.5), B = aro(m1, 1, 14, arma, 1.1 - t * 1.9); cosas.push(A, B);
    // La hebra: del círculo a la puntada que toca.
    const h = u * ALTO_R, x = 5 * Math.sin(h * 0.09) + 2.4 * Math.sin(h * 0.23 + 1), P = [ROTA.p[0] + x * e, ROTA.p[1] + h * e, ROTA.p[2] + 0.06], { r, l } = apunta(A.p, P), k = sigue * (q < 13 ? 1 : 0) * arma;
    if (k > 0.02) cosas.push({ que: 'hebraR', con: [l / e, k], p: A.p, r, s: e }, { que: 'destelloR', con: [13 + 15 * late, '#ffc766', 0.9 * k], p: P, s: e });
  }
  const fin = t - 6.75; if (fin > 0 && fin < 0.8) for (let j = 0; j < 9; j++) { const a = j * 0.7, v = (j + 0.5) / 9; cosas.push({ que: 'destelloR', con: [15 * (1 - fin / 0.8), j % 2 ? '#ffd27a' : '#d79bff', 0.9 * (1 - fin / 0.8)], p: [ROTA.p[0] + Math.sin(a * 5) * fin * 1.1, ROTA.p[1] + v * ALTO_R * e + fin * 0.8, ROTA.p[2] + 0.2 + Math.cos(a * 3) * fin * 0.5], s: e }); }
  if (y < 6) cosas.push({ que: 'sombraR', con: [mezcla(40, 28, pisa), 0.5 * paso(6, 1.2, y) * (1 - 0.75 * pisa)], p: [yo.p[0], 0.43, yo.p[2]], s: e });
  // El osezno: iba con su rehilete, se asusta, mira y, al final, va a ver si quedó bien.
  const H0 = [-42.6, null, 107.2], H1 = [-41.1, null, 106.5], H2 = [-42, null, 106.9], H3 = [-39.2, null, 106.5], a = camina(t, 0, 0.75, H0, H1, 1.7), b = camina(t, 0.8, 1.15, H1, H2, 1.1), d = camina(t, 7.7, 8.6, H2, H3, 1.6), h = t < 0.78 ? a : t < 7.6 ? b : d;
  const cerca = paso(2.3, 4, t) * (1 - paso(6.6, 8.2, t));
  return {
    t: 5 + t, p: punto([-37.6, 3.5, 121], [-37.75, 3.3, 119.4], cerca), o: punto([-37.7, 3.5, 105.6], [-37.75, 3.05, 105.6], cerca), fov: 29.5, horas: ['tarde', 'noche', 0.3], altitud: 1, sinBichos: true, faroles: Array(6).fill(1),
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5]], borra: [[-37.8, 112, 2.8]], cosas, lamparas: [[7, ...enMundo([-10, 48, 46], yo), 2.6 + 1.2 * arma]],
      osos: [
        { quien: 'hechicero', ...yo, rx: 0.42 * freno * (1 - paso(1.6, 2.4, t)), t: 1 + t, fase: 0, manos: [m0, postura(m1, REVERENCIA, venia)], pose: { vuela: flota, viento: 0.24 + 1.15 * freno + 0.3 * late * 0.5 + 0.25 * arma - 0.2 * paso(8.4, 9.2, t), mira: [-0.35 * arma, 0], cielo: 0.5 * u * arma, baja: 0.9 * venia + 0.3 * entre(t, 8.4, 8.65, 8.7, 8.9), mece: 0 } },
        { quien: 'osezno', alto: 2.4, p: h.p, ry: t < 7.6 ? mezcla(LADO(H0, H1), 0.85, paso(0.7, 1.1, t)) : mezcla(0.85, 0.35, paso(8.4, 9, t)), t: 3 + t, fase: 0.4, pose: { anda: h.anda, zanco: h.zanco * (t > 0.78 && t < 7.6 ? -1 : 1), cielo: 0.55 * paso(1, 1.6, t) * (1 - paso(7.4, 8, t)), baja: 0.6 * entre(t, 0.75, 0.95, 1.2, 1.5), brinca: t > 8.9 && t < 10.1 ? ((t - 8.9) / 0.6) % 1 : 0, saluda: 0.9 * entre(t, 8.7, 9, 10.4, 10.6), brazo: 0 } },
      ],
    },
  };
};

// ── El mecánico arregla el tren: la chimenea, torcida y echando humo negro ──
const RIEL = 6.5, PARADA = 107.65, CADA = 0.2; // la chimenea, en x -67, justo entre los dos faroles del andén
const maquinaEn = (t) => (t < 2.1 ? PARADA - 1.45 * (2.1 - t) ** 2 : t < 7.6 ? PARADA : PARADA + 0.95 * (t - 7.6) ** 2);
/** Cuánto se tuerce: al frenar cabecea, él la empuja hasta que queda derecha (y se pasa un poquito). */
const torcida = (t) => (t < 3.2 ? 0.44 + 0.05 * Math.sin(t * 7) * (1 - paso(1.8, 2.8, t)) : mezcla(0.44, 0, paso(3.2, 4.2, t)) - 0.05 * entre(t, 4, 4.2, 4.25, 4.5));
const tren = (t) => {
  const e = 0.0175, l = (f) => Array.from({ length: 27 }, (_, i) => f(t - i * CADA)), tira = l(maquinaEn);
  const APRIETA = [4.85, 5.4, 5.95], junto = [-66.36, 15.02 - RIEL + 0.02, 30.56], ry0 = -0.6;
  // Entra volando por la derecha, trabaja detrás de la chimenea (así se le ve la cara) y después baja al andén, por delante de la máquina.
  const ENTRA = [-57.5, 12.6, 28.6], LEJOS = [-63.6, 8.6, 31.6], SUELO = [-65, 7.02, 34.0], k1 = paso(1.5, 2.9, t), k2 = paso(6.5, 7.15, t), k3 = paso(7.05, 7.9, t), alza = 0.03 * Math.sin(t * 3.1) * (1 - k3);
  let p = punto(ENTRA, junto, k1); if (k2 > 0) p = punto(p, LEJOS, k2); if (k3 > 0) p = punto(p, SUELO, k3); p = [p[0], p[1] + alza + 0.5 * Math.sin(Math.PI * k2) * (1 - k3), p[2]];
  const ry = mezcla(mezcla(mezcla(-1.2, ry0, paso(2.2, 3, t)), 0.5, paso(6.5, 7.2, t)), -0.12, paso(7.5, 8.2, t)), yo = { p, ry, alto: 1.75 }, tu = torcida(t), vuela = 1 - paso(7.5, 7.95, t);
  const C = (h) => [-67 + h * Math.sin(tu), 1.9 + RIEL + h * Math.cos(tu), 31.18], loc = (w) => { const d = [(w[0] - p[0]) / e, (w[1] - p[1]) / e, (w[2] - p[2]) / e], c = Math.cos(ry), n = Math.sin(ry); return [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; };
  const giro = APRIETA.reduce((q, s) => q + (paso(s - 0.28, s, t) - paso(s + 0.05, s + 0.27, t)), 0), toca = paso(2.7, 3.15, t) * (1 - paso(6.2, 6.6, t)), llave = paso(4.2, 4.6, t) * (1 - paso(6.1, 6.5, t));
  const a = loc(C(0.93)), b = loc(C(0.36)), EMPUJA = { en: [-(a[0] - 2), a[1] + 1, a[2] - 15], dedos: [-0.1, 0.35, 0.93], palma: [-0.1, -0.93, 0.35], polo: [46, 26, 4] }, LLEVA_L = { en: [31, 26, 20], dedos: [-0.55, 0.05, 0.83], palma: [-0.83, 0, -0.55], polo: [46, 28, 0] }, G = -0.75 + 1.1 * giro, TUERCE = { en: [b[0] + 21 - 7 * giro, b[1] - 10, b[2] - 12 + 5 * giro], dedos: [-0.62, 0.3 * G - 0.2, 0.72], palma: [-0.72, 0.1, -0.62], polo: [48, 22, 0] };
  const cosas = [];
  if (vuela > 0.03) for (const s of [-1, 1]) cosas.push({ que: 'llamaR', con: [(22 + 5 * Math.sin(t * 31 + s)) * vuela, 6 * vuela, vuela], p: enMundo([10.5 * s, -1, -4], yo), s: e }, { que: 'destelloR', con: [20 * vuela, '#6fc4ff', 0.6 * vuela], p: enMundo([10.5 * s, -9, -4], yo), s: e });
  cosas.push({ que: 'destelloR', con: [20, '#a8ecff', 0.55], p: enMundo([0, 34, 24], yo), s: e });
  for (const s of APRIETA) { const u = t - s + 0.05; if (u > -0.1 && u < 0.34) { const f = 1 - tope(Math.abs(u - 0.03) / 0.3), o = C(0.36); cosas.push({ que: 'chispaR', con: [23 * f, '#ff8a1c', 1], p: [o[0] + 0.24, o[1] + 0.04, o[2] + 0.3], s: e }); for (let j = 0; j < 7; j++) { const g = j * 0.9 + s, v = Math.max(0, u); cosas.push({ que: 'chispaR', con: [5.5 * f, j % 2 ? '#ffb32e' : '#ff7a12', 1], p: [o[0] + 0.18 + Math.cos(g) * v * 1.7, o[1] + Math.sin(g) * v * 1.5 + 0.35 * v - 3.2 * v * v, o[2] + 0.3 + 0.4 * v], s: e }); } } }
  // Negro mientras está torcida; en cuanto queda, una bocanada grande y ya sale blanco.
  const pita = entre(t, 6.25, 6.4, 6.9, 7.3), brio = (x) => Math.max(0.75 * (1 - paso(1.4, 2.2, x)), 0.15, 1.05 * entre(x, 6.2, 6.35, 6.8, 7.2), paso(7.6, 8.6, x)), gris = (x) => mezcla(0.3, 1, paso(5.95, 6.25, x));
  const J = [-69.35, 7, 32.95], lejos = Math.max(1 - paso(1.4, 3, t), paso(6.5, 8.2, t));
  return {
    t: 5 + t, p: punto([-66.5, 9.7, 39.6], [-66.9, 9.6, 43.4], lejos), o: punto([-66.7, 8.95, 31.2], [-66.8, 8.75, 31.4], lejos), fov: 31, horas: ['dia'], altitud: 1, sinBichos: true, tren: { s: tira, cada: CADA, tumba: l(torcida), brio: l(brio), gris: l(gris) },
    reparto: {
      sin: 'todos', cosas,
      osos: [
        { quien: 'armadura', ...yo, rx: 0.35 * entre(t, 1.5, 1.8, 2.3, 2.9), t: 1 + t, fase: 0, da: [[1, { que: 'llaveR' }]], manos: [postura(CAE, EMPUJA, toca), postura(LLEVA_L, TUERCE, llave)], pose: { vuela, saluda: 0, baja: 0.3 * llave + 0.35 * entre(t, 7.75, 7.95, 8, 8.3), cielo: 0.2 * entre(t, 6.2, 6.4, 6.8, 7.2), gira: 0, mece: 0.7 * entre(t, 3.2, 3.4, 4, 4.3) * Math.sin(t * 20) * 0.3 } },
        { quien: 'maquinista', alto: 1.5, p: J, ry: mezcla(1.0, 0.35, paso(7.8, 8.5, t)), t: 2 + t, fase: 0.6, pose: { cielo: 0.45 * paso(1.6, 2.4, t) * (1 - paso(7.6, 8.2, t)), baja: 0.4 * entre(t, 0.8, 1.2, 1.5, 1.8), brinca: t > 6.4 && t < 7.6 ? ((t - 6.4) / 0.6) % 1 : 0, saluda: Math.max(0.95 * entre(t, 6.35, 6.6, 7.4, 7.7), paso(8.1, 8.5, t)), brazo: t < 7.75 ? 0 : 1 } },
      ],
    },
  };
};
export const CLIPS = { faroles: { dura: 8.6, foto: faroles }, tormenta: { dura: 7, foto: tormenta }, estira: { dura: 6.2, foto: estira }, rey: { dura: 10.4, foto: rey }, hechicero: { dura: 10.6, foto: hechicero }, tren: { dura: 10.6, foto: tren } };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { dura, foto, vestido = 'g-remendado' } = CLIPS[cual], va = resolve(carpeta, cual), solo = process.env.CUADROS?.split(',').map(Number), n = Math.round(dura * FPS), nom = (i) => String(i).padStart(4, '0');
  await mkdir(va, { recursive: true });
  const faltan = Array.from({ length: n }, (_, i) => i).filter((i) => (solo ? solo.includes(i) : process.env.OTRA || !existsSync(join(va, `${nom(i)}.png`)))).map((i) => ({ nombre: nom(i), an: AN, al: (AN * 9) / 16, dia: {}, foto: foto(i / FPS) }));
  const hilos = Math.min(4, faltan.length), tandas = Array.from({ length: hilos }, (_, h) => faltan.slice(Math.floor((h * faltan.length) / hilos), Math.floor(((h + 1) * faltan.length) / hilos)));
  await Promise.all(tandas.map(async (l, h) => { const f = join(va, `lista-${h}.json`); await writeFile(f, JSON.stringify(l)); await new Promise((r) => { spawn('node', [join(aqui, 'remendado-osos.mjs'), 'postales', vestido, f, va], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', (c) => { if (c) console.error('no salió', f, c); r(); }); }); }));
  if (!solo) await new Promise((r) => { spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(va, '%04d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', resolve(carpeta, `ro-${cual}.mp4`)], { stdio: 'inherit' }).on('exit', r); });
  console.log(`${cual}: ${faltan.length} cuadros`);
}
