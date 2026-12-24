// (478) El valle en una ventanita: el lienzo se muda y sigue pintando, la página se queda con el dibujo, y al cerrarla todo vuelve.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('hoy'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 600, dia: '2026-12-22', hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(150_000);
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await abrir();
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  assert.equal(await p.evaluate(() => 'documentPictureInPicture' in window), true, 'este navegador abre ventanitas');
  // Se abre desde el recorrido, como la abre una persona. Sin tarjeta gráfica un clic de verdad tarda: se toca desde la página.
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.waitForSelector('#d-recorrido[open] .valle-3d', { state: 'attached' });
  assert.equal(await p.evaluate(() => document.querySelector('.rv-mini').hidden), false);
  await p.evaluate(() => document.querySelector('.rv-mini').click());
  await p.waitForFunction(() => window.documentPictureInPicture.window?.document.querySelector('canvas'));
  const fuera = await p.evaluate(() => {
    const d = window.documentPictureInPicture.window.document;
    return { recorrido: document.getElementById('d-recorrido').open, tresd: document.documentElement.hasAttribute('data-tresd'), lienzos: document.querySelectorAll('.valle-3d').length, dibujo: document.querySelectorAll('#montana svg').length > 0, dato: d.querySelector('.vt-dato').textContent, texto: d.body.textContent, lugar: d.querySelector('.vt-lugar').textContent };
  });
  assert.deepEqual([fuera.recorrido, fuera.tresd, fuera.lienzos, fuera.dibujo, fuera.lugar], [false, false, 0, true, 'La plaza'], 'la página se queda con el dibujo');
  assert.match(fuera.dato, /^\$[\d,]+\d{1,2}:\d\d/, 'el precio y la hora');
  assert.ok(!/sats|BTC tuyo|saldo/i.test(fuera.texto), 'nada del libro');
  // Sigue vivo: el lienzo cambia entre un cuadro y otro, y al tocar va al lugar siguiente.
  // El lienzo solo se puede leer en el mismo cuadro en que se pinta: se mira justo después.
  await p.evaluate(() => {
    const w = window.documentPictureInPicture.window, pide = w.requestAnimationFrame.bind(w), c = w.document.querySelector('canvas'), x = new OffscreenCanvas(64, 40).getContext('2d', { willReadFrequently: true });
    window.vistas = new Set();
    w.requestAnimationFrame = (f) => pide((t) => {
      f(t);
      x.clearRect(0, 0, 64, 40);
      x.drawImage(c, 0, 0, 64, 40);
      const d = x.getImageData(0, 0, 64, 40).data;
      if (d[3]) window.vistas.add(d.join());
    });
  });
  await p.evaluate(() => window.documentPictureInPicture.window.document.querySelector('button').click());
  assert.equal(await p.evaluate(() => window.documentPictureInPicture.window.document.querySelector('.vt-lugar').textContent), 'La escuela');
  await p.waitForFunction(() => window.vistas.size >= 3); // la cámara viaja y el pueblo se mueve
  // Al cerrarla, el valle vuelve a la portada.
  await p.evaluate(() => window.documentPictureInPicture.window.close());
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  assert.equal(await p.evaluate(() => document.querySelector('.v3-rotulos').hidden), false);
  assert.deepEqual(errores, []);
  await cerrar();
  console.log('OK 478 · ventanita: se muda, sigue viva y vuelve');
} finally { srv.parar(); await b.close(); }
