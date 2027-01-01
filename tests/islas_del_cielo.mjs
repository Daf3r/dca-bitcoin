// 901 · Las islas del cielo, por dentro: lo que sus tres comprobaciones miran de cerca (valle3d/fuente/islas/): los útiles y las manos de la tripulación, las tres
// visitas, el archivo de la orilla, que llega de una vez, y la cámara de cada rincón. Se corren a la vez, con los mismos módulos que arma el mapa.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../valle3d', import.meta.url));
const corre = (/** @type {string} */ n) => new Promise((ya) => {
  const h = spawn('node', [`fuente/islas/${n}.mjs`], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  let dice = '';
  for (const s of [h.stdout, h.stderr]) s.on('data', (d) => { dice += d; });
  h.on('close', (codigo) => ya({ n, codigo, dice }));
});
const l = await Promise.all(['comprobar', 'comprobar-ratos', 'comprobar-encuadre', 'comprobar-visita'].map(corre));
for (const { n, codigo, dice } of l) assert.equal(codigo, 0, `${n}:\n${dice.slice(-1500)}`);
console.log(`901 · Las islas por dentro: ${l.map((r) => r.dice.trim().split('\n').length).reduce((a, b) => a + b, 0)} comprobaciones de sus manos, sus útiles y sus cámaras.`);
