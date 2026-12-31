// (810) Cuánto se repite la tele en un día: con lo que dejó un-dia.mjs, qué lugar y quién salió en cada toma, y cuánto tardó en volver.
//   node repite.mjs carpeta/dia.json [más días…] [--de 5 --a 22] [--lista]
// La portada no cuenta: es la casa, y se vuelve a ella para leer. Dos tomas son la misma si van al mismo lugar o a los mismos (más de la mitad de la gente).
import { readFileSync } from 'node:fs';

const A = process.argv.slice(2), n = (k, x) => { const i = A.indexOf(`--${k}`); return i < 0 ? x : Number(A[i + 1]); }, de = n('de', 5) * 3600, a = n('a', 22) * 3600;
const archivos = A.filter((x) => x.endsWith('.json')), hhmm = (t) => `${String(Math.floor(t / 3600) % 24).padStart(2, '0')}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
const gente = (q) => q.match(/con:(\S+)/)?.[1].split('+') ?? null;
const mismo = (x, y) => { const p = gente(x), q = gente(y); return p && q ? p.filter((k) => q.includes(k)).length * 2 > Math.max(p.length, q.length) : x === y; };
for (const f of archivos) {
  const d = JSON.parse(readFileSync(f, 'utf8')), cero = d.desde * 3600, v = d.visto.map((x, i) => ({ que: x.que.replace(/^acto · /, ''), h: cero + x.t, hasta: cero + (d.visto[i + 1]?.t ?? x.t + 30) }));
  const l = v.filter((x) => x.h >= de && x.h < a && x.que !== 'portada' && x.que !== 'duerme' && x.hasta - x.h > 8), vuelve = [];
  l.forEach((x, i) => { const y = l.slice(0, i).findLast((q) => mismo(q.que, x.que)); if (y) vuelve.push({ ...x, min: (x.h - y.hasta) / 60 }); });
  const m = vuelve.map((x) => x.min).sort((x, y) => x - y), pct = (f1) => `${Math.round((100 * m.filter(f1).length) / l.length)} %`, por = {};
  for (const x of l) { const k = Object.keys(por).find((q) => mismo(q, x.que)) ?? x.que; (por[k] ??= { veces: 0, s: 0 }).veces++; por[k].s += x.hasta - x.h; }
  const horas = Array.from({ length: Math.round((a - de) / 3600) }, (_, i) => { const s = l.filter((x) => x.h >= de + i * 3600 && x.h < de + (i + 1) * 3600), u = []; for (const x of s) if (!u.some((q) => mismo(q, x.que))) u.push(x.que); return u.length; });
  console.log(`\n${d.mundo} · ${l.length} tomas de ${hhmm(de)} a ${hhmm(a)}, sin contar la portada\n  vuelve antes de 5 min: ${pct((x) => x < 5)} · de 5 a 10: ${pct((x) => x >= 5 && x < 10)} · de 10 a 20: ${pct((x) => x >= 10 && x < 20)} · después: ${pct((x) => x >= 20)} · nueva: ${Math.round((100 * (l.length - m.length)) / l.length)} %\n  lo que tarda en volver, en medio: ${m[m.length >> 1]?.toFixed(1)} min · lo menos: ${m[0]?.toFixed(1)} min\n  distintas en cada hora: ${horas.join(' ')}`);
  for (const [k, x] of Object.entries(por).sort((x, y) => y[1].s - x[1].s).slice(0, 14)) console.log(`  ${String(x.veces).padStart(4)} veces ${String(Math.round(x.s / 60)).padStart(4)} min  ${k}`);
  if (A.includes('--lista')) for (const x of l) console.log(`  ${hhmm(x.h)} ${Math.round(x.hasta - x.h)} s  ${x.que}`);
}
