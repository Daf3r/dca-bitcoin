// (590 a 592) Las tarjetas vivas de Gráficos: la luna del halving, el reloj del precio y los farolitos del lago. Lo que dicen sale de los datos
// de siempre, caben en el teléfono y con la letra más grande, y no se mueven sin «todos» los efectos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
const abre = async (s, opciones) => {
  const q = await pagina(b, s.url, opciones);
  await q.abrir();
  assert.equal(await q.p.evaluate(() => performance.getEntriesByType('resource').some((e) => /graficos-vivos|foto-luna/.test(e.name))), false, 'nada de esto se pide al abrir la app');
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
        assert.ok(await m.p.evaluate(() => { const [e, a] = ['.lh-escena', '.lh-astro'].map((x) => document.querySelector(x).getBoundingClientRect()); return a.width > 90 && a.left > e.left && a.right < e.right && a.top > e.top; }), 'la luna cabe entera en su cielo');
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

try {
  await luna();
  console.log('Las tarjetas vivas de Gráficos: la luna del halving.');
} finally { await b.close(); }
