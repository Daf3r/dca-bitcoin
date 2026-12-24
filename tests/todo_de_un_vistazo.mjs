// (483) «Todo de un vistazo»: las cuentas de los cuatro gráficos y la ventana: comparten el día, se recorre con el teclado y cabe entera.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { diasDelVistazo, indiceDe, leerDia } from '../app/static/vistazo-cuentas.js';
import { pagina, servidor } from './segunda_base.mjs';

// ── Las cuentas ──
const c = (fecha, sats, monto, antes = { satsAcum: 0, inv: 0 }, tipo = 'compra') => ({ fecha, tipo, sats, monto, precio: (monto * 1e8) / sats, satsAcum: antes.satsAcum + (tipo === 'venta' ? -sats : sats), inv: antes.inv + (tipo === 'venta' ? -monto : monto) });
const a = c('2026-01-02', 100000, 100), b = c('2026-01-04', 100000, 50, a), items = [a, b];
const historico = ['01', '02', '03', '04', '05', '06'].map((d, i) => [`2026-01-${d}`, 100000 - i * 10000]);
const dias = diasDelVistazo(items, historico, 40000, '2026-01-07', 0);
assert.deepEqual(dias.map((d) => d.fecha.slice(8)), ['02', '03', '04', '05', '06', '07'], 'desde la primera compra hasta hoy, un renglón por día');
assert.deepEqual(dias.map((d) => d.sats), [100000, 100000, 200000, 200000, 200000, 200000]);
assert.deepEqual(dias.map((d) => d.compra), [100000, 0, 100000, 0, 0, 0], 'cada compra, en su día');
assert.deepEqual([dias[0].costo, dias.at(-1).costo, dias.at(-1).valor, dias.at(-1).vivo], [100000, 75000, 80, true]);
assert.equal(diasDelVistazo(items, historico, 40000, '2026-01-07', 3)[0].fecha, '2026-01-04', 'el rango recorta, y la compra de ese día se ve');
assert.deepEqual([indiceDe(dias, '2020-01-01'), indiceDe(dias, '2026-01-05'), indiceDe(dias, '2030-01-01')], [0, 3, 5]);
const hoy = leerDia(dias, 5), dia2 = leerDia(dias, 2, { elegido: true }), suyo = leerDia(dias, 2, { elegido: true, libro: true });
assert.deepEqual([hoy.fecha, hoy.paneles.sats[0], hoy.tono], ['Hoy', '200,000', 'baja']);
assert.match(dia2.paso, /^Compraste 100,000 sats$/);
assert.match(suyo.paso, /^Compra de 100,000 sats$/);
assert.doesNotMatch(suyo.frase, /\b(tu|tus|compraste|pusiste)\b/i, 'a quien solo mira no se le tutea');
assert.match(dia2.paneles.precio[1], /desde entonces$/);

