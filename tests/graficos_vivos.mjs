// (590 a 592) Las tarjetas vivas de Gráficos: la luna del halving, el reloj del precio y los farolitos del lago. Lo que dicen sale de los datos
// de siempre, caben en el teléfono y con la letra más grande, y no se mueven sin «todos» los efectos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { aparta, cuandoFue, farolitos, giroDeHora, haciaCuando, vueltaDelPrecio } from '../app/static/cuentas-vivas.js';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
const abre = async (s, opciones, prepara) => {
  const q = await pagina(b, s.url, opciones);
  await prepara?.(q.p);
  await q.abrir();
  assert.equal(await q.p.evaluate(() => performance.getEntriesByType('resource').some((e) => /graficos-vivos|foto-luna|foto-reloj|farolito|precio\/horas/.test(e.name))), false, 'nada de esto se pide al abrir la app');
  await q.p.click('button[data-pestana="graficos"]');
  return q;
};
/** Que nada se salga de la tarjeta ni quede cortado, y que axe no encuentre fallos en ella. */
const cabe = async (p, sel) => {
  const mal = await p.evaluate((sel) => {
    const c = document.querySelector(sel), r = c.getBoundingClientRect();
    return [...c.querySelectorAll('h2, p, b, span, button, dt, dd, output')].filter((e) => e.checkVisibility() && e.innerText.trim() && !e.closest('.sr')).filter((e) => { const q = e.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline'; }).map((e) => e.innerText.slice(0, 40));
  }, sel);
  assert.deepEqual(mal, [], `${sel} se sale`);
  await p.evaluate(axe.source);
  const { violations } = await p.evaluate((sel) => window.axe.run(sel, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }), sel);
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 90)}`), [], sel);
};
const quieta = (p, sel) => p.evaluate((sel) => document.querySelector(sel).getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity && a.playState === 'running').length, sel);

// La luna va detrás de la tierra: entera en el cielo libre de la foto (hasta el 46 % de su alto) y sin que la foto se quede corta a lo ancho.
const enSuCielo = async (p) => {
  const [e, a] = await p.evaluate(() => ['.lh-escena', '.lh-astro'].map((x) => { const { left, top, width, height } = document.querySelector(x).getBoundingClientRect(); return { left, top, width, height }; }));
  assert.ok(a.width > 90 && a.left > e.left && a.top > e.top && a.top + a.height - e.top < e.height * 0.46 && e.width < e.height * 1.634, `la luna, por encima de nubes y cerros: ${JSON.stringify([e, a])}`);
};
async function luna() {
  const cara = (p) => p.evaluate(() => document.querySelector('.lh-astro > i')?.style.backgroundImage.match(/foto-luna-(\d+)/)?.[1]);
  const casos = [['al-dia', '16', /65 %\s*llena[\s\S]*Próximo halving, aprox\. mayo de 2028[\s\S]*Faltan 71,591 bloques[\s\S]*3\.125 a 1\.5625 BTC/], ['halving', '24', /Llena[\s\S]*Hoy fue el halving \(bloque 1,050,000\)[\s\S]*1\.5625 BTC/]];
  await Promise.all([...casos.map(async ([red, cual, dice]) => {
    const s = await servidor('anio', undefined, red);
    try {
      const q = await abre(s, { width: 1920, height: 1080, diaReal: true });
      await q.p.waitForSelector('#luna-halving:not([hidden]) .lh-muelle');
      assert.match(await q.p.innerText('#luna-halving'), dice);
      assert.equal(await cara(q.p), cual, `la cara de la luna con el nodo «${red}»`);
      await q.p.evaluate(() => document.querySelector('.lh-escena').scrollIntoView({ block: 'center' }));
      await q.p.waitForSelector('#luna-halving[data-visible]');
      assert.equal(await quieta(q.p, '#luna-halving'), 2, 'el reflejo titila');
      await cabe(q.p, '#luna-halving');
      await q.foto(`luna-${red}`);
      await q.cerrar();
      if (red !== 'al-dia') return;
      for (const o of [{ width: 320, height: 640, config: { letra: 'muy-grande' }, efectos: 'ninguno', lector: true }, { width: 390, height: 844, tema: 'oscuro', efectos: 'esenciales' }]) {
        const m = await abre(s, o);
        await m.p.waitForSelector('#luna-halving:not([hidden]) .lh-muelle');
        await m.p.evaluate(() => document.querySelector('.lh-escena').scrollIntoView({ block: 'center' }));
        await m.p.waitForSelector('#luna-halving[data-visible]');
        assert.equal(await quieta(m.p, '#luna-halving'), 0, `quieta con ${o.efectos}`);
        for (const width of [o.width, 768, 844, 1440, 2560]) { await m.p.setViewportSize({ width, height: 844 }); await enSuCielo(m.p); }
        await m.p.setViewportSize({ width: o.width, height: o.height });
        await cabe(m.p, '#luna-halving');
        await m.foto(`luna-${o.width}`);
        await m.cerrar();
      }
    } finally { s.parar(); }
  }), ...[['sin', false, 'La luna del halving. Sale de los bloques, y este libro no está conectado a un nodo.'], ['caido', true, 'La luna del halving. Sin conexión con el nodo del libro.']].map(async ([red, lector, dice]) => {
    // Sin nodo o sin datos, un renglón y no una tarjeta vacía.
    const s = await servidor('anio', undefined, red);
    try {
      const q = await abre(s, { width: 390, lector });
      await q.p.waitForSelector('#luna-halving:not([hidden])', { timeout: 20000 });
      assert.equal((await q.p.innerText('#luna-halving')).trim(), dice);
      assert.ok(await q.p.evaluate(() => document.getElementById('luna-halving').offsetHeight < 90 && !document.querySelector('.lh-escena')));
      await q.cerrar();
    } finally { s.parar(); }
  })]);
}

// (591) Las velas de una prueba: la hora `k` hacia atrás cierra en 77,000 + 100·k y abre en la de antes; dentro de cada una se mueve 50 más.
const velasHasta = (t, faltan = []) => Array.from({ length: 24 }, (_, i) => 23 - i).filter((k) => !faltan.includes(k)).map((k) => { const c = 77000 + 100 * k; return [Math.floor(t / 3600) * 3600 - k * 3600, c + 100, c - 50, c + 150, c]; });
function cuentasDelReloj() {
  const t = Date.parse('2026-12-24T20:30:00-06:00') / 1000, v = vueltaDelPrecio(velasHasta(t), t, 77500), h = (iso) => Date.parse(iso) / 1000;
  assert.deepEqual([v.puntos.length, v.huecos, v.puntos[0].precio, v.puntos.at(-1)], [25, 0, 79400, { ts: t, precio: 77500, ahora: true }], 'veinticuatro horas en punto y ahora');
  assert.deepEqual([v.alto.precio, cuandoFue(v.alto.ts, t), v.bajo.precio, v.bajo.ahora], [79450, 'ayer a las 9\u00a0p.\u00a0m.', 76950, undefined]);
  // Sin precio de ahora no se inventa: la vuelta acaba en la última hora en punto.
  assert.equal(vueltaDelPrecio(velasHasta(t), t, null).puntos.at(-1).ts, h('2026-12-24T20:00:00-06:00'));
  // Las horas que faltan cortan la línea y no se rellenan; si el precio de ahora es el más alto, lo dice.
  const c = vueltaDelPrecio(velasHasta(t, [5, 6, 12]), t, 90000);
  assert.deepEqual([c.huecos, c.puntos.filter((p) => p.corta).length, c.alto], [3, 3, { ts: t, precio: 90000, ahora: true }]);
  // Una lectura de hace unos minutos no deja hueco al cambiar la hora; una de hace una hora, sí.
  assert.deepEqual([600, 3000].map((s) => Boolean(vueltaDelPrecio(velasHasta(t), Math.floor(t / 3600) * 3600 + 3600 + s, 77500).puntos.at(-1).corta)), [false, true]);
  assert.deepEqual(['T12:00', 'T00:00', 'T06:00', 'T18:00'].map((x) => giroDeHora(h(`2026-12-24${x}:00-06:00`))), [0, -180, -90, 90], 'el mediodía arriba, la medianoche abajo, el amanecer a la izquierda');
  assert.deepEqual([['T12:00', 0], ['T00:00', 0], ['T13:00', 0], ['T01:10', 1]].map(([x, m]) => cuandoFue(h(`2026-12-24${x}:00-06:00`), t, !!m)), ['al mediodía', 'a la medianoche', 'a la 1\u00a0p.\u00a0m.', 'a la 1:10\u00a0a.\u00a0m.']);
  assert.deepEqual(['T12:00', 'T00:00', 'T13:00', 'T15:00'].map((x) => haciaCuando(h(`2026-12-24${x}:00-06:00`), t)).concat(haciaCuando(h('2026-12-23T21:00:00-06:00'), t)), ['hacia el mediodía', 'hacia la medianoche', 'hacia la 1\u00a0p.\u00a0m.', 'hacia las 3\u00a0p.\u00a0m.', 'ayer hacia las 9\u00a0p.\u00a0m.']);
  // Las marcas de lo más alto y lo más bajo nunca quedan bajo la manecilla, tampoco a los dos lados de la medianoche.
  assert.deepEqual([[40, 128], [128, 128], [131, 128], [-178, 176], [176, -178]].map(([g, m]) => aparta(g, m)), [40, 117, 139, 187, -189]);
}
/** El aparato, a esa hora de verdad, y lo que contesta el servidor. */
const aLas = (iso, responde) => async (p) => {
  await p.addInitScript((t) => { const D = Date, d = t - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + d); } static now() { return D.now() + d; } }; }, Date.parse(iso));
  await p.route('**/api/precio/horas', responde);
};
async function reloj() {
  cuentasDelReloj();
  const s = await servidor('anio');
  const mira = async (o, iso, faltan, nombre, prueba) => {
    let pedidos = 0;
    // La primera vez las velas vienen en camino: se vuelve a preguntar una vez, y ya no más.
    const q = await abre(s, { diaReal: true, ...o }, aLas(iso, (r) => r.fulfill({ json: pedidos++ ? { cargando: false, velas: velasHasta(Date.parse(iso) / 1000, faltan) } : { cargando: true, velas: [] } })));
    await q.p.waitForSelector('#reloj-precio .rp-dial');
    await q.p.evaluate(() => document.querySelector('.rp-escena').scrollIntoView({ block: 'center' }));
    await q.p.waitForSelector('#reloj-precio[data-listo][data-visible]');
    await q.p.waitForTimeout(o.efectos ? 300 : 2700);
    assert.equal(await quieta(q.p, '#reloj-precio'), 0, 'el reloj no se mueve sin parar');
    await cabe(q.p, '#reloj-precio');
    await q.foto(`reloj-${nombre}`);
    await prueba(q.p);
    assert.equal(pedidos, 2, 'se pregunta una vez y otra más, no en bucle');
    await q.cerrar();
  };
  const dice = (p) => p.innerText('#reloj-precio').then((t) => t.replace(/\s+/g, ' '));
  const lee = (p) => p.innerText('.rp .viva-v').then((t) => t.replace(/\s+/g, ' '));
  const cortes = (p) => p.evaluate(() => document.querySelector('.rp-linea').getAttribute('d').match(/M/g).length);
  try {
    await Promise.all([
      mira({ width: 1920, height: 1080 }, '2026-12-24T20:30:00-06:00', [], '1920', async (p) => {
        assert.match(await dice(p), /\$77,598 ahora, a las 8:30 p\. m\. Lo más alto \$79,450, ayer hacia las 9 p\. m\. Lo más bajo \$76,950, hacia las 8 p\. m\./);
        assert.doesNotMatch(await dice(p), /Donde se corta/);
        assert.deepEqual([await cortes(p), await p.getAttribute('#reloj-precio', 'data-astro')], [1, 'luna']);
        // El mismo precio que enseña el resto de la app, y la manecilla sobre la hora.
        assert.ok((await p.innerText('.g-panel')).includes('$77,598'));
        const giro = await p.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.rp-mano')).transform); return Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI); });
        assert.equal(giro, 128, 'a las 8:30 de la noche la manecilla está abajo a la derecha');
        // Con el ratón se lee la hora que hay debajo; al salir vuelve a ahora.
        const c = await p.locator('.rp-dial').boundingBox();
        await p.mouse.move(c.x + c.width * 0.5, c.y + c.height * 0.12);
        assert.equal(await lee(p), '$77,900 al mediodía');
        await p.mouse.move(c.x + c.width * 0.5, c.y - 200);
        assert.match(await lee(p), /ahora/);
      }),
      mira({ width: 320, height: 640, config: { letra: 'muy-grande' }, efectos: 'ninguno', lector: true }, '2026-12-24T09:02:00-06:00', [5, 6, 12], '320', async (p) => {
        assert.match(await dice(p), /Donde se corta, falta el dato de esa hora\./);
        assert.deepEqual([await cortes(p), await p.getAttribute('#reloj-precio', 'data-astro')], [3, 'sol']);
        // Con el teclado, hora a hora, y lo dice el control.
        await p.focus('.rp-dial');
        await p.keyboard.press('ArrowLeft');
        assert.equal((await p.getAttribute('.rp-dial', 'aria-valuetext')).replace(/\s/g, ' '), '$77,100, a las 9 a. m.');
        await p.keyboard.press('Home');
        assert.match(await lee(p), /^\$79,400 ayer a las 10 a\. m\.$/);
        await p.keyboard.press('Escape');
        assert.match(await lee(p), /ahora/);
      }),
      mira({ width: 390, height: 844, tema: 'oscuro', efectos: 'esenciales' }, '2026-12-24T01:10:00-06:00', [], '390', async (p) => {
        const c = await p.locator('.rp-dial').boundingBox();
        assert.ok(c.width >= 190, `la carátula se toca bien: ${c.width}`);
        const toca = (x, y) => p.locator('.rp-dial').tap({ position: { x: c.width * x, y: c.height * y } }); // espera a que la página esté quieta
        await toca(0.12, 0.5);
        assert.match(await lee(p), /ayer a las 6 a\. m\./);
        await toca(0.5, 0.5);
        assert.match(await lee(p), /ahora/);
      }),
    ]);
    // Sin red en el servidor, un renglón; y no se insiste.
    let n = 0;
    const q = await abre(s, { width: 390, diaReal: true }, aLas('2026-12-24T10:00:00-06:00', (r) => { n++; return r.fulfill({ status: 503, json: { error: 'no' } }); }));
    await q.p.waitForSelector('#reloj-precio:not([hidden])');
    await q.p.evaluate(() => document.querySelector('#reloj-precio').scrollIntoView({ block: 'center' }));
    await q.p.waitForSelector('#reloj-precio.viva-renglon');
    assert.deepEqual([await dice(q.p), n], ['El reloj del precio. Las últimas 24 horas no están disponibles ahora.', 1]);
    await q.cerrar();
  } finally { s.parar(); }
}

// ------------------------------------------------------------ 592 · los farolitos
function cuentasDeFarolitos() {
  const c = (id, fecha, precio, monto = 100, tipo = 'compra') => ({ id, fecha, precio, monto, sats: Math.round((monto / precio) * 1e8), tipo });
  const r = (l) => l.map((x) => Math.round(x * 100) / 100);
  // Una a una: el cambio es el del comprobante, las ventas no cuentan y la cuerda queda donde el precio es el mismo.
  const v = farolitos([c(1, '2026-01-05', 50000), c(2, '2026-01-06', 100000), c(3, '2026-01-07', 200000), c(4, '2026-01-08', 90000, 50, 'venta')], 100000, 10);
  assert.deepEqual([v.junta, v.compras, v.mas, v.menos, v.arriba, v.abajo, r(v.luces.map((l) => l.cambio)), r(v.luces.map((l) => l.alto)), r([v.cuerda])], ['', 3, 1, 1, 100, -50, [100, 0, -50], [1, 0.5, 0], [0.5]]);
  // Todas arriba, todas abajo o todas igual: la cuerda se sigue viendo y nadie se sale.
  for (const p of [40000, 60000, 50000]) { const w = farolitos([c(1, '2026-01-05', 50000), c(2, '2026-01-06', 50010)], p, 10); assert.ok(w.cuerda >= 0 && w.cuerda <= 1 && w.luces.every((l) => l.alto >= 0 && l.alto <= 1), String(p)); }
  // Si no caben: por día, por semana (de lunes a domingo), por mes, por tres meses y por año; al precio promedio de lo que se juntó.
  const diario = Array.from({ length: 800 }, (_, i) => c(i, new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10), 40000 + i * 50));
  assert.deepEqual([800, 200, 30, 10, 3].map((tope) => { const w = farolitos(diario, 60000, tope); return [w.junta, w.luces.length, w.compras]; }), [['', 800, 800], ['una semana', 115, 800], ['un mes', 27, 800], ['tres meses', 9, 800], ['un año', 3, 800]]);
  const [dos] = farolitos([c(1, '2026-01-05', 50000, 100), c(2, '2026-01-05', 100000, 300), c(3, '2026-01-06', 100000)], 100000, 2).luces;
  assert.deepEqual([dos.ids, Math.round(dos.precio), dos.sats], [[1, 2], 80000, 500000]);
}
async function lago() {
  const dice = (p, sel = '#farolitos') => p.innerText(sel).then((t) => t.replace(/\s+/g, ' '));
  const mira = async (s, nombre, o, prueba) => {
    const q = await abre(s, { diaReal: true, ...o });
    await q.p.waitForSelector('#farolitos .fl-mando', { state: 'attached' });
    await q.p.evaluate(() => document.querySelector('.fl-escena').scrollIntoView({ block: 'center' }));
    await q.p.waitForSelector('#farolitos[data-visible][data-listo]');
    await q.p.waitForTimeout(o.efectos ? 300 : 2000);
    assert.equal(await quieta(q.p, '#farolitos'), o.efectos ? 0 : 2, 'solo titila la luz, y solo con todos los efectos');
    // Hay farolitos encendidos en el lienzo, y ninguno se sale de la escena.
    assert.ok(await q.p.evaluate(() => { const c = document.querySelector('.fl-escena canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 230 && d[i + 1] > 170 && d[i + 3] > 200) n++; return n; }) > 300, `se ven los farolitos: ${nombre}`);
    await cabe(q.p, '#farolitos');
    assert.deepEqual(await q.p.evaluate(() => [...document.querySelectorAll('.fl-escena > *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth); }).map((e) => e.className)), [], 'nada sale de la pantalla');
    await prueba(q.p);
    await q.foto(`farolitos-${nombre}`);
    await q.cerrar();
  };
  const con = async (esc, ...casos) => { const s = await servidor(esc); try { await Promise.all(casos.map((c) => mira(s, ...c))); } finally { s.parar(); } };
  await Promise.all([
    con('anio', ['52-1920', { width: 1920, height: 1080 }, async (p) => {
      assert.match(await dice(p), /\d+ de 52 compras valen hoy más que el día en que se hicieron Cada farolito es una compra\..*Toca un farolito para ver su compra\./);
      // Con el teclado, del último hacia atrás; Intro abre su comprobante, que dice lo mismo.
      await p.focus('.fl-mando');
      await p.keyboard.press('ArrowLeft');
      assert.deepEqual([await p.getAttribute('.fl-mando', 'aria-valuenow'), await p.getAttribute('.fl-mando', 'aria-valuemax')], ['51', '52']);
      const texto = await dice(p, '#fl-lee');
      assert.match(texto, /^\d+ \S+ 202\d · [\d,]+ sats a \$[\d,]+ · hoy ([+−][\d.]+%|vale lo mismo)$/);
      await p.keyboard.press('Enter');
      await p.waitForSelector('#d-comp[open]');
      assert.ok((await dice(p, '#d-comp')).includes(texto.match(/[\d,]+ sats/)[0]), 'el comprobante es el de ese farolito');
      await p.keyboard.press('Escape');
    }], ['juntas-320', { width: 320, height: 640, config: { letra: 'muy-grande' }, efectos: 'ninguno', lector: true }, async (p) => {
      assert.match(await dice(p), /Cada farolito junta las compras de un mes\..*Toca un farolito para ver sus compras\./);
      assert.doesNotMatch(await dice(p), /\b(tu|tus|compraste|hiciste)\b/i);
      const c = await p.locator('.fl-mando').boundingBox();
      await p.locator('.fl-mando').click({ position: { x: c.width * 0.7, y: c.height * 0.3 } });
      assert.match(await dice(p, '#fl-lee'), /\d+ compras, [\d,]+ sats a \$[\d,]+ de promedio/);
      const cuantas = Number((await dice(p, '#fl-lee')).match(/(\d+) compras/)[1]);
      await p.click('#fl-abre');
      // Movimientos se abre en esas compras y no en otras.
      await p.waitForFunction(() => /\d/.test(document.querySelector('#l-res').innerText), null, { timeout: 8000 });
      assert.equal(Number((await dice(p, '#l-res')).match(/\d+/)[0]), cuantas, 'las mismas compras que juntaba el farolito');
      await p.click('#periodo-volver');
      await p.waitForFunction(() => document.activeElement.id === 'fl-abre' && document.activeElement.checkVisibility(), null, { timeout: 8000 });
    }]),
    con('miles', ['5000-390', { width: 390, height: 844, tema: 'oscuro', efectos: 'esenciales' }, async (p) => {
      assert.match(await dice(p), /de 5,000 compras[\s\S]*junta las compras de (tres meses|un año)/);
    }]),
    (async () => {
      const s = await servidor('sinprecio');
      try {
        const q = await abre(s, { width: 390, diaReal: true });
        await q.p.waitForSelector('#farolitos.viva-renglon');
        assert.equal(await dice(q.p), 'Los farolitos del lago. Sin el precio de BTC no se sabe a qué altura va cada uno.');
        await q.cerrar();
      } finally { s.parar(); }
    })(),
  ]);
}

try {
  cuentasDeFarolitos();
  // Por tandas: todas las páginas a la vez tardan demasiado en abrir. `SOLO=lago` corre una.
  for (const tanda of [[luna, reloj], [lago]]) await Promise.all(tanda.filter((f) => !process.env.SOLO || process.env.SOLO === f.name).map((f) => f()));
  console.log('Las tarjetas vivas de Gráficos: la luna del halving, el reloj del precio y los farolitos del lago.');
} finally { await b.close(); }
