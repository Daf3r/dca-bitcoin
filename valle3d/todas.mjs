// (656) Todas las fotos de un mapa, de una vez: `MUNDO=reino node todas.mjs <carpeta> [--de tomas,libro…] [--a-la-vez 2]` saca los PNG de cada lista con su
// herramienta; el revelado es aparte: `MUNDO=reino python3 todas.py <carpeta>`, que guarda en app/static/<mundo>/ solo lo que de verdad cambia. Se miran una por una.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , carpeta, ...mas] = process.argv;
const lee = (k, si) => { const i = mas.indexOf(k); return i < 0 ? si : mas[i + 1]; };
const solo = lee('--de')?.split(','), ALA_VEZ = Number(lee('--a-la-vez', 2)), DE = resolve(carpeta);
await mkdir(DE, { recursive: true });
const TAREAS = {};
const con = (guion, nombres) => { for (const n of nombres.split(' ')) TAREAS[n] = [guion, join(aqui, `${n}.json`), DE]; };
con('postales.mjs', 'tomas orilla fondos fauna bosques meses fechas firmas galeria espera fija gato vistas casas casitas porton arranque libro red-tomas');
for (const n of ['orilla', 'fauna']) if (existsSync(join(aqui, `${n}-${process.env.MUNDO}.json`))) con('postales.mjs', `${n}-${process.env.MUNDO}`); // (692, 852) los lugares y los animales que solo tiene ese mapa
con('retratos.mjs', 'barra bodega bordes caja cartero companeros correo cuartos cumbre farolitos galeria-objetos graficos icono luna marea ositos pesca piezas pinos recuerdos red-piezas red reloj ropas sala sellos stickers taller');
// (el faro y el molino de hoy están en la orilla, y salen de `orilla.json`: aquí, solo los otros cuatro, o se pisarían)
const HORAS = 'amanecer,dia,atardecer,noche', DE_ANTES = 'tren,cristal,nido,cabina';
TAREAS.lugares = ['lugares.mjs', DE, HORAS, DE_ANTES];
TAREAS['lugares-navidad'] = ['lugares.mjs', DE, HORAS, DE_ANTES, { NAVIDAD: '1' }];
TAREAS.visita = ['lugares.mjs', DE, HORAS, DE_ANTES, { VISITA: '1' }];
for (const h of ['dia', 'noche']) TAREAS[`visita-${h}`] = ['lugares.mjs', DE, { VISITA: '1', HORA: h }]; // las del libro de firmas
TAREAS.vivas = ['vivas.mjs', DE];
TAREAS.medallas = ['medallas.mjs', DE];
TAREAS.cerros = ['cerros.mjs', DE];
TAREAS.letrero = ['letrero.mjs', DE]; // el de la tele sin 3D (686)
TAREAS['letrero-prado'] = ['letrero-prado.mjs', DE]; // el de la portada (698)
for (const n of ['cumbres', 'pueblo']) TAREAS[n] = async () => { const r = join(DE, `${n}.json`); await writeFile(r, spawnSync('node', [join(aqui, `${n}.mjs`), ...(n === 'pueblo' ? ['tomas'] : [])], { maxBuffer: 1e9 }).stdout); return ['postales.mjs', r, DE]; };
TAREAS.equipo = async () => { const r = join(DE, 'equipo.json'); await writeFile(r, spawnSync('node', [join(aqui, 'equipo.mjs')], { maxBuffer: 1e9 }).stdout); return ['retratos.mjs', r, DE]; }; // «Tú», vestido de su mapa (691)
const cola = Object.keys(TAREAS).filter((k) => !solo || solo.includes(k));
async function trabaja() {
  for (let k = cola.shift(); k; k = cola.shift()) {
    const t = typeof TAREAS[k] === 'function' ? await TAREAS[k]() : TAREAS[k], env = typeof t.at(-1) === 'object' ? t.at(-1) : {}, desde = Date.now();
    const mal = await new Promise((ya) => { spawn('node', [join(aqui, t[0]), ...t.slice(1).filter((x) => typeof x === 'string')], { env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] }).on('close', ya); });
    console.log(`${mal ? '✗' : '✓'} ${k} · ${Math.round((Date.now() - desde) / 1000)} s`);
  }
}
await Promise.all(Array.from({ length: ALA_VEZ }, trabaja));
