// El día de los diez contra el calendario de verdad: `node remendado-turnos.mjs [AAAA-MM-DD …]`. Ejecuta el `ratoMundo` que está escrito en remendado-guion.md con el
// cielo.js y el fechas-3d.js de la app, media hora por media hora, del 1 de diciembre de 2026 al 31 de diciembre de 2027. Dice qué toca en los días que se le pidan, cuántos
// días sale cada rato, si alguno cambia a una hora que la app no mira, y lo más que falta alguien seguido. Es la semilla de tests/los_diez.mjs.
// APP=<carpeta>, otra copia de app/static (la de `main`, si esta rama va atrasada). No mira el ánimo del precio, las metas ni los cumpleaños: esos días hay menos ratos.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { RATOS } from './remendado-dia.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), APP = resolve(process.env.APP ?? join(aqui, '../../../app/static')), lee = (f) => readFileSync(f, 'utf8');
const { momentoEn } = await import(pathToFileURL(join(APP, 'fechas-3d.js')).href);
const ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(lee(join(APP, 'cielo.js')), ctx);
const C = ctx.libroCielo, md = lee(join(aqui, 'remendado-guion.md')), i = md.indexOf('const DE_DIARIO'), NUEVOS = ['primercafe', 'ciencias', 'travesura', 'paso', 'torres', 'poda', 'trono', 'rasgadura', 'faroles', 'martillo', 'trueno'];
const ratoMundo = new Function('MOMENTO_MUNDO', `${md.slice(i, md.indexOf('```', i)).replace('export function', 'function')}; return ratoMundo;`)(Object.fromEntries(NUEVOS.map((k) => [k, k])));
/** Los días callados, como dia-3d.js: galaDelDia. */
const gala = (f) => { const d = Math.round((Date.parse(`${C.pascua(+f.slice(0, 4))}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5); return d === 2 || d === 3 ? 'calla' : /-11-0[12]$/.test(f) ? 'difuntos' : ''; };
const epoca = (f) => f.slice(5) >= '12-01' || f.slice(5) <= '01-06', en = (f, h) => { const turno = momentoEn(C, f, h); return [turno, ratoMundo({ turno, hora: h, hoy: f, escuela: C.escuela(f), navidad: epoca(f), gala: gala(f) })]; };
const DIAS = Array.from({ length: 396 }, (_, k) => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10)), hora = (h) => `${Math.floor(h)}:${String((h % 1) * 60).padStart(2, '0')}`;
/** Lo que pasa en un día: [hora, nombre, si es de este mundo]. Lo de hoy va entre paréntesis. */
const dia = (f) => { const l = []; for (let h = 4.5; h < 22; h += 0.25) { const [t, r] = en(f, h), n = r || `(${t})`; if (l.at(-1)?.[1] !== n) l.push([h, n, r]); } return l; };
for (const f of process.argv.slice(2)) console.log(`${f}, ${new Date(`${f}T12:00Z`).toLocaleDateString('es', { weekday: 'long', timeZone: 'UTC' })}${C.escuela(f) ? '' : ', sin escuela'}\n  ${dia(f).map(([h, n]) => `${hora(h)} ${n}`).join(' · ')}`);

const OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'], ES = { primercafe: 'cafe', torres: 'cartas', trueno: 'lluvia' }, EN_CASA = { siesta: ['maestra'], lluvia: ['musico'] };
const faltan = (r, nav) => { const q = RATOS.find((x) => x.id === (ES[r] ?? r)); return q ? OCHO.filter((o) => (((q.sin ?? []).includes(o) || EN_CASA[q.id]?.includes(o)) && !q.osos.some((x) => x.quien === o) && !(q.martillo && o === 'osezno')) || (nav && r === 'rasgadura' && o === 'cartero')) : []; };
let mal = 0, peor = 0; const veces = {}, van = Object.fromEntries(OCHO.map((o) => [o, 0]));
for (const f of DIAS) {
  const l = dia(f); for (const r of new Set(l.map((x) => x[2]))) if (r && f >= '2027') veces[r] = (veces[r] ?? 0) + 1;
  for (const [h, n, r] of l) {
    if (h % 0.5 && h > 4.5 && en(f, h)[0] === en(f, h - 0.25)[0]) { mal++; console.log(`${f} ${hora(h)}: ${n} empieza cuando la app no mira el reloj`); }
    const sin = r ? faltan(r, epoca(f)) : [];
    for (const o of OCHO) { van[o] = sin.includes(o) ? van[o] + 1 : 0; peor = Math.max(peor, van[o]); if (van[o] > 2) { mal++; console.log(`${f} ${n}: ${o} falta ${van[o]} ratos seguidos`); } }
  }
}
console.log(`Días que sale cada rato en 2027: ${Object.entries(veces).map(([k, n]) => `${k} ${n}`).join(' · ')}\nLo más que falta alguien seguido: ${peor} ratos\n${mal ? `${mal} por arreglar` : 'todo en su hora'}`);
