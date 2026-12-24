// (535) Los menús cambian con la estación: cada época cuelga lo suyo del borde de las tarjetas, cabe en el relleno y no tapa ningún título.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const s = await servidor('anio'), b = await chromium.launch();
const mira = async (p, pestana) => {
  if (pestana !== 'resumen') await p.click(`button[data-pestana="${pestana}"]`);
  return p.evaluate(() => [...document.querySelectorAll('.tramo, .esta-semana, .capsulas, .g-panel, .prom, .dolar, .dh-portada')].filter((e) => e.checkVisibility()).map((e) => {
    const t = getComputedStyle(e, '::before'), c = e.getBoundingClientRect(), hay = t.content === '""' && t.display !== 'none', alto = hay ? parseFloat(t.height) : 0;
    // Ningún texto ni botón empieza dentro de la tira.
    const pisa = hay ? [...e.querySelectorAll('h2, h3, p, strong, button, a')].filter((q) => q.checkVisibility() && q.innerText.trim() && q.getBoundingClientRect().height > 1).filter((q) => {
      const r = document.createRange(); r.selectNodeContents(q); const l = r.getBoundingClientRect(); return l.width > 1 && l.top - c.top < alto - 7;
    }).map((q) => q.innerText.slice(0, 30)) : [];
    return { cual: e.className.split(' ')[0], que: hay ? (t.backgroundImage.match(/borde-([\w-]+)\.webp/)?.[1] ?? 'nada') : '', alto, pisa };
  }));
};
const uno = async (dia, width, height, config = {}, tema = 'claro', hora = '15') => {
  const q = await pagina(b, s.url, { width, height, dia, hoy: dia, hora, tema, config });
  await q.abrir();
  const todo = [...await mira(q.p, 'resumen'), ...await mira(q.p, 'graficos'), ...await mira(q.p, 'historia')];
  await q.cerrar();
  return todo;
};
try {
  const casos = [['2026-11-12', 'hojas'], ['2026-12-24', 'luces'], ['2026-08-03', 'picado'], ['2026-06-20', 'gotas']];
  await Promise.all([[390, 844], [1920, 1080]].map(async ([an, al]) => {
    for (const [dia, que] of casos) {
      const l = await uno(dia, an, al), con = l.filter((x) => x.que);
      assert.ok(con.length >= 4 && con.every((x) => x.que === que), `${dia} a ${an}: ${JSON.stringify(l)}`);
      assert.deepEqual(con.filter((x) => x.pisa.length), [], `${que} a ${an} px pisa un texto`);
    }
  }));
  // Las luces se encienden de noche y en el tema oscuro. Con letra muy grande tampoco tapan nada.
  const noche = await uno('2026-12-24', 390, 844, { letra: 'muy-grande' }, 'oscuro');
  assert.ok(noche.filter((x) => x.que).every((x) => x.que === 'luces-noche' && !x.pisa.length), JSON.stringify(noche));
  // Con alto contraste, sin efectos o fuera de época, la tarjeta va limpia.
  for (const [dia, config] of [['2026-12-24', { contraste: 'alto' }], ['2026-12-24', { efectos: 'ninguno' }], ['2027-03-10', {}]]) assert.ok((await uno(dia, 390, 844, config)).every((x) => !x.que), `${dia} ${JSON.stringify(config)}`);
  console.log('Los menús cambian con la estación: cuatro épocas, en teléfono y monitor.');
} finally { await b.close(); s.parar(); }
