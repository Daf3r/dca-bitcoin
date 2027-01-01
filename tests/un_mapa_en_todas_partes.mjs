// (656) El mapa que escogió el aparato es el mismo en todas partes: la tele, el Modo ambiental y su pantalla (la portada, en elegir_mapa.mjs). En cada una, la foto con la que se espera
// y el valle en 3D que llega son del mismo mapa, y del otro no se baja nada. Una visita, en un aparato que no ha escogido, ve el de la familia.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LISTOS } from '../app/static/mapa.js';
import { pagina, PINTADA, servidor } from './segunda_base.mjs';

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
/** Apunta el 3D y las fotos que se piden, y con qué versión. @param {any} p */
const apunta = (p) => {
  const visto = { valles: new Set(), versiones: new Set(), fotos: 0 };
  p.on('request', (/** @type {any} */ r) => {
    const u = new URL(r.url()), n = /^\/(valle-3d(?:-[\w-]+)?\.js|\w+\.bin)$/.exec(u.pathname)?.[1];
    if (n) visto.valles.add(n);
    if (/^\/(foto|tvf|cuenta|barra|porton)-.*\.webp$/.test(u.pathname)) { visto.fotos++; visto.versiones.add(u.searchParams.get('v')); }
  });
  return visto;
};
const SUYO = /** @type {Record<string, string[]>} */ ({ valle: ['valle-3d.js'], reino: ['reino.bin', 'valle-3d-reino.js'], remiendo: ['remiendo.bin', 'valle-3d-remiendo.js'], tortuga: ['valle-3d-tortuga.js'], islas: ['valle-3d-islas.js'] });
/** (761) De qué mapa es cada archivo. Además de los dos suyos, cada mapa pide después los de su gente: Puppy y el más chico, los diez, los guardianes, las fiestas. @param {string} n */
const DE = (n) => (n.includes('tortuga') ? 'tortuga' : n.includes('islas') ? 'islas' : n.includes('reino') ? 'reino' : /remiendo|los-(diez|guardianes)\.js/.test(n) ? 'remiendo' : 'valle');
/** @param {any} p @param {any} visto @param {string} mapa @param {string} donde */
async function eseMapa(p, visto, mapa, donde) {
  await p.waitForSelector('canvas.valle-3d', { state: 'attached' });
  const v = await p.evaluate(() => ({ mundo: document.documentElement.dataset.mundo ?? 'valle', version: new URL(/** @type {HTMLScriptElement} */ (document.querySelector('script[src*="/efectos.js"]')).src).searchParams.get('v') }));
  await p.waitForFunction((/** @type {string[]} */ l) => l.every((n) => performance.getEntriesByType('resource').some((e) => e.name.includes(`/${n}`))), SUYO[mapa]);
  assert.equal(v.mundo, mapa, `${donde}: la página es de «${mapa}»`);
  assert.deepEqual(SUYO[mapa].filter((n) => !visto.valles.has(n)), [], `${donde}: se baja su 3D`);
  assert.deepEqual([...visto.valles].filter((n) => DE(n) !== mapa), [], `${donde}: solo se baja su 3D`);
  assert.ok(visto.fotos > 0 && [...visto.versiones].every((x) => x === v.version), `${donde}: todas sus fotos son de ese mapa (${visto.fotos}, ${[...visto.versiones]} y la página ${v.version})`);
  return v.version;
}
try {
  // Cada quien escogió el que no es el de su familia.
  for (const [familia, mapa, rutas] of /** @type {[string, string, [string, string][]][]} */ ([['valle', 'reino', [['/#tv', 'la tele'], ['/ambiente', 'el Modo ambiental'], ['/ambiente/tv', 'su pantalla']]], ['reino', 'remiendo', [['/#tv', 'la tele']]], ['valle', 'tortuga', [['/#tv', 'la tele'], ['/ambiente/tv', 'su pantalla']]], ['remiendo', 'islas', [['/#tv', 'la tele'], ['/ambiente', 'el Modo ambiental']]]])) {
    if (!LISTOS.some((m) => m.id === mapa)) continue; // uno en obra todavía no se escoge (852)
    const s = await servidor('anio', undefined, undefined, familia), { p, cerrar } = await pagina(b, s.url, { width: 1280, height: 720, hora: 10, escala: PINTADA, config: { tresd: '3d' } });
    await p.goto(`${s.url}/login?motor=svg`);
    assert.equal(await p.evaluate(async (/** @type {string} */ m) => (await fetch('/api/mapa', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libro': '1' }, body: JSON.stringify({ mapa: m }) })).status, mapa), 200);
    await p.goto(`${s.url}/healthz`);
    for (const [ruta, donde] of rutas) {
      const q = await p.context().newPage(), visto = apunta(q);
      q.setDefaultTimeout(150_000);
      await q.goto(`${s.url}${ruta}`, { waitUntil: 'domcontentloaded' });
      await eseMapa(q, visto, mapa, donde);
      if (process.env.CAPTURAS) { await q.waitForTimeout(6000); await q.screenshot({ path: `${process.env.CAPTURAS}/${mapa}-${ruta.replace(/\W/g, '')}.png` }); }
      await q.close();
    }
    await cerrar(); s.parar();
  }
  // La visita: su aparato no tiene cookie ni cuenta. Ve el mapa de la familia, sea cual sea, aunque quien la invitó haya escogido otro.
  for (const familia of ['valle', 'reino']) {
    const f = await servidor('anio', undefined, undefined, familia), otro = familia === 'reino' ? 'valle' : 'reino';
    const { p, cerrar } = await pagina(b, f.url, { width: 1280, height: 720 });
    await p.goto(`${f.url}/login?motor=svg`);
    const pase = await p.evaluate(async (/** @type {string} */ m) => {
      const manda = async (/** @type {string} */ r, /** @type {any} */ q) => (await fetch(r, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libro': '1' }, body: JSON.stringify(q) })).json();
      await manda('/api/mapa', { mapa: m });
      return (await manda('/api/valle/invitacion', {})).pase;
    }, otro);
    await p.goto(`${f.url}/healthz`);
    const c = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: PINTADA, timezoneId: 'America/El_Salvador', locale: 'es-SV' }), v = await c.newPage(), visto = apunta(v);
    v.setDefaultTimeout(150_000);
    await v.addInitScript(() => { localStorage.setItem('libro.hora', '10'); localStorage.setItem('libro.tresd', '3d'); });
    await v.goto(`${f.url}/visita#${pase}`);
    await v.click('#vv-accion:not([hidden])');
    await eseMapa(v, visto, familia, `la visita, con «${familia}» en la familia`);
    if (process.env.CAPTURAS) { await v.waitForTimeout(6000); await v.screenshot({ path: `${process.env.CAPTURAS}/visita-${familia}.png` }); }
    assert.deepEqual(await c.cookies(), [], 'a la visita no se le guarda nada');
    await c.close(); await cerrar(); f.parar();
  }
  console.log('OK el mapa de cada aparato es el mismo en la tele y el Modo ambiental, y una visita ve el de la familia');
} finally { await b.close(); }
