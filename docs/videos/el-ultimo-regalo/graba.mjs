// node graba.mjs carpeta 1080x1920 parte de  → los cuadros que falten, a 24 por segundo
import { writeFile, mkdir, readdir } from 'node:fs/promises';
import { abre } from './abre.mjs';
const [, , dir, tam, i, n, solo] = process.argv, [w, h] = tam.split('x').map(Number), FPS = 24;
await mkdir(dir, { recursive: true });
const hay = new Set(await readdir(dir)), { b, p } = await abre(w, h);
const planos = await p.evaluate(() => window.PLANOS), T = planos.at(-1).a, N = Math.round(T * FPS), l = [];
for (let k = 0; k < N; k++) if ((k >> 3) % n === Number(i)) { const t = k / FPS; if (solo && !solo.split(',').includes(planos.find((q) => t < q.a).nombre)) continue; if (solo || !hay.has(`${String(k).padStart(5, '0')}.jpg`)) l.push(k); }
const a = Date.now();
for (const [j, k] of l.entries()) { const u = await p.evaluate((t) => window.cuadro(t), k / FPS); await writeFile(`${dir}/${String(k).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); if (j % 40 === 39) console.log(j + 1, '/', l.length, ((Date.now() - a) / (j + 1)).toFixed(0), 'ms'); }
await b.close(); console.log('listo', l.length);
