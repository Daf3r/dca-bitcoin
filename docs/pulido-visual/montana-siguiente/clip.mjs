// Un clip corto del valle: `node clip.mjs <vecina|viaje> <carpeta> [cuadros de cada proceso]` retrata cada cuadro con `bocetos.mjs` (cuatro procesos a la
// vez) y deja `<carpeta>/<toma>/0000.png…`; después, `bash clip.sh <carpeta>` los une. `CUADROS=0,30,60` hace solo esos, para mirarlos antes.
// Nada se guarda ni se mueve por su cuenta: dónde está cada quien sale del segundo que toca, igual que en la app.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , cual, carpeta, porVez = '20'] = process.argv, FPS = 24;
const { build } = await import(join(aqui, '../../../valle3d/node_modules/esbuild/lib/main.js'));
const { outputFiles } = await build({ stdin: { contents: "export { TOMA } from './gestos.js'; export { paseo, gira } from './camina.js';", resolveDir: join(aqui, '../../../valle3d/fuente') }, write: false, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { TOMA, paseo, gira } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const tope = (x) => Math.min(1, Math.max(0, x)), paso = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, punto = (a, b, k) => a.map((n, i) => mezcla(n, b[i], k));
/** Una mano que hace `n` a medias, de 0 a 1. */
const mano = (n, k) => ({ capas: [[TOMA[n], k]] });
/** Quien camina: por esos puntos, desde el segundo `t0`; al llegar gira hacia `mira` y hace `luego`. */
const camina = ({ puntos, alto, t0 = 0, mira, y = null }) => {
  const via = paseo(puntos, 0.69 * alto), largo = 2 * (alto / 3.55) * 0.92;
  return (t, luego = {}) => {
    const u = t - t0, [x, z, r, d, brio] = via.en(u), k = paso(via.dura - 0.25, via.dura + 0.75, u), vuelta = Math.sin(Math.PI * k);
    return { p: [x, y, z], ry: gira(r, mira, k), pose: { anda: Math.max(brio, 0.4 * vuelta), zanco: d / largo + 0.6 * k, ...luego }, llego: via.dura };
  };
};
const HELADERA = camina({ puntos: [[-78.6, 106.2], [-75, 105.5], [-71, 105], [-66.6, 105.4]], alto: 3.45, t0: -0.6, mira: 0.05 });
const TU = camina({ puntos: [[-90.4, 104.4], [-86, 104.9], [-81.6, 105.2]], alto: 3.8, t0: -0.4, mira: 0.5 });
const SIN = ['musico', 'abuela', 'panadera', 'globero', 'maestra', 'osezno', 'osezna', 'cartero', 'tu'];
/** Cada toma: con qué vestido, cuántos segundos y qué se ve en el segundo `t`. */
const CLIPS = {
  vecina: [{
    nombre: 'llega', vestido: 'vecina-llega', dura: 8.4,
    foto(t) {
      const h = HELADERA(t), sal = paso(5.7, 6.4, t), flor = paso(0.9, 1.6, t) * (1 - paso(3.8, 4.5, t)), noche = paso(1.4, 5.8, t);
      return {
        t: 4 + 0.8 * t, p: punto([-62.6, 8.4, 127], [-63.2, 7.8, 125], paso(0, 8.4, t)), o: punto([-72.8, 4.6, 98], [-71.8, 4.5, 98], paso(0, 8.4, t)), fov: 35, horas: ['dia', 'noche', noche], altitud: 0.7,
        reparto: {
          sin: ['tu', 'cartero'], quita: [[-27.5, 112, 4]], firmes: true, lamparas: [[0, -71.5, 4.4, 101.4, 7.5], [28, 0, -99, 0, 1]],
          cosas: [{ que: 'barrio', con: [['floristeria', -83, 90.5], ['heladeria', -71.5, 97.5], ['costura', -64.5, 55.5], ['familia', -31.5, 55]], p: [0, 0, 0] }],
          osos: [
            { quien: 'heladera', alto: 3.45, p: h.p, ry: h.ry, t: 1 + t, da: [[0, { que: 'valija' }]], manos: [TOMA.maleta, null], pose: { ...h.pose, saluda: sal, brazo: 1, cielo: 0.1 * sal, mece: 0.35 * Math.sin(t * 1.7) * sal } },
            { quien: 'florista', alto: 3.4, p: [-85.6, null, 98.2], ry: 0.55, t: 3 + t, pose: { gira: 0.35 * flor, saluda: flor, brazo: -1, mece: 0.3 * Math.sin(t * 1.3) } },
          ],
        },
      };
    },
  }],
  viaje: [{
    nombre: 'a-cumbre', vestido: 'vecinos', dura: 3.2,
    foto(t) {
      const v = paso(0.3, 1.2, t), s = paso(0.7, 1.6, t);
      return {
        t: 5 + t, arriba: 1, horas: ['dia'], altitud: 1,
        reparto: {
          sin: ['guia', 'camisita', 'chiquitin', 'tu'],
          osos: [
            { quien: 'guia', alto: 6.7, p: [24.35, 42.47, 12.96], ry: -0.42, t: 1 + t, pose: { gira: mezcla(0.3, 0.72, v), mece: 0.25 * Math.sin(t * 1.5) }, manos: [null, mano('senala', s)] },
            { quien: 'camisita', alto: 5.4, p: [18.8, 42.47, 11.2], ry: 0.5, t: 2 + t, pose: { gira: mezcla(0.05, 0.55, paso(0.9, 1.8, t)), mece: 0.3 * Math.sin(t * 1.9), cielo: 0.1 * s } },
            { quien: 'chiquitin', alto: 4.5, p: [25.3, 42.47, 8.9], ry: -0.3, t: 3 + t, pose: { gira: mezcla(0.35, 0.75, paso(1.1, 1.9, t)), mece: 0.4 * Math.sin(t * 2.3) } },
          ],
        },
      };
    },
  }, {
    nombre: 'b-anden', vestido: 'vecinos', dura: 3.2,
    foto(t) {
      const k = tope(t / 3), llega = 2.74 - 1.5 * (1 - k) ** 2, o = (n, i) => ({ mece: 0.35 * Math.sin(t * (1.6 + i * 0.3) + i), saluda: paso(n, n + 0.6, t) * (1 - paso(n + 1.9, n + 2.5, t)), brazo: -1 });
      return {
        t: llega, p: punto([-66.6, 9.9, 45.4], [-66.6, 9.7, 44.3], paso(0, 3.4, t)), o: [-66.9, 8.4, 31], fov: 30, horas: ['dia'], altitud: 1,
        reparto: {
          sin: ['tu'], cosas: [{ que: 'valija', p: [-65.73, 7.0, 33.63], s: 0.017 }],
          osos: [['camisita', 1.42, [-68.86, 7.0, 34.33], 0.12, 0.5], ['guia', 1.5, [-67.46, 7.0, 34.19], 0.05, 9], ['chiquitin', 1.0, [-66.28, 7.0, 34.45], 0, 1.0], ['caminante', 1.62, [-64.96, 7.0, 34.11], -0.08, 0.2]].map(([quien, alto, p, ry, n], i) => ({ quien, alto, p, ry, t: 1 + i + t, pose: o(n, i) })),
        },
      };
    },
  }, {
    nombre: 'c-puente', vestido: 'vecinos', dura: 3.2,
    foto: (t) => ({ t: 60.2 + t, p: punto([-109, 12.4, 60], [-106, 12, 58], t / 3.2), o: punto([-87, 8.8, 31], [-83, 8.8, 31], t / 3.2), fov: 35, horas: ['dia'], altitud: 1, reparto: { sin: ['tu'] } }),
  }, {
    nombre: 'd-llegada', vestido: 'pinar-dia1', dura: 3.6,
    foto(t) {
      const y = TU(t), s = paso(2.5, 3.1, t), v = paso(0.4, 1, t);
      return {
        t: 2.74 + t, p: punto([-64, 5.6, 130], [-65, 5.6, 127.4], paso(0, 3.8, t)), o: [-77.3, 8.6, 70], fov: 38, horas: ['amanecer'], altitud: 0,
        reparto: {
          sin: SIN,
          osos: [
            { quien: 'caminante', alto: 3.8, p: y.p, ry: y.ry, t: 1 + t, pose: { ...y.pose, saluda: s, brazo: -1 } },
            { quien: 'guia', alto: 3.6, p: [-76.6, null, 105.4], ry: 0.45, t: 2 + t, pose: { gira: 0.3 * v, mece: 0.3 * Math.sin(t * 1.5) } },
            { quien: 'camisita', alto: 3.4, p: [-72.8, null, 106.2], ry: 0.4, t: 3 + t, pose: { saluda: paso(1, 1.6, t), brazo: 1, mece: 0.3 * Math.sin(t * 1.9) } },
            { quien: 'chiquitin', alto: 2.4, p: [-69.6, null, 107], ry: 0.35, t: 4 + t, pose: { mece: 0.4 * Math.sin(t * 2.3), gira: 0.35 * v } },
            { quien: 'guardabosques', alto: 3.6, p: [-62.6, null, 104.6], ry: -0.35, t: 5 + t, pose: { gira: -0.3 * v, baja: 0.25 * paso(0.8, 1.3, t) * (1 - paso(1.8, 2.3, t)) } },
            { quien: 'talladora', alto: 3.4, p: [-58.8, null, 105.6], ry: -0.45, t: 6 + t, pose: { gira: -0.2 * v, mece: 0.3 * Math.sin(t * 1.7) } },
          ],
        },
      };
    },
  }],
};
const ANCHO = Number(process.env.ANCHO ?? 960); // 1600 para sacar un cuadro como foto
const solo = process.env.CUADROS?.split(',').map(Number), trabajos = [];
for (const { nombre, vestido, dura, foto } of CLIPS[cual]) {
  if (process.env.CUAL && process.env.CUAL !== nombre) continue;
  const va = join(carpeta, nombre), n = Math.round(dura * FPS), hechas = Array.from({ length: n }, (_, i) => i).filter((i) => (solo ? solo.includes(i) : !existsSync(join(va, `${String(i).padStart(4, '0')}.png`)))).map((i) => ({ nombre: String(i).padStart(4, '0'), an: ANCHO, al: ANCHO * 9 / 16, dia: {}, foto: foto(i / FPS) }));
  await mkdir(va, { recursive: true });
  for (let i = 0; i < hechas.length; i += Number(porVez)) { const f = join(va, `lista-${hechas[i].nombre}.json`); await writeFile(f, JSON.stringify(hechas.slice(i, i + Number(porVez)))); trabajos.push([vestido, f, va]); }
}
const uno = async () => { for (let j = trabajos.shift(); j; j = trabajos.shift()) await new Promise((r) => { spawn('node', [join(aqui, 'bocetos.mjs'), 'postales', ...j], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', (c) => { if (c) console.error('no salió', j[1], c); r(); }); }); };
await Promise.all([uno(), uno(), uno(), uno()]);
console.log(`${cual}: listo`);
