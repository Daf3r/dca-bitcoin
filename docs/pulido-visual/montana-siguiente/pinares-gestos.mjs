// El oficio de cada habitante de los pinares, en una tira de cuadros: `node pinares-gestos.mjs <carpeta> [quien …]`. Diez cuadros por quien, del segundo en que empieza su gesto al que termina, vistos de frente en la plaza.
// Los gestos están en montes/pinares-oficios.js. La tira se arma con `python3 - ` o se miran los cuadros sueltos: <quien>-0.png … <quien>-9.png. PASO=0.1 los hace más seguidos, para ver si algo brinca.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [carpeta = '/tmp/gestos', ...pide] = process.argv.slice(2);
/** Desde qué segundo y cuánto dura lo que hace cada quien. */
export const HACEN = { farolera: [2.6, 5.2], pinonero: [1.2, 6.6], porteador: [3.6, 4.6], puentera: [2, 10.4], arrocero: [2.6, 4.4], tetera: [1.4, 9.4], papelera: [0.8, 9], carpintera: [2.6, 4.8], tamborero: [1.2, 5.6], papalote: [0, 9] };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(resolve(carpeta), { recursive: true });
  const p = [-24, null, 107], l = (pide.length ? pide : Object.keys(HACEN)).flatMap((quien) => Array.from({ length: 10 }, (_, i) => {
    const [de, dura] = HACEN[quien], paso = process.env.PASO ? Number(process.env.PASO) : dura / 9;
    return { nombre: `${quien}-${i}`, an: 300, al: 340, dia: {}, foto: { t: 5, horas: ['dia'], altitud: 1, sinBichos: true, p: [p[0], 2.6, p[2] + 9], o: [p[0], 1.75, p[2]], fov: 25, cerca: 1, reparto: { sin: 'todos', osos: [{ quien, p, ry: Number(process.env.RY ?? 0.35), alto: quien === 'papalote' ? 2.5 : 3.3, fase: 0, t: de + i * paso }] } } };
  }));
  await writeFile(join(carpeta, 'tomas.json'), JSON.stringify(l));
  const h = spawn(process.execPath, [join(aqui, 'bocetos.mjs'), 'postales', 'm-pinares-b', join(carpeta, 'tomas.json'), carpeta], { stdio: 'inherit' });
  process.exit(await new Promise((s) => h.on('close', s)));
}
