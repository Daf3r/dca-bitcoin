// 465 · El valle suena. La regla (qué se oye en cada lugar y a cada hora), sin navegador; después, la mezcla de verdad en un OfflineAudioContext:
// cada escena con su nivel, sin saturar, sin huecos y sin clics al empezar ni al parar; y el altavoz, siempre apagado hasta que alguien lo toca.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { escenaSonora, momentoSonoro, toquesDeHora } from '../app/static/escenas-sonoras.js';
import { pagina, servidor } from './segunda_base.mjs';

// ---------------------------------------------------------------- la regla
const de = (d) => escenaSonora({ h: 10, ...d }), capas = (d) => de(d).capas;
assert.ok(capas({ lugar: 'plaza' }).fuente > capas({ lugar: 'portada' }).fuente && !capas({ lugar: 'cumbre' }).fuente, 'la fuente se oye en la plaza, no en la cumbre');
assert.ok(capas({ lugar: 'laguna' }).lago > 2 * capas({ lugar: 'plaza' }).lago && capas({ lugar: 'playa' }).lago > 1.4 * capas({ lugar: 'laguna' }).lago, 'en la playa mandan las olas (554)');
assert.deepEqual(['aves', 'grillos'].map((k) => capas({ h: 10 })[k] > 0), [true, false], 'de día, pájaros');
assert.deepEqual(['aves', 'grillos'].map((k) => capas({ h: 22 })[k] > 0), [false, true], 'de noche, grillos');
assert.ok(capas({ h: 5.9 }).aves > capas({ h: 13 }).aves, 'al alba cantan más que a mediodía');
const llueve = capas({ h: 15, lugar: 'plaza', turno: 'tp-lluvia', tiempo: { lluvia: 0.7 } });
assert.ok(llueve.lluvia > 0.5 && llueve.tejas > 0.5 && !llueve.guitarra && llueve.aves < 0.1, 'la lluvia, en los techos, y el músico guardado');
assert.ok(capas({ h: 15, tiempo: { lluvia: 1 } }).lluvia > capas({ h: 15, tiempo: { lluvia: 0.4 } }).lluvia, 'un aguacero suena más que una llovizna');
assert.ok(capas({ musica: true }).guitarra && !capas({ musica: false, turno: 'ag-plaza' }).guitarra, 'la guitarra suena si el músico toca');
assert.ok(capas({ lugar: 'plaza', turno: 'desfile' }).tambor && capas({ lugar: 'plaza', turno: 'pupusas', h: 19 }).brasas);
assert.ok(!capas({ tren: null }).tren && capas({ lugar: 'tren', tren: 0.7 }).tren > capas({ lugar: 'tren', tren: 0.1 }).tren && capas({ lugar: 'tren', tren: 1 }).tren === 0, 'el tren se acerca y calla en el túnel');
assert.ok(capas({ lugar: 'milpa', milpa: 'doblada' }).hojas > capas({ lugar: 'milpa', milpa: 'siembra' }).hojas);
assert.ok(capas({ h: 21, lugar: 'laguna', lluviosa: true }).ranas && !capas({ h: 21, lugar: 'laguna' }).ranas, 'las ranas, en la época de lluvia');
assert.deepEqual([de({ turno: 'nb-misa' }).campana, de({ turno: 'nb-doce' }).campana, de({ turno: 'manana' }).campana], ['misa', 'fiesta', '']);
// Jueves y Viernes Santo: ni campana ni música, aunque el músico se vea con su guitarra.
const santo = de({ santo: true, musica: true, turno: 'desfile', cohetes: 1, lugar: 'plaza' });
assert.deepEqual([santo.capas.guitarra, santo.capas.tambor, santo.capas.cohetes, santo.campana, toquesDeHora(11.99, 12, true)], [0, 0, 0, '', 0]);
assert.ok(santo.capas.fuente && santo.capas.aves, 'el agua y los pájaros siguen');
// La campana da la hora al pasar por ella; dormido el pueblo, o con la luz elegida a mano, no.
assert.deepEqual([[8.99, 9.001], [11.995, 12.002], [12.99, 13], [9.1, 9.2], [21.99, 22], [23.99, 0], [4.99, 5], [10, 20.5], [10, 10]].map(([a, b]) => toquesDeHora(a, b)), [9, 12, 1, 0, 0, 0, 5, 0, 0]);
// La noche del 31 sí suenan las doce, una por uva; el repique viene después de la última y dura hasta la media.
assert.deepEqual([toquesDeHora(23.9999, 0.0002, false, true), toquesDeHora(23.9999, 0.0002), toquesDeHora(22.99, 23, false, true)], [12, 0, 0]);
assert.deepEqual([23.5, 0.005, 0.02, 0.7].map((h) => de({ h, turno: 'f31-doce' }).campana), ['', '', 'fiesta', '']);
assert.equal(momentoSonoro({ turno: 'manana', animo: 'plaza' }), 'plaza');
assert.equal(momentoSonoro({ turno: 'ag-plaza', animo: 'fresco' }), 'baile');
assert.equal(momentoSonoro({ momento: '', turno: 'nb-misa' }), '', 'si el 3D dice que no pasa nada, no pasa nada');
for (const lugar of ['portada', 'plaza', 'tu', 'cumbre', 'laguna', 'playa', 'milpa', 'tren', 'gira']) for (let h = 0; h < 24; h += 0.5) {
  for (const [k, v] of Object.entries(capas({ lugar, h, musica: true, lluviosa: true, cohetes: 1, tren: 0.5, tiempo: { lluvia: h % 3 ? 0 : 1, viento: 1 } }))) assert.ok(v >= 0 && v <= 1.6, `${k} en ${lugar}: ${v}`);
}

