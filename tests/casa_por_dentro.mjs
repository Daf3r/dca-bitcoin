// 575 · Tu casa por dentro: qué deja cada meta en el estante, cómo se recorre y quién lee «tu». Con el valle en 3D, además, se entra tocando la puerta de la cabaña: eso va en valle_3d.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { estante, nivelDeSala, PLANOS, RECUERDOS, sitioRecuerdo, sitioVentana, TABLAS } from '../app/static/casa-planos.js';
import { etapasHasta } from '../app/static/lib.js';
import { pagina, servidor } from './segunda_base.mjs';

// Las cuentas. Un camino con las metas hasta `sats` ya pisadas y la que sigue sin fecha.
const camino = (sats) => etapasHasta(sats).map((m) => ({ m, fecha: m <= sats ? '2025-03-01' : null }));
assert.deepEqual(estante([]).map((q) => [q.m, q.fecha]), [[1e5, null]], 'sin metas, solo se adivina lo primero');
const E = estante(camino(16.9e6));
assert.equal(E.at(-1).m, 17.5e6);
assert.equal(E.at(-1).fecha, null, 'lo último es lo que sigue');
assert.equal(E.filter((q) => q.fecha).length, 23);
assert.deepEqual([E[0].cual, E[20].cual, E[21].cual], ['pina', 'maqueta', 'globo']);
assert.equal(E[21].f, 4, 'desde 10 millones empieza una tabla nueva');
for (const l of [E, estante(camino(1e8)), estante(camino(2.3e9))]) {
  const porTabla = Map.groupBy(l, (q) => q.f);
  for (const [f, fila] of porTabla) {
    assert.ok(fila.length <= fila[0].de && fila.every((q, i) => q.i === i), `tabla ${f}: en orden y sin pasarse`);
    if (f < l.at(-1).f) assert.equal(fila.length, fila[0].de, `tabla ${f}: llena`);
  }
  assert.ok(l.every((q, i) => !i || q.m > l[i - 1].m));
}
const conVenta = camino(6e6);
assert.equal(estante(conVenta).length, estante(conVenta.map((q) => ({ ...q }))).length);
assert.deepEqual([0, 5e4, 1e5, 9e5, 1e6, 1e7, 1e8, 1e9].map((s) => nivelDeSala(camino(s))), [0, 0, 1, 1, 2, 3, 4, 4]);
// Todo tiene su modelo, su lugar en la hoja y su foto; y nada se sale del estante ni pisa a su vecino.
const de = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8'), modelos = de('valle3d/fuente/recuerdos.js'), hojas = de('valle3d/fotos.py');
RECUERDOS.forEach((l, k) => {
  assert.ok(hojas.includes(`'${l.map(([c]) => c).join(' ')}'`), `la hoja ${k} va en el mismo orden`);
  for (const [c] of l) assert.ok(new RegExp(`\\b${c}\\b`).test(modelos), c);
});
for (const p of Object.keys(PLANOS)) {
  for (let n = 0; n <= 4; n++) assert.ok(existsSync(new URL(`../app/static/foto-sala-${p}-${n}.webp`, import.meta.url)));
  const [vx, vy, vw, vh] = sitioVentana(p);
  assert.ok(vx > 0 && vy > 0 && vx + vw < 100 && vy + vh < 100);
  for (const n of [4, 5, 6]) for (let f = 0; f < TABLAS; f++) for (let i = 0; i < n; i++) {
    const [x, y, w, h, canto] = sitioRecuerdo(p, f, i, n), sigue = sitioRecuerdo(p, f, i + 1, n);
    assert.ok(x + w <= sigue[0] + 0.02 && canto >= y + h - 0.5, `${p} ${f} ${i}/${n}`);
  }
}

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), s = await servidor('largo'), v = await servidor('vacio');
const entra = async ({ p }) => { await p.click('#t-ruta'); await p.click('#ru-casa'); await p.waitForSelector('#d-sala[data-lista]'); };
const dice = (p) => p.locator('.sa-dice').innerText();
try {
  const d = await pagina(b, s.url, { width: 1440, height: 900 }), p = d.p, errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await d.abrir();
  await entra(d);
  assert.equal(await p.textContent('#sa-t'), 'Tu casa');
  assert.match(await dice(p), /^La cámara\s+Llegó con 15M sats, el .+ de empezar\.$/, 'al entrar, lo último que llegó');
  assert.equal(await p.locator('.sa-cosa').count(), 19, 'cuatro tablas: lo nuevo arriba');
  assert.equal(await p.locator('.sa-cosa[data-falta]').count(), 1);
  assert.ok(await p.locator('.sa-ventana[data-foto]').count(), 'sin el valle en 3D, la montaña es su foto');
  await d.foto('575-monitor');
  await p.click('.sa-sigue');
  assert.match(await dice(p), /^Aquí irá algo más\s+Llega con 17\.5M sats\. Faltan [\d,]+ sats\.$/);
  assert.ok(await p.locator('.sa-sigue').isDisabled());
  assert.equal(await p.evaluate(() => document.activeElement.className), 'sa-antes', 'el foco no se pierde en un botón apagado');
  // Del primero al último, solo con el teclado: las tablas se corren y el foco va con lo elegido.
  await p.click('.sa-tablas button:first-child');
  assert.match(await dice(p), /^La piña del pino/);
  assert.equal(await p.locator('.sa-cosa[aria-pressed=true]').getAttribute('aria-label'), 'La piña del pino, 100k sats');
  await p.locator('.sa-cosa[aria-pressed=true]').focus();
  for (let i = 1; i < 24; i++) await p.keyboard.press('ArrowRight');
  assert.match(await dice(p), /^Aquí irá/);
  await p.keyboard.press('ArrowDown');
  assert.match(await dice(p), /^El catalejo/, 'lo que queda debajo');
  assert.ok(await p.evaluate(() => document.activeElement.matches('.sa-cosa[aria-pressed=true]') && document.querySelectorAll('.sa-cosa[tabindex="0"]').length === 1));
  await p.keyboard.press('Home');
  assert.match(await dice(p), /^La piña/);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-sala[open]'));
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ru-casa', 'al salir, de vuelta a la puerta');

  const l = await pagina(b, s.url, { width: 390, height: 844, lector: true, hora: '20' });
  await l.abrir();
  await entra(l);
  assert.equal(await l.p.textContent('#sa-t'), 'La casa del libro');
  assert.ok(!/\btu(s)?\b/i.test(await l.p.evaluate(() => { const v = document.getElementById('d-sala'); return `${v.innerText} ${[...v.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' ')}`; })), 'a quien solo mira no se le tutea');
  await l.foto('575-telefono');

  // En todos los tamaños, la ventana y el estante caben enteros entre la cabecera y el pie, y no asoma el borde de la foto.
  for (const [w, h] of [[320, 568], [390, 664], [844, 390], [667, 375], [768, 1024], [1000, 900], [1280, 720], [1920, 1080], [2560, 1080], [2560, 1440]]) {
    await p.setViewportSize({ width: w, height: h });
    if (!await p.locator('#d-sala[open]').count()) { await p.evaluate(() => document.getElementById('ru-casa').click()); await p.waitForSelector('#d-sala[data-lista]'); }
    await p.waitForFunction(() => document.getElementById('d-sala').getAnimations({ subtree: true }).every((a) => a.playState === 'finished'));
    const m = await p.evaluate(() => {
      const r = (q) => { const x = document.querySelector(q).getBoundingClientRect(); return { a: x.left, b: x.right, c: x.top, d: x.bottom }; };
      const v = [r('.sa-ventana'), ...[...document.querySelectorAll('.sa-cosa')].map((x) => { const y = x.getBoundingClientRect(), z = x.querySelector('span').getBoundingClientRect(); return { a: y.left, b: y.right, c: y.top, d: Math.max(y.bottom, z.bottom) }; })];
      return { sala: r('.sa-sala'), d: r('#d-sala'), cab: r('.sa-cerrar'), pie: r('.sa-pie'), dice: r('.sa-dice'), a: Math.min(...v.map((x) => x.a)), b: Math.max(...v.map((x) => x.b)), c: Math.min(...v.map((x) => x.c)), e: Math.max(...v.map((x) => x.d)), toca: document.elementFromPoint(...(() => { const x = document.querySelector('.sa-cosa[aria-pressed=true]').getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; })())?.closest('.sa-cosa')?.getAttribute('aria-pressed') };
    }), columna = h <= 480;
    const donde = `${w}×${h} ${JSON.stringify(m)}`;
    assert.ok(m.a >= m.d.a && m.b <= (columna ? m.pie.a : m.d.b) + 1, `a lo ancho: ${donde}`);
    assert.ok(m.c >= (columna ? 0 : 40) && m.e <= (columna ? h : m.pie.c) + 1, `a lo alto: ${donde}`);
    assert.ok(m.sala.a <= m.d.a + 1 && m.sala.c <= m.d.c + 1 && m.sala.b >= (columna ? m.pie.a : m.d.b) - 1 && m.sala.d >= m.d.d - 1, `la foto cubre: ${donde}`);
    assert.ok(m.dice.a >= m.pie.a && m.dice.b <= m.pie.b && m.toca === 'true', donde);
  }
  await d.cerrar();
  // Con la letra más grande el pie crece, y la foto también.
  for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
    const g = await pagina(b, s.url, { width: w, height: h, config: { letra: 'muy-grande' } });
    await g.abrir();
    await g.p.evaluate(() => document.getElementById('ru-casa').click());
    await g.p.waitForSelector('#d-sala[data-lista]');
    await g.p.waitForFunction(() => document.getElementById('d-sala').getAnimations({ subtree: true }).every((a) => a.playState === 'finished'));
    const [cifra, pie, foto] = await g.p.evaluate(() => [Math.max(...[...document.querySelectorAll('.sa-cosa > span')].map((x) => x.getBoundingClientRect().bottom)), document.querySelector('.sa-pie').getBoundingClientRect().top, document.querySelector('.sa-sala').getBoundingClientRect().bottom]);
    assert.ok((h <= 480 || cifra <= pie + 1) && foto >= h - 1, `letra muy grande a ${w}×${h}: ${[cifra, pie, foto]}`);
    await g.cerrar();
  }
  assert.deepEqual(errores, []);

  const n = await pagina(b, v.url, { width: 390, height: 844, efectos: 'ninguno' });
  await n.abrir();
  await n.p.evaluate(() => document.getElementById('ru-casa').click());
  await n.p.waitForSelector('#d-sala[data-lista]');
  assert.equal((await dice(n.p)).replace(/\s+/g, ' '), 'El estante espera Lo primero llega con 100,000 sats.');
  assert.equal(await n.p.locator('.sa-tablas').isVisible(), false);
  assert.equal(await n.p.getAttribute('.sa-sala', 'data-nivel'), '0');
  await n.foto('575-vacio');
  console.log('casa_por_dentro: OK');
} finally { s.parar(); v.parar(); await b.close(); }
