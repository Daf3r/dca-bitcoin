// (669) Los diez del mundo remendado dejan medio metro libre al caminar: contra los demás osos (con sus manos, lo que llevan y la capa) y contra los muebles, en sus ratos y en
// todas las fechas en que salen. Lo mide valle3d/holgura.mjs, sin navegador; necesita npm ci --prefix valle3d.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../valle3d', import.meta.url)), PARTES = 3;
const una = (/** @type {number} */ i) => new Promise((sale) => {
  const p = spawn(process.execPath, ['holgura.mjs', `${i}/${PARTES}`], { cwd: raiz, env: { ...process.env, MUNDO: 'remiendo' } }); let dice = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { dice += d; });
  p.on('close', (n) => sale({ n, dice }));
});
const van = /** @type {{ n: number, dice: string }[]} */ (await Promise.all(Array.from({ length: PARTES }, (_, i) => una(i + 1)))), mal = van.filter((v) => v.n);
console.log((mal.length ? mal : van).map((v) => v.dice.trim()).join('\n'));
if (mal.length) process.exit(1);
console.log('OK');