const b = await chromium.launch(), srv = await servidor('anio');
try {
  const { p, cerrar } = await pagina(b, srv.url, { width: 1100, height: 700, dia: '2026-03-10', hora: '10', efectos: 'esenciales' });
  await p.addInitScript(() => {
    window.contextos = [];
    const De = window.AudioContext;
    window.AudioContext = class extends De { constructor(...a) { super(...a); window.contextos.push(this); } };
  });
  await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
  // ---------------------------------------------------------------- la mezcla
  const ESCENAS = {
    'la plaza, de día': { h: 10, lugar: 'plaza', musica: true }, 'el baile': { h: 20, lugar: 'plaza', turno: 'ag-plaza' }, 'de lejos, de día': { h: 10, musica: true }, 'el alba': { h: 5.8 }, 'de lejos, de noche': { h: 21, musica: true }, 'la madrugada': { h: 2 },
    'un aguacero en la plaza': { h: 15.5, lugar: 'plaza', turno: 'tp-lluvia', tiempo: { lluvia: 1, viento: 1, charcos: 0.55 } }, 'una llovizna': { h: 15.5, tiempo: { lluvia: 0.4, viento: 0.35 } }, 'la laguna': { h: 11, lugar: 'laguna' },
    'la playa': { h: 11, lugar: 'playa', tren: 0.4 }, 'la laguna, de noche': { h: 22, lugar: 'laguna', lluviosa: true }, 'la milpa': { h: 8, lugar: 'milpa', milpa: 'doblada', tiempo: { viento: 0.35 } }, 'la cumbre': { h: 12, lugar: 'cumbre' }, 'el caminante': { h: 9, lugar: 'tu' }, 'el tren': { h: 11, lugar: 'tren', tren: 0.7 },
    'la misa de gallo': { h: 22, lugar: 'plaza', turno: 'nb-misa' }, 'las doce': { h: 23.9, turno: 'nb-doce', cohetes: 1 }, 'el desfile': { h: 9, lugar: 'plaza', turno: 'desfile' }, 'el Viernes Santo': { h: 10, lugar: 'plaza', turno: 'ss-silencio', santo: true, musica: true },
  };
  const { medidas, cambio, cierre, toques, golpes } = await p.evaluate(async (ESCENAS) => {
    const v = document.querySelector('script[src^="/ambiente.js"]').src, trae = (n) => import(v.replace('/ambiente.js', n));
    const { orquesta } = await trae('/orquesta.js'), { escenaSonora } = await trae('/escenas-sonoras.js'), R = 32000, db = (x) => 20 * Math.log10(x + 1e-9);
    let semilla = 11;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    /** Interpreta `hace(orquesta)` durante `s` segundos y devuelve los dos canales. */
    const oye = async (s, hace) => { const c = new OfflineAudioContext(2, R * s, R), o = orquesta(c, { azar }); hace(o, s); const x = await c.startRendering(); return [x.getChannelData(0), x.getChannelData(1)]; };
    const nivel = ([l, r], a, z) => { let q = 0; for (let i = a; i < z; i++) q += (l[i] ** 2 + r[i] ** 2) / 2; return db(Math.sqrt(q / (z - a))); };
    const pico = ([l, r]) => { let m = 0; for (let i = 0; i < l.length; i++) m = Math.max(m, Math.abs(l[i]), Math.abs(r[i])); return db(m); };
    /** Cuánto queda por encima de unos 5 kHz: lo que cansa al oído. */
    const agudos = ([l], a) => { let y = 0, x = 0, q = 0; for (let i = a; i < l.length; i++) { y = 0.375 * (y + l[i] - x); x = l[i]; q += y * y; } return db(Math.sqrt(q / (l.length - a))); };
    const medidas = {};
    for (const [k, d] of Object.entries(ESCENAS)) {
      const S = 14, s = await oye(S, (o) => { o.abre(0); o.pon(escenaSonora(d), 0, 0.02); o.avanza(S); }), tramos = [];
      for (let t = 2; t < S; t++) tramos.push(nivel(s, t * R, (t + 1) * R));
      medidas[k] = { nivel: nivel(s, 2 * R, S * R), pico: pico(s), bajo: Math.min(...tramos), agudos: agudos(s, 2 * R) };
    }
    // De la plaza a la cumbre: la fuente se va poco a poco y el conjunto no da un salto.
    const plaza = escenaSonora({ h: 10, lugar: 'plaza' }), cumbre = escenaSonora({ h: 10, lugar: 'cumbre' }), solo = (e, k) => ({ ...e, capas: Object.fromEntries(Object.entries(e.capas).map(([c, x]) => [c, c === k ? x : 0])) });
    const paso = await oye(14, (o) => { o.abre(0); o.pon(solo(plaza, 'fuente'), 0, 0.02); o.avanza(6); o.pon(solo(cumbre, 'fuente'), 6); o.avanza(14); });
    const cambio = [5, 7, 8, 9, 10, 12].map((t) => nivel(paso, t * R, Math.round((t + 0.5) * R)));
    // Empieza y acaba en silencio, sin escalón: el salto entre dos muestras seguidas no pasa del que ya tiene la música.
    const fin = await oye(5, (o) => { o.abre(0); o.pon(escenaSonora({ h: 20, lugar: 'plaza', turno: 'ag-plaza' }), 0, 0.02); o.avanza(5); o.cierra(4); });
    const salto = (a, z) => { let m = 0; for (let i = a; i < z; i++) m = Math.max(m, Math.abs(fin[0][i] - fin[0][i - 1])); return m; };
    const cierre = { alEmpezar: Math.abs(fin[0][0]), entra: salto(1, R / 10), corta: salto(4 * R, 4.5 * R), normal: salto(2 * R, 4 * R), callado: nivel(fin, 4.42 * R, 4.6 * R) };
    // Tres toques de la hora son tres golpes.
    const hora = await oye(9, (o) => { o.abre(0); o.pon(solo(escenaSonora({ h: 15 }), 'campana'), 0, 0.02); o.hora(3, 1.7); o.avanza(9); }), golpes = [];
    for (let t = 1; t < 9; t += 0.1) { const a = nivel(hora, Math.round((t - 0.1) * R), Math.round(t * R)), z = nivel(hora, Math.round(t * R), Math.round((t + 0.1) * R)); if (z > a + 5 && z > -45) golpes.push(Number(t.toFixed(1))); }
    const toques = {};
    for (const q of ['campana', 'tren', 'aves', 'perro', 'fogata', 'lago', 'fiesta', 'chapuzon']) toques[q] = pico(await oye(2, (o) => { o.abre(0); o.toque(q, 0.6); }));
    return { medidas, cambio, cierre, toques, golpes };
  }, ESCENAS);
  if (process.env.NIVELES) for (const [k, m] of Object.entries(medidas)) console.log(k.padEnd(26), Object.entries(m).map(([n, x]) => `${n} ${x.toFixed(1)}`).join('  '));
  for (const [k, m] of Object.entries(medidas)) {
    assert.ok(m.nivel > -40 && m.nivel < -21, `${k}: el nivel medio es ${m.nivel.toFixed(1)} dB`);
    assert.ok(m.pico < -3, `${k}: el pico llega a ${m.pico.toFixed(1)} dB`);
    assert.ok(m.bajo > -50, `${k}: hay un hueco de silencio (${m.bajo.toFixed(1)} dB)`);
    assert.ok(m.agudos < m.nivel - 6, `${k}: demasiado agudo (${m.agudos.toFixed(1)} dB de ${m.nivel.toFixed(1)})`);
  }
  assert.ok(medidas['el Viernes Santo'].nivel < medidas['la plaza, de día'].nivel - 2, 'el Viernes Santo la plaza está más callada');
  assert.ok(cambio[1] < cambio[0] && cambio[1] > cambio[0] - 14 && cambio[3] < cambio[0] - 18 && cambio[5] < cambio[0] - 40, `la fuente se va en unos tres segundos: ${cambio.map((x) => x.toFixed(0))}`);
  for (let i = 1; i < cambio.length; i++) assert.ok(cambio[i] < cambio[i - 1] + 1);
  assert.ok(cierre.alEmpezar < 1e-4 && cierre.entra <= cierre.normal && cierre.corta <= cierre.normal * 1.05 && cierre.callado < -55, `sin clics: ${JSON.stringify(cierre)}`);
  assert.equal(golpes.length, 3, `la torre da las tres: ${golpes}`);
  for (const [q, x] of Object.entries(toques)) assert.ok(x > -40 && x < -5, `al tocar ${q}: ${x.toFixed(1)} dB`);

  // ---------------------------------------------------------------- el altavoz
  const sonando = () => p.evaluate(() => window.contextos.filter((c) => c.state === 'running').length), marcado = () => p.getAttribute('#am-sonido', 'aria-pressed');
  assert.deepEqual([await p.evaluate(() => window.contextos.length), await marcado()], [0, 'false'], 'nada se construye hasta que alguien lo toca');
  await p.mouse.move(500, 300); // el mando se retira solo: vuelve con el ratón
  await p.mouse.move(520, 320);
  await p.click('#am-sonido');
  await p.waitForFunction(() => document.getElementById('am-sonido').getAttribute('aria-pressed') === 'true');
  assert.equal(await sonando(), 1);
  assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).filter((k) => /sonid|audio/.test(k))), [], 'no se recuerda');
  // Al dejar la página se calla, y al volver sigue callado.
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.lejos }); window.lejos = true; document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await marcado(), 'false');
  await p.waitForFunction(() => window.contextos.every((c) => c.state === 'closed'));
  await p.evaluate(() => { window.lejos = false; document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(400);
  assert.deepEqual([await sonando(), await marcado()], [0, 'false']);
  await cerrar();
  console.log(`465 · El valle suena: ${Object.keys(medidas).length} escenas medidas, de ${Math.min(...Object.values(medidas).map((m) => m.nivel)).toFixed(0)} a ${Math.max(...Object.values(medidas).map((m) => m.nivel)).toFixed(0)} dB, con el pico en ${Math.max(...Object.values(medidas).map((m) => m.pico)).toFixed(0)} dB; sin huecos ni clics`);
} finally { srv.parar(); await b.close(); }
