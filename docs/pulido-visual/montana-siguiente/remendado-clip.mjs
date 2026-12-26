// Los clips de la gente del mundo remendado, en la plaza: `node remendado-clip.mjs <faroles|tormenta|estira…> <carpeta>` deja `<carpeta>/<clip>/0000.png…` y lo une en `<carpeta>/ro-<clip>.mp4`.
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
const RECIBE = { en: [12, 41, 37], dedos: [-0.15, 0.1, 1], palma: [-0.1, 1, -0.05], polo: [38, 24, 8] }, ESPERA = { en: [13, 34, 28], dedos: [-0.3, -0.1, 0.9], palma: [-0.6, 0.6, 0], polo: [38, 24, 4] }, SOSTIENE = { en: [24, 40, 30], dedos: [0, 0.05, 1], palma: [0, 1, 0], polo: [38, 24, 6] };
const aMedidas = (w, { p, ry, alto }) => { const s = alto / 100, d = [(w[0] - p[0]) / s, (w[1] - PISO) / s, (w[2] - p[2]) / s], c = Math.cos(ry), n = Math.sin(ry); return [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; };
const estira = (t) => {
  const e = 0.035, x = -36.4, va = paso(0.7, 2.6, t), viene = paso(3.25, 4.9, t), k = va * (1 - viene), yo = { p: [x - 118 * e, null, 105], ry: 0.3, alto: 3.5 }, ella = { p: [x + 118 * e, null, 105], ry: -0.95, alto: 3.5 }, tiene = t >= 2.9, pide = paso(1.6, 2.4, t), suyo = paso(3.3, 3.9, t);
  // La patita de él acaba justo encima de las de ella, con los dedos hacia ella: el pan queda atravesado, como se recibe.
  const PAN = [0, 51, 41], dy = ella.ry - yo.ry, dedos = [-Math.sin(dy), -0.03, -Math.cos(dy)], en = aMedidas(enMundo(PAN, ella), yo).map((n, i) => n - 4.6 * dedos[i] - (i === 1 ? 5.8 : 0)), via = [[42, 54, 20], [66, 94, 32], [106, 101, 48], suma(suma(en, por(dedos, -30)), [0, 24, 4])], MIO = { ...RECIBE, en: [12, 36, 32] };
  return {
    t: 5 + t, p: [-36.4, 3.9, 121], o: [-36.4, 2.5, 105], fov: 29, horas: ['dia'], altitud: 1,
    reparto: {
      sin: 'todos', quita: [[-29, 111, 5.5]], borra: [[-37.8, 112, 2.8]],
      osos: [
        { quien: 'inventor', ...yo, t: 1 + t, fase: 0, ...(!tiene && { da: [[1, { que: 'panR', p: [0, 1, 0] }]] }), manos: [CAE, tiene ? postura(SOSTIENE, CAE, paso(4.5, 5.2, t)) : SOSTIENE], pose: { alarga: { lado: 1, k, firme: 1, en, via, dedos, palma: [0, 1, 0] }, gira: 0.3 * paso(0.1, 0.6, t) * (1 - paso(5, 5.6, t)), mira: [0.6, 0.1], brinca: 0, saluda: 0, mece: 0.2 * Math.sin(t * 1.7) } },
        { quien: 'abuela', ...ella, t: 1 + t, fase: 0.3, guarda: true, ...(tiene && { junto: [{ que: 'panR', p: punto(PAN, [0, 46, 36], suyo) }] }), manos: Array(2).fill(tiene ? postura(RECIBE, MIO, suyo) : postura(ESPERA, RECIBE, pide)), pose: { mira: [-0.2, 0.1], baja: 0.4 * entre(t, 3.3, 3.8, 4.4, 5), mece: 0 } },
        { quien: 'osezno', alto: 2.2, p: [x, null, 105.4], ry: 0, t: 3 + t, fase: 0.4, guarda: true, pose: { gira: mezcla(-0.75, 0.75, paso(1.1, 2.7, t) * (1 - paso(3.5, 4.6, t))), cielo: 0.9 * entre(t, 0.9, 1.6, 4.2, 5), brinca: 0.8 * entre(t, 4.9, 5.1, 5.6, 6) } },
      ],
    },
  };
};
export const CLIPS = { faroles: { dura: 8.6, foto: faroles }, tormenta: { dura: 7, foto: tormenta }, estira: { dura: 6.2, foto: estira } };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { dura, foto, vestido = 'g-remendado' } = CLIPS[cual], va = resolve(carpeta, cual), solo = process.env.CUADROS?.split(',').map(Number), n = Math.round(dura * FPS), nom = (i) => String(i).padStart(4, '0');
  await mkdir(va, { recursive: true });
  const faltan = Array.from({ length: n }, (_, i) => i).filter((i) => (solo ? solo.includes(i) : process.env.OTRA || !existsSync(join(va, `${nom(i)}.png`)))).map((i) => ({ nombre: nom(i), an: AN, al: (AN * 9) / 16, dia: {}, foto: foto(i / FPS) }));
  const hilos = Math.min(4, faltan.length), tandas = Array.from({ length: hilos }, (_, h) => faltan.slice(Math.floor((h * faltan.length) / hilos), Math.floor(((h + 1) * faltan.length) / hilos)));
  await Promise.all(tandas.map(async (l, h) => { const f = join(va, `lista-${h}.json`); await writeFile(f, JSON.stringify(l)); await new Promise((r) => { spawn('node', [join(aqui, 'remendado-osos.mjs'), 'postales', vestido, f, va], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', (c) => { if (c) console.error('no salió', f, c); r(); }); }); }));
  if (!solo) await new Promise((r) => { spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(va, '%04d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', resolve(carpeta, `ro-${cual}.mp4`)], { stdio: 'inherit' }).on('exit', r); });
  console.log(`${cual}: ${faltan.length} cuadros`);
}
