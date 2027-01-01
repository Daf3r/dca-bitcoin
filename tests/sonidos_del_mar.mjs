// 850 · Lo que se oye en la montaña tortuga: la regla, sin navegador; después, la mezcla de verdad en un OfflineAudioContext, con las mismas medidas de
// sonidos_valle.mjs; y que nada de esto se pida en los otros mapas.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { escenaSonora } from '../app/static/escenas-sonoras.js';
import { CARACOLA, RESPIRO, SUELTA, escenaDelMar } from '../app/static/sonidos-del-mar.js';
import { pagina, servidor } from './segunda_base.mjs';

const capas = (d) => { const q = { h: 10, ...d }; return escenaDelMar(escenaSonora(q), q).capas; };
assert.ok(capas({ lugar: 'playa' }).olas > 1.5 * capas({ lugar: 'laguna' }).olas && capas({ lugar: 'laguna' }).olas > capas({ lugar: 'plaza' }).olas, 'las olas, en la playa');
assert.ok(capas({ lugar: 'plaza' }).resuello > capas({ lugar: 'cumbre' }).resuello && !capas({ lugar: 'playa' }).resuello, 'a Marea se la oye respirar en la plaza, no en la playa de atrás');
assert.ok(capas({ lugar: 'plaza', h: 1 }).resuello > capas({ lugar: 'plaza' }).resuello, 'de noche, más');
assert.deepEqual([6, 22].map((h) => capas({ h }).gaviotas > 0), [true, false], 'las gaviotas, de día');
assert.ok(capas({ h: 6.5 }).gaviotas > capas({ h: 12 }).gaviotas && capas({ h: 15, tiempo: { lluvia: 1 } }).gaviotas < 0.05, 'más cuando vuelven las lanchas, y con lluvia casi ninguna');
assert.ok(capas({ lugar: 'milpa', milpa: 'doblada', lluviosa: true }).camarones && !capas({ lugar: 'milpa', milpa: 'rastrojo' }).camarones && !capas({ lugar: 'milpa' }).hojas, 'en las salinas no hay milpa: hay camarón, y solo con las lluvias');
assert.ok(capas({ lugar: 'plaza', momento: 'tendedero', h: 16.5 }).vidrio && !capas({ lugar: 'plaza' }).vidrio, 'los vidrios suenan cuando el vidriero los cuelga');
// El respiro que se oye es el que se ve: el sombreador la sube con sin(2π·s/7.5) y la baja desde el cuarto de vuelta.
const ola = Number(readFileSync(new URL('../valle3d/fuente/tortuga/respira.js', import.meta.url), 'utf8').match(/\.24\*sin\(uReloj\*([\d.]+)\)/)[1]);
assert.ok(Math.abs((2 * Math.PI) / ola - RESPIRO) < 1e-3 && Math.abs(Math.sin(ola * SUELTA) - 1) < 1e-6);
assert.ok(CARACOLA.plaza === 1 && CARACOLA.playa < 0.2);
// (902) En las islas: el puerto abajo y las velas arriba. Ahí nadie respira debajo de la plaza ni crían camarón, y el bosque se queda con sus hojas.
const isla = (d) => { const q = { h: 10, ...d }; return escenaDelMar(escenaSonora(q), q, 'islas').capas; };
assert.ok(isla({ lugar: 'cumbre' }).palmas > isla({ lugar: 'plaza' }).palmas && isla({ lugar: 'playa' }).olas > 2 * isla({ lugar: 'plaza' }).olas && isla({ lugar: 'cumbre' }).olas < 0.1);
for (const lugar of ['portada', 'plaza', 'tu', 'cumbre', 'arriba', 'cueva', 'laguna', 'playa', 'milpa', 'tren', 'gira']) for (let h = 0; h < 24; h += 0.5) {
  const e = isla({ lugar, h, lluviosa: true, milpa: 'doblada', tiempo: { lluvia: h % 3 ? 0 : 1, viento: 1 } }), q = { h, lugar }, antes = escenaSonora(q).capas;
  assert.ok(!e.resuello && !e.camarones && Object.values(e).every((v) => v >= 0 && v <= 1.6), `islas, ${lugar} a las ${h}`);
  assert.equal(isla(q).hojas, antes.hojas, `${lugar}: las hojas, como en el valle`);
}
for (const lugar of ['portada', 'plaza', 'tu', 'cumbre', 'arriba', 'cueva', 'laguna', 'playa', 'milpa', 'tren', 'gira']) for (let h = 0; h < 24; h += 0.5) {
  for (const [k, v] of Object.entries(capas({ lugar, h, musica: true, lluviosa: true, milpa: 'doblada', momento: 'tendedero', cohetes: 1, tren: 0.5, tiempo: { lluvia: h % 3 ? 0 : 1, viento: 1 } }))) assert.ok(v >= 0 && v <= 1.6, `${k} en ${lugar}: ${v}`);
}

