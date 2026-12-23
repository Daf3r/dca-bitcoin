// (476) El modo foto: el marco cabe y tiene la forma pedida, la foto sale del tamaño que dice, nadie se mueve mientras tanto y al cerrar todo sigue.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('hoy'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const { p, cerrar } = await pagina(b, srv.url, { width: 640, height: 560, dia: '2026-12-22', hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(120_000);
  await p.addInitScript(() => {
    // La foto se queda aquí en vez de bajarse.
    window.fotos = [];
    const crea = URL.createObjectURL;
    URL.createObjectURL = (x) => { if (x instanceof File) window.fotos.push(x); return crea.call(URL, x); };
    HTMLAnchorElement.prototype.click = () => {};
  });
  await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd') && !document.getElementById('am-foto').hidden);
  // Sin tarjeta gráfica cada cuadro tarda: se toca con el teclado y desde la página.
  await p.evaluate(() => document.getElementById('am-foto').click());
  await p.waitForFunction(() => document.activeElement?.id === 'am-marco');
  assert.ok(await p.evaluate(() => ['am-reloj', 'am-mando'].every((k) => getComputedStyle(document.getElementById(k)).visibility === 'hidden')), 'ni el reloj ni los botones estorban');

  const mira = () => p.evaluate(() => { const m = document.getElementById('am-marco').getBoundingClientRect(), c = document.getElementById('am-camara').getBoundingClientRect(); return { forma: m.width / m.height, cabe: m.left >= 0 && m.top >= 0 && m.right <= innerWidth && m.bottom <= c.top, puesto: document.querySelector('#ac-formatos [aria-pressed="true"]').textContent }; });
  for (const [i, forma] of [[0, 1920 / 1080], [1, 1170 / 2532], [2, 1], [3, 1.5]]) {
    await p.evaluate((n) => document.querySelector(`#ac-formatos [data-i="${n}"]`).click(), i);
    const m = await mira();
    assert.ok(m.cabe && Math.abs(m.forma / forma - 1) < 0.02, `${i}: ${JSON.stringify(m)}`);
  }
  // La postal, con luz de noche: del tamaño que dice y más oscura que la de día.
  const saca = async () => {
    const n = await p.evaluate(() => { document.getElementById('ac-guarda').click(); return window.fotos.length; });
    await p.waitForFunction((k) => window.fotos.length > k, n);
    return p.evaluate(async () => {
      const f = window.fotos.at(-1), im = await createImageBitmap(f), c = new OffscreenCanvas(48, 32), x = c.getContext('2d');
      x.drawImage(im, 0, 0, 48, 32);
      const d = x.getImageData(0, 0, 48, 32).data; let luz = 0; const tonos = new Set();
      for (let i = 0; i < d.length; i += 4) { luz += d[i] + d[i + 1] + d[i + 2]; tonos.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`); }
      return { nombre: f.name, tipo: f.type, ancho: im.width, alto: im.height, luz: luz / (d.length / 4) / 3, tonos: tonos.size };
    });
  };
  const dia = await saca();
  assert.deepEqual([dia.nombre, dia.tipo, dia.ancho, dia.alto], ['valle-2026-12-22-2400x1600.jpg', 'image/jpeg', 2400, 1600]);
  assert.ok(dia.tonos > 40, `la foto sale lisa: ${JSON.stringify(dia)}`);
  await p.evaluate(() => { const l = document.getElementById('ac-luz'); l.value = '22'; l.dispatchEvent(new Event('input')); });
  assert.equal(await p.getAttribute('#ac-luz', 'aria-valuetext'), '10:00 p. m.');
  const noche = await saca();
  assert.ok(noche.luz < dia.luz * 0.8, `de noche no oscurece: ${dia.luz} y ${noche.luz}`);

  // Escape cierra solo el modo foto; vuelven el reloj, la hora de verdad y el foco.
  await p.focus('#am-marco');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.activeElement?.id === 'am-foto' && !document.documentElement.hasAttribute('data-am-foto'));
  assert.deepEqual(await p.evaluate(() => [window.libroCielo.hora(), location.pathname, document.getElementById('am-camara').hidden]), [10, '/ambiente', true]);
  await cerrar();
  console.log('OK 476 · modo foto: marco, formatos, luz, tamaño y vuelta');
} finally { srv.parar(); await b.close(); }
