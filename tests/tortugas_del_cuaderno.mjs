// (853) «Las tortugas», en el cuaderno de la montaña tortuga: dice bien quién sube y a qué hora, las siete salen desde el primer día con su foto y su nombre,
// «Verlas en el valle» lleva a la playa y al tocar a una dice su nombre, sin guardar nada. En los demás mapas no sale.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { avisoDePlaya, delante, PAPELES, QUIENES, TORTUGAS } from '../app/static/tortugas.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

// Un año entero, cada siete minutos: siempre hay algo que decir, y si anuncia a una, sube de verdad a esa hora.
assert.deepEqual(PAPELES.toSorted(), Object.keys(TORTUGAS).toSorted());
const dia = (/** @type {number} */ i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), oidas = new Set();
for (let i = 0; i < 365; i++) for (let s = 0; s < 86400; s += 420) {
  const { dice, ahora } = avisoDePlaya(dia(i), s), m = /^(?:Mañana )?(\p{L}+)(?:, la baule,)? sube a la playa a las (\d+):(\d+) de la (noche|madrugada)\.$/u.exec(dice), en = `${dia(i)} · ${s}: ${dice}`;
  assert.ok(dice.endsWith('.') && !/undefined|NaN/.test(dice), en);
  const aqui = delante(dia(i)).find((v) => s >= v.de && s < v.de + 480); // si una está en la playa, es de ella de quien se habla
  if (aqui) assert.match(dice, new RegExp(`^Ahora mismo ${TORTUGAS[aqui.k]}`), en);
  assert.equal(Boolean(ahora), dice.startsWith('Ahora mismo'), en);
  oidas.add(m ? `sube${dice.startsWith('Mañana') ? ' mañana' : ''}` : dice.replace(/a las .*|\p{Lu}\p{L}+(?:, la baule,)? está/gu, ''));
  if (!m) continue;
  const de = (Number(m[2]) + (m[4] === 'noche' ? 12 : 0)) * 3600 + Number(m[3]) * 60, k = PAPELES.find((q) => TORTUGAS[q] === m[1]);
  assert.ok(delante(dia(dice.startsWith('Mañana') ? i + 1 : i)).some((v) => v.k === k && v.de === de) && (dice.startsWith('Mañana') || de > s), en);
}
assert.equal(oidas.size, 8, [...oidas].join(' · ')); // la que sube hoy, la de mañana, la de ahora, la arribada (antes, mientras y entre las dos tandas), las tortuguitas y el circo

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
  const hoja = p.locator('#fa-tortugas');
  await hoja.locator('#tt-hoy').waitFor();
  assert.equal(await hoja.locator('#tt-hoy').innerText(), 'Canela sube a la playa a las 7:12 de la noche.');
  assert.deepEqual(await hoja.locator('li').evaluateAll((l) => l.map((e) => [...e.querySelectorAll('b, span, p')].map((q) => q.textContent))), PAPELES.map((k) => [TORTUGAS[k], ...QUIENES[k]]));
  assert.doesNotMatch(await hoja.innerText(), /\?|de 7|conoc|cuaderno/i, 'no hay nada que llenar');
  assert.equal(await hoja.locator('button').count(), 1);
  // Tocan a la montaña en el valle: dice su nombre y nada más.
  await p.locator('#fa-cerrar').click();
  await p.waitForSelector('#d-fauna:not([open])', { state: 'attached' });
  const toca = () => p.evaluate(() => {
    const l = document.querySelector('.escena > canvas.valle-3d'), c = l?.getBoundingClientRect(), d = document.querySelector('.v3-dice');
    if (d) d.textContent = '';
    for (let y = 0.2; c && y < 0.8; y += 0.03) for (let x = 0.3; x < 0.8; x += 0.03) { l?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: c.left + c.width * x, clientY: c.top + c.height * y })); if (/Marea/.test(d?.textContent ?? '')) return true; }
    return false;
  });
  assert.equal(await toca(), true, 'no se pudo tocar a Marea');
  assert.equal(await p.evaluate(() => document.querySelector('.v3-dice')?.textContent), 'Marea');
  assert.equal(await p.evaluate(() => localStorage.getItem('libro.tortugas')), null);
  // Y el botón lleva la cámara a la playa.
  await cuaderno();
  await hoja.locator('#tt-ver').click();
  await p.waitForSelector('#d-fauna:not([open])', { state: 'attached' });
  await p.waitForSelector('#d-recorrido[open][data-lugar="laguna"]');
  await cerrar();
  console.log('OK 853 · las tortugas del cuaderno: las siete, quién sube y cuándo, y el camino a la playa');
} finally { srv.parar(); await b.close(); }