const b = await chromium.launch(), srv = await servidor('anio');
try {
  const { p, cerrar } = await pagina(b, srv.url, { width: 1100, height: 700, dia: '2026-03-10', hora: '10', efectos: 'esenciales' });
  const pide = [];
  p.on('request', (q) => { if (q.url().includes('sonidos-del-mar')) pide.push(q.url()); });
  await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
  const ESCENAS = {
    'la plaza, de día': { h: 10, lugar: 'plaza', musica: true }, 'la plaza, de noche': { h: 2, lugar: 'plaza' }, 'los vidrios': { h: 16.5, lugar: 'plaza', momento: 'tendedero', tiempo: { viento: 0.5 } }, 'de lejos, de día': { h: 10 }, 'el alba': { h: 5.8 }, 'la madrugada': { h: 2 },
    'un aguacero en la plaza': { h: 15.5, lugar: 'plaza', momento: 'conchatecho', tiempo: { lluvia: 1, viento: 1, charcos: 0.55 } }, 'la bahía': { h: 11, lugar: 'laguna' }, 'la playa': { h: 11, lugar: 'playa' }, 'la playa, de noche': { h: 23, lugar: 'playa' },
    'las salinas': { h: 20, lugar: 'milpa', milpa: 'doblada', lluviosa: true }, 'la cumbre': { h: 12, lugar: 'cumbre' }, 'el caminante': { h: 9, lugar: 'tu' }, 'la cueva': { h: 9, lugar: 'cueva' }, 'el tren': { h: 11, lugar: 'tren', tren: 0.7 }, 'la meta': { h: 10, lugar: 'plaza', momento: 'meta', musica: true, cohetes: 1 },
  };
  const { medidas, golpe, respira } = await p.evaluate(async ([ESCENAS, POR_CAPA]) => {
    const v = document.querySelector('script[src^="/ambiente.js"]').src, trae = (n) => import(v.replace('/ambiente.js', n));
    const { orquesta } = await trae('/orquesta.js'), { escenaSonora } = await trae('/escenas-sonoras.js'), mar = await trae('/sonidos-del-mar.js'), R = 32000, db = (x) => 20 * Math.log10(x + 1e-9);
    let semilla = 11;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    const de = (d) => mar.escenaDelMar(escenaSonora(d), d), solo = (e, k) => ({ ...e, capas: Object.fromEntries(Object.entries(e.capas).map(([c, x]) => [c, c === k ? x : 0])) });
    const oye = async (s, hace) => { const c = new OfflineAudioContext(2, R * s, R), o = orquesta(c, { azar }); o.suma(mar.instrumentos); hace(o, s); const x = await c.startRendering(); return [x.getChannelData(0), x.getChannelData(1)]; };
    const nivel = ([l, r], a, z) => { let q = 0; for (let i = a; i < z; i++) q += (l[i] ** 2 + r[i] ** 2) / 2; return db(Math.sqrt(q / (z - a))); };
    const pico = ([l, r]) => { let m = 0; for (let i = 0; i < l.length; i++) m = Math.max(m, Math.abs(l[i]), Math.abs(r[i])); return db(m); };
    const agudos = ([l], a) => { let y = 0, x = 0, q = 0; for (let i = a; i < l.length; i++) { y = 0.375 * (y + l[i] - x); x = l[i]; q += y * y; } return db(Math.sqrt(q / (l.length - a))); };
    const medidas = {};
    for (const [k, d] of Object.entries(ESCENAS)) {
      const S = 18, s = await oye(S, (o) => { o.abre(0); o.pon(de(d), 0, 0.02); o.avanza(S); }), tramos = [], suyas = {};
      for (let t = 2; t < S; t++) tramos.push(nivel(s, t * R, (t + 1) * R));
      if (POR_CAPA) for (const c of ['olas', 'palmas', 'resuello', 'gaviotas', 'vidrio', 'camarones', 'aves', 'fuente', 'lago', 'guitarra']) if (de(d).capas[c]) { const x = await oye(S, (o) => { o.abre(0); o.pon(solo(de(d), c), 0, 0.02); o.avanza(S); }); suyas[c] = nivel(x, 2 * R, S * R); suyas[`${c}^`] = pico(x); }
      medidas[k] = { nivel: nivel(s, 2 * R, S * R), pico: pico(s), bajo: Math.min(...tramos), agudos: agudos(s, 2 * R), ...suyas };
    }
    const toca = await oye(4.5, (o) => { o.abre(0); o.toque('caracola', 0.6); }), golpe = { pico: pico(toca), medio: nivel(toca, 1.4 * R, 3 * R), cola: nivel(toca, 4.3 * R, 4.5 * R) };
    // A solas, el momento en que más suena cae dos segundos después de que empieza a soltar el aire, y vuelve cada siete segundos y medio.
    const r = await oye(32, (o) => { o.abre(0); o.pon(solo(de({ h: 10 + 100 / 3600, lugar: 'plaza' }), 'resuello'), 0, 0.02); o.avanza(32); }), respira = [];
    for (let i = 0, t = 7.5 * Math.ceil((100 - 1.875 + 3) / 7.5) + 1.875 - 100; i < 3; i++, t += 7.5) respira.push([nivel(r, Math.round((t + 0.5) * R), Math.round((t + 1.7) * R)), nivel(r, Math.round((t + 4.2) * R), Math.round((t + 4.9) * R))]);
    return { medidas, golpe, respira };
  }, [ESCENAS, Boolean(process.env.NIVELES)]);
  if (process.env.NIVELES) { for (const [k, m] of Object.entries(medidas)) console.log(k.padEnd(26), Object.entries(m).map(([n, x]) => `${n} ${x.toFixed(1)}`).join('  ')); console.log(golpe, respira); }
  for (const [k, m] of Object.entries(medidas)) {
    assert.ok(m.nivel > -40 && m.nivel < -21, `${k}: el nivel medio es ${m.nivel.toFixed(1)} dB`);
    assert.ok(m.pico < -3, `${k}: el pico llega a ${m.pico.toFixed(1)} dB`);
    assert.ok(m.bajo > -50, `${k}: hay un hueco de silencio (${m.bajo.toFixed(1)} dB)`);
    assert.ok(m.agudos < m.nivel - 6, `${k}: demasiado agudo (${m.agudos.toFixed(1)} dB de ${m.nivel.toFixed(1)})`);
  }
  assert.ok(golpe.pico < -5 && golpe.medio > -30 && golpe.cola < golpe.medio - 14, `el caracol: ${JSON.stringify(golpe)}`);
  for (const [suelta, calla] of respira) assert.ok(suelta > calla + 6, `el respiro: ${respira}`);
  // En el valle de siempre no se pide.
  pide.length = 0;
  await p.reload({ waitUntil: 'load' });
  await p.mouse.move(500, 300); await p.mouse.move(520, 320);
  await p.click('#am-sonido');
  await p.waitForFunction(() => document.getElementById('am-sonido').getAttribute('aria-pressed') === 'true');
  assert.deepEqual(pide, []);
  // En la tortuga, una vez, y suena.
  await p.goto(`${srv.url}/ambiente?mundo=tortuga`, { waitUntil: 'load' });
  await p.mouse.move(500, 300); await p.mouse.move(520, 320);
  await p.click('#am-sonido');
  await p.waitForFunction(() => document.getElementById('am-sonido').getAttribute('aria-pressed') === 'true');
  assert.equal(pide.length, 1);
  await cerrar();
  console.log(`850 · Los sonidos del mar: ${Object.keys(medidas).length} escenas, de ${Math.min(...Object.values(medidas).map((m) => m.nivel)).toFixed(0)} a ${Math.max(...Object.values(medidas).map((m) => m.nivel)).toFixed(0)} dB, con el pico en ${Math.max(...Object.values(medidas).map((m) => m.pico)).toFixed(0)} dB; Marea respira a tiempo y el caracol se oye.`);
} finally { srv.parar(); await b.close(); }