// ── La ventana ──
const srv = await servidor('anio'), nav = await chromium.launch(), axe = await readFile(new URL('./node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
try {
  for (const [width, height, lector, tema, hora] of [[1920, 1080, false, 'oscuro', '20'], [1280, 720, true, 'claro', '15']]) {
    const { p, abrir, foto, cerrar } = await pagina(nav, srv.url, { width, height, lector, tema, hora, movil: false });
    await abrir();
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.click('#vz-abrir');
    await p.waitForSelector('#d-vistazo[open] .vz-panel svg');
    await foto(`vistazo-${width}`);
    const lee = () => p.evaluate(() => ({ dia: document.querySelector('.vz-dia b').textContent, cifras: [...document.querySelectorAll('.vz-cifra > b')].map((n) => n.textContent), puntos: [...document.querySelectorAll('.vz-panel')].map((n) => n.querySelector('.lienzo > .vz-punto:last-child').getBoundingClientRect().x - n.getBoundingClientRect().x) }));
    const juntos = ({ puntos }) => assert.ok(Math.max(...puntos) - Math.min(...puntos) < 1, `el mismo día cae en la misma vertical: ${puntos}`);
    const antes = await lee();
    assert.equal(antes.dia, 'Hoy');
    assert.ok(antes.cifras.length === 4 && antes.cifras.every(Boolean), JSON.stringify(antes));
    juntos(antes);
    assert.ok(await p.evaluate(() => { const d = document.getElementById('d-vistazo'); return d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth; }), 'cabe entera, sin deslizar');
    if (lector) assert.doesNotMatch(await p.innerText('#d-vistazo'), /\b(tu|tus|pusiste)\b/i);
    // Con el teclado: un día atrás, un mes atrás, y al último.
    await p.keyboard.press('ArrowLeft');
    const ayer = await lee();
    assert.equal(ayer.dia, '11 dic 2026');
    await p.keyboard.press('PageUp');
    const mes = await lee();
    assert.notDeepEqual(mes.cifras, ayer.cifras, 'los cuatro cambian con el día');
    juntos(mes);
    assert.match(await p.evaluate(() => document.querySelector('#d-vistazo .sr').textContent), /^\d+ \w+ 2026\. .+Precio \$/, 'se anuncia en una frase');
    await p.click('.vz-hoy');
    assert.equal((await lee()).dia, 'Hoy');
    // Con el ratón: el día de debajo en los cuatro; el clic lo fija y otro lo suelta.
    const caja = await p.locator('[data-panel="costo"] .lienzo').boundingBox();
    await p.mouse.move(caja.x + caja.width * 0.5, caja.y + 60);
    const medio = await lee();
    assert.notEqual(medio.dia, 'Hoy');
    juntos(medio);
    await p.mouse.down(); await p.mouse.up();
    await p.mouse.move(caja.x + 200, 20);
    assert.equal((await lee()).dia, medio.dia, 'fijado: se queda al apartar el ratón');
    await p.click('#d-vistazo [data-r="30"]');
    assert.equal((await lee()).dia, 'Hoy', 'un día fuera del rango nuevo se suelta');
    await p.evaluate(axe);
    assert.deepEqual(await p.evaluate(async () => (await axe.run('#d-vistazo', { resultTypes: ['violations'] })).violations.map((v) => [v.id, v.nodes[0].target])), []);
    // Con la ventana estrecha, uno debajo de otro y nada se sale.
    await p.setViewportSize({ width: 700, height: 900 });
    await p.waitForFunction(() => Math.abs(document.querySelector('.vz-panel svg').clientWidth - document.querySelector('.vz-panel .lienzo').clientWidth) < 2);
    const cajas = await p.evaluate(() => [...document.querySelectorAll('.vz-panel')].map((n) => { const r = n.getBoundingClientRect(); return [r.x, r.right, r.y, r.bottom]; }));
    assert.ok(cajas.every(([x, r, y], i) => x >= 0 && r <= 700 && (!i || y >= cajas[i - 1][3])), `apilados: ${JSON.stringify(cajas)}`);
    await p.setViewportSize({ width, height });
    // Desde 1600 px el botón se muda a la columna ancha: se espera a que esté en su sitio y a que la página se haya pintado así.
    await p.waitForFunction((ancha) => document.documentElement.hasAttribute('data-ancha') === ancha, width >= 1600);
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.waitForFunction(() => getComputedStyle(document.getElementById('vz-abrir')).display !== 'none'); // a 700 px el botón no se ofrece: al cerrar, el foco vuelve a él solo si ya se ve
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.getElementById('d-vistazo').open && document.activeElement.id === 'vz-abrir');
    await cerrar();
  }
  // En el teléfono no se ofrece: ahí los gráficos van de uno en uno.
  const { p, abrir, cerrar } = await pagina(nav, srv.url, { width: 390, height: 844 });
  await abrir();
  await p.click('#pestanas [data-pestana="graficos"]');
  assert.equal(await p.isVisible('#vz-abrir'), false);
  await cerrar();
  console.log('Todo de un vistazo: las cuentas, el día compartido, el teclado y la ventana, en orden.');
} finally { await nav.close(); srv.parar(); }
