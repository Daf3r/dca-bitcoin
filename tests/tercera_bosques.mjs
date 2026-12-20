import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch(), srv = await servidor('mil');
try {
  for (const [width, tema, lector] of [[390, 'oscuro', false], [320, 'claro', true], [1440, 'claro', false]]) {
    const {p, abrir, cerrar, foto} = await pagina(browser, srv.url, {width, tema, lector});
    await abrir();
    await p.click('#pestanas [data-pestana="historia"]');
    await p.click('#dh-bosque summary');
    await p.click('#dh-comparar');
    await p.waitForTimeout(710);
    assert.equal(await p.locator('.db-lamina').count(), 2);
    const escena=await p.locator('#db-paisaje').evaluate(paisaje=>{
      const pies=paisaje.querySelector('#db-oso').getBoundingClientRect().bottom;
      return [...paisaje.querySelectorAll('.db-lamina')].map((capa,i)=>{
        const arboles=[...capa.querySelectorAll('.db-pino')];
        const activos=document.querySelectorAll('#db-filas td:nth-child('+(i+2)+') .db-mes').length;
        return {activos, cantidad:arboles.length, libres:arboles.every(e=>e.getBoundingClientRect().top>=pies-1)};
      });
    });
    for (const capa of escena) {
      assert.equal(capa.cantidad,capa.activos,'cada mes con compras tiene su abeto');
      assert.ok(capa.libres,'el oso se queda en el mirador por encima de los datos');
    }
    const a = await p.inputValue('#db-antes'), b = await p.inputValue('#db-despues');
    assert.ok(a < b);
    await foto('bosques-' + width);
    await p.evaluate(axe.source);
    async function revisar() {
      const problemas = await p.evaluate(async () => {
        const r = await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']});
        return r.violations.map(v => [v.id, v.nodes.slice(0,2).map(n => [n.target,n.failureSummary.slice(0,180)])]);
      });
      assert.deepEqual(problemas, []);
      assert.equal(await p.locator('#d-bosques').evaluate(d => d.scrollWidth <= d.clientWidth), true);
    }
    await revisar();
    await p.locator('#db-regla').press('End');
    assert.equal(await p.getAttribute('#db-regla', 'aria-valuetext'), a);
    await p.locator('#db-regla').press('Home');
    assert.equal(await p.getAttribute('#db-regla', 'aria-valuetext'), b);
    await p.click('#db-mandos [data-pos="50"]');
    assert.equal(await p.inputValue('#db-regla'), '50');
    const anio = await p.locator('#db-antes option').first().getAttribute('value');
    await p.selectOption('#db-antes', anio);
    await p.selectOption('#db-despues', String(Number(anio) + 1));
    await p.click('#db-lista');
    assert.equal(await p.locator('#db-filas tr').count(), 13);
    assert.match(await p.innerText('#db-datos'), /sats/);
    await revisar();
    await p.click('#db-sin');
    assert.doesNotMatch(await p.innerText('#d-bosques'), /\d|sats|BTC/);
    await revisar();
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-comparar:focus');
    await p.waitForSelector('#db-dibujos svg', {state: 'detached'});
    assert.equal(await p.locator('#db-filas tr, #db-opciones option').count(), 0);
    await cerrar();
    console.log(width, '· dos bosques, años, regla, lista, privacidad, foco y tres estados de axe');
  }
} finally { await browser.close(); srv.parar(); }
