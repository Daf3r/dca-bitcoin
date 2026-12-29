import { readFileSync, existsSync } from 'node:fs';
const T = process.argv[2];
const { VESTIDOS, HECHOS } = await import(`${T}/mundo/vestidos.mjs`);
const M = VESTIDOS.tortuga; console.log('bloques', HECHOS.join(' ')); console.log('archivos', Object.keys(M).length, Object.keys(M).join(' '));
for (const a of ['boceto/valle3d/fuente', 'arbol-main/valle3d/fuente', 'arbol-codex/valle3d/fuente']) {
  let bien = 0, mal = 0; const por = {};
  for (const [f, l] of Object.entries(M)) { const p = `${T}/${a}/${f}`; if (!existsSync(p)) { por[f] = 'NO EXISTE'; mal += l.length; continue; } let t = readFileSync(p, 'utf8');
    for (const c of l) { try { if (typeof c === 'function') { t = c(t); bien++; } else { const hay = c[0] instanceof RegExp ? c[0].test(t) : t.includes(c[0]); if (!hay) throw new Error(String(c[0]).slice(0, 70)); t = t.replace(c[0], typeof c[1] === 'string' && typeof c[0] === 'string' ? () => c[1] : c[1]); bien++; } } catch (e) { mal++; (por[f] ??= []).push(e.message.slice(0, 90)); } } }
  console.log(`\n== ${a}: ${bien} encajan, ${mal} no`); for (const [f, x] of Object.entries(por)) console.log('  ', f, Array.isArray(x) ? x.length : x);
}
