// Campamento 67c: Lighthouse móvil de la app, intercalado (base, A, B, base, A, B…), como tests/rendimiento_lighthouse.mjs.
// Uso: node lh.mjs RONDAS copia1 copia2 …   (cada copia: carpeta con app/ y tests/)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { servidor, chromium, RAIZ } from './h.mjs';
const [R, ...COPIAS] = process.argv.slice(2);
const LH = path.join(RAIZ, 'tests/node_modules/lighthouse/cli/index.js');
const srv = {};
for (const c of COPIAS) {
  const s = await servidor('anio', path.resolve(c));
  const r = await fetch(`${s.url}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libro': '1' }, body: JSON.stringify({ usuario: 'Daf3r', clave: 'clave-de-prueba-12' }) });
  srv[c] = { ...s, cookie: (r.headers.get('set-cookie') ?? '').split(';')[0] };
}
const res = Object.fromEntries(COPIAS.map((c) => [c, []]));
const med = (xs) => { const o = [...xs].sort((a, b) => a - b); return o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2; };
for (let k = 0; k < Number(R); k++) for (const c of COPIAS) {
  const sal = path.join(os.tmpdir(), `lh67c-${process.pid}.json`);
  fs.rmSync(sal, { force: true });
  spawnSync(process.execPath, [LH, `${srv[c].url}/`, '--quiet', '--output=json', `--output-path=${sal}`, '--only-categories=performance', '--form-factor=mobile', `--extra-headers=${JSON.stringify({ Cookie: srv[c].cookie })}`, '--chrome-flags=--headless=new --no-sandbox --disable-gpu'], { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, encoding: 'utf8', timeout: 240000 });
  try {
    const j = JSON.parse(fs.readFileSync(sal, 'utf8')), a = j.audits;
    const f = { p: Math.round(j.categories.performance.score * 100), fcp: Math.round(a['first-contentful-paint'].numericValue), lcp: Math.round(a['largest-contentful-paint'].numericValue), tbt: Math.round(a['total-blocking-time'].numericValue), si: Math.round(a['speed-index'].numericValue), kb: Math.round(a['total-byte-weight'].numericValue / 1024), lcpEl: (a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.selector ?? '').slice(-40), webp: (a['network-requests']?.details?.items ?? []).filter((x) => /webp/.test(x.url)).map((x) => `${x.transferSize}b@${Math.round(x.networkRequestTime)}ms`).join(',') };
    res[c].push(f); console.log(k, c, JSON.stringify(f));
  } catch (e) { console.log(k, c, 'falló', String(e).slice(0, 200)); }
}
for (const c of COPIAS) { const x = res[c]; console.log('MEDIANA', c, 'n', x.length, Object.fromEntries(['p', 'fcp', 'lcp', 'tbt', 'si', 'kb'].map((m) => [m, med(x.map((y) => y[m]))])), 'p:', x.map((y) => y.p).join(' ')); }
for (const c of COPIAS) srv[c].parar();
