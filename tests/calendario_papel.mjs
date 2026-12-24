// 508 · El calendario para imprimir: doce hojas carta con las fiestas en su día, sin ninguna cifra del libro.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { asuetos, escenas, fiestasPorDia, lunasLlenas, semanas } from '../app/static/hojas-del-ano.js';
import { pagina, servidor } from './segunda_base.mjs';

// Las cuentas: las lunas de 2026 en El Salvador (tres caen el día anterior al de Greenwich), los meses y las fechas que se mueven.
assert.deepEqual(lunasLlenas(2026).map((d) => d.slice(5)), ['01-03', '02-01', '03-03', '04-01', '05-01', '05-31', '06-29', '07-29', '08-27', '09-26', '10-25', '11-24', '12-23']);
for (const [a, m, filas] of [[2026, 1, 4], [2027, 0, 6], [2028, 1, 5]]) assert.equal(semanas(a, m).length, filas);
assert.equal(semanas(2027, 0)[0][5], '2027-01-01'); // un viernes
for (let a = 2026; a < 2034; a++) for (let m = 0; m < 12; m++) assert.equal(semanas(a, m).flat().filter(Boolean).at(-1), new Date(Date.UTC(a, m + 1, 0)).toISOString().slice(0, 10));
const f = fiestasPorDia(2027, '2027-03-28', [], [{ nombre: 'Ana', cumple: '02-29' }, { nombre: 'Luis', cumple: '05-10' }]);
assert.deepEqual([f['2027-03-25'], f['2027-02-28'], f['2027-05-10']], [['Jueves Santo'], ['Cumpleaños de Ana'], ['Día de la Madre', 'Cumpleaños de Luis']]);
assert.deepEqual(fiestasPorDia(2028, '2028-04-16', [], [{ nombre: 'Ana', cumple: '02-29' }])['2028-02-29'], ['Cumpleaños de Ana']);
assert.ok(asuetos(2027, '2027-03-28').includes('2027-03-26') && asuetos(2027, '2027-03-28').length === 11);
assert.deepEqual([escenas('2027-03-28')[2][0], escenas('2028-04-16')[3][0]], ['santa', 'santa']);

const require = createRequire(import.meta.url), { chromium } = require('playwright'), axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const b = await chromium.launch(), s = await servidor('anio');
try {
  const casos = [[1920, 1080, 'claro', '10', {}], [390, 844, 'oscuro', '20', { letra: 'grande' }], [320, 640, 'claro', '10', { contraste: 'alto' }], [844, 390, 'oscuro', '10', {}], [768, 1024, 'claro', '17.8', {}], [2560, 1440, 'oscuro', '20', {}]], ver = async ([width, height, tema, hora, config]) => {
    const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width, height, tema, hora, dia: '2026-12-24', config, lector: width === 390 }), id = `${width}×${height}`;
    await abrir();
    await p.evaluate(() => document.getElementById('pu-fiestas').click());
    assert.equal(await p.locator('#ca-papel').innerText(), 'Calendario 2027 para imprimir');
    await foto(`almanaque-${width}`);
    await p.click('#ca-papel');
    await p.waitForSelector('#d-calendario[open]');
    await p.click('#cl-meses button:nth-child(5)');
    const m = await p.evaluate(() => {
      const d = document.getElementById('d-calendario'), h = d.querySelector('.cl-hoja'), t = h.querySelector('table').getBoundingClientRect(), c = h.getBoundingClientRect();
      return { ancho: d.scrollWidth <= d.clientWidth + 1 && d.querySelector('#cl-cuerpo').scrollWidth <= d.querySelector('#cl-cuerpo').clientWidth + 1, cabe: t.bottom <= c.bottom && c.right <= innerWidth && c.width > 200,
        celdas: [...h.querySelectorAll('td')].filter((x) => x.scrollHeight > x.clientHeight + 1).map((x) => x.innerText), toques: [...d.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().height < 47.5).map((x) => x.id || x.innerText), texto: h.innerText, lista: d.querySelector('#cl-fechas').innerText };
    });
    assert.ok(m.ancho && m.cabe && !m.celdas.length && !m.toques.length, `${id}: ${JSON.stringify(m)}`);
    assert.match(m.lista, /Día de la Madre/);
    assert.ok(!/sats|BTC|\$/.test(m.texto), 'ninguna cifra del libro');
    await foto(`calendario-${width}`);
    // La ventana entra en 0.24 s con un fundido: medir los colores antes de que termine daba un contraste falso de vez en cuando.
    await p.evaluate(() => Promise.all(document.getElementById('d-calendario').getAnimations().map((a) => a.finished)));
    await p.evaluate(axe);
    const faltas = await p.evaluate(async () => (await window.axe.run(document.getElementById('d-calendario'))).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`));
    assert.deepEqual(faltas, [], `${id}: accesibilidad`);
    assert.equal(await p.locator('#cl-antes').isDisabled(), false);
    await p.click('#cl-antes');
    assert.equal(await p.locator('#cl-t').innerText(), 'Calendario 2026');
    assert.equal(await p.locator('#cl-antes').isDisabled(), true);
    await p.click('#cl-despues');
    if (width === 1920) {
      // Doce hojas en doce páginas carta, y ninguna celda se desborda en todo el año.
      await p.evaluate(() => { window.print = () => { window.impresas = document.querySelectorAll('.cl-hoja').length; }; });
      await p.click('#cl-todas');
      await p.waitForFunction(() => window.impresas === 12);
      const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true, ...(process.env.CAPTURAS && { path: `${process.env.CAPTURAS}/calendario.pdf` }) });
      assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, 12, 'doce páginas');
      assert.match(pdf.toString('latin1'), /\/MediaBox \[0 0 612 792\]/, 'tamaño carta');
      assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.cl-hoja td')].filter((x) => x.scrollHeight > x.clientHeight + 1).map((x) => x.innerText)), []);
      await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
      assert.equal(await p.locator('.cl-hoja').count(), 1);
    }
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#d-calendario[open]').count(), 0);
    assert.equal(await p.locator('#d-almanaque[open]').count(), 1);
    await cerrar();
  };
  for (let i = 0; i < casos.length; i += 2) await Promise.all(casos.slice(i, i + 2).map(ver)); // de dos en dos: el CI tiene pocos núcleos
  console.log('508 · El calendario: doce hojas carta, fiestas en su día y seis pantallas.');
} finally { await b.close(); s.parar(); }
