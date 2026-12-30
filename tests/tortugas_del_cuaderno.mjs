// (853) «Las tortugas», en el cuaderno de la montaña tortuga: dice bien quién sube y a qué hora, al tocar a una queda anotada una sola vez, y en los demás mapas no sale.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { avisoDePlaya, delante, PAPELES, SENAS, TORTUGAS } from '../app/static/tortugas.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

// Un año entero, cada siete minutos: siempre hay algo que decir, y si anuncia a una, sube de verdad a esa hora.
assert.deepEqual(PAPELES.toSorted(), Object.keys(TORTUGAS).toSorted());
const dia = (/** @type {number} */ i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), oidas = new Set();
for (let i = 0; i < 365; i++) for (let s = 0; s < 86400; s += 420) {
  const t = avisoDePlaya(dia(i), s, (k) => `«${k}»`), m = /es «(\w+)», a las (\d+):(\d+) de la (noche|madrugada)/.exec(t);
  assert.ok(t.endsWith('.') && !/undefined|NaN/.test(t), `${dia(i)} · ${s}: ${t}`);
  oidas.add(t.split(/[:,«]/)[0]);
  if (!m) continue;
  const de = (Number(m[2]) + (m[4] === 'noche' ? 12 : 0)) * 3600 + Number(m[3]) * 60, suya = delante(dia(de > s ? i : i + 1)).some((v) => v.k === m[1] && v.de === de);
  assert.ok(suya, `${dia(i)} · ${s}: ${t}`);
}
assert.equal(oidas.size, 7, [...oidas].join(' · ')); // la próxima, la de ahora, la arribada (antes, mientras y entre las dos tandas), las tortuguitas y el circo

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 560, dia: '2026-12-26', hora: '10.25', config: { tresd: '3d' } });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  const cuaderno = async () => {
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    await p.evaluate(() => document.getElementById('m-fauna')?.click());
    await p.waitForFunction(() => document.getElementById('fa-gato')?.innerText.includes('de 14'));
  };
  await abrir();
  await cuaderno();
  assert.equal(await p.locator('#fa-tortugas').isHidden(), true, 'en el valle no hay tortugas que buscar');

  await p.goto(`${srv.url}/?mundo=tortuga`);
  await cuaderno();
  const hoja = p.locator('#fa-tortugas'), boton = (/** @type {string} */ k) => hoja.locator(`[data-cual="${k}"]`);
  await hoja.locator('#tt-hoy').waitFor();
  assert.match(await hoja.innerText(), /0 de 7[\s\S]*La próxima en subir a la playa de adelante es la prieta, a las 7:12 de la noche/);
  await boton('baule').click();
  assert.equal(await hoja.locator('#tt-dice').innerText(), `Todavía no la conoces. ${SENAS.baule[1]}`);
  // Tocan a la montaña en el valle: dice su nombre y queda en el cuaderno, una sola vez.
  await p.locator('#fa-cerrar').click();
  await p.waitForSelector('#d-fauna:not([open])', { state: 'attached' });
  const toca = () => p.evaluate(() => {
    const l = document.querySelector('.escena > canvas.valle-3d'), c = l?.getBoundingClientRect(), d = document.querySelector('.v3-dice');
    if (d) d.textContent = '';
    for (let y = 0.2; c && y < 0.8; y += 0.03) for (let x = 0.3; x < 0.8; x += 0.03) { l?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: c.left + c.width * x, clientY: c.top + c.height * y })); if (/Marea/.test(d?.textContent ?? '')) return true; }
    return false;
  });
  assert.equal(await toca(), true, 'no se pudo tocar a Marea');
  await p.waitForFunction(() => /¡Marea! Queda en el cuaderno · 1 de 7/.test(document.querySelector('.v3-dice')?.textContent ?? ''));
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('libro.tortugas') ?? '{}')), { mama: '2026-12-26' });
  assert.equal(await toca(), true);
  assert.equal(await p.evaluate(() => document.querySelector('.v3-dice')?.textContent), 'Marea');
  await cuaderno();
  await p.waitForFunction(() => document.getElementById('fa-tortugas')?.innerText.includes('1 de 7'));
  await boton('mama').click();
  assert.match(await hoja.locator('#tt-dice').innerText(), /^Marea, la montaña\. La conociste el 26 dic 2026\./);
  await cerrar();
  console.log('OK 853 · las tortugas del cuaderno: quién sube y cuándo, y a cuáles ya se conoce');
} finally { srv.parar(); await b.close(); }
