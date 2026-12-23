// (472) Viajar por el año en el Modo ambiental: ir a otro día, ver un día en medio minuto y volver a hoy, sin guardar nada. Con el dibujo, sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1280, height: 800, dia: '2026-12-22', hora: '16.5' });
  // La vuelta sola a los diez minutos se adelanta: se guarda lo que iba a pasar y se llama cuando toca.
  await p.addInitScript(() => { const de = window.setTimeout; window.setTimeout = (f, ms, ...r) => { if (ms === 600_000) window.vuelveSola = f; return de(f, ms, ...r); }; });
  const estado = () => p.evaluate(() => ({ dia: window.libroCielo.dia(), hora: window.libroCielo.hora(), abierto: !document.getElementById('am-viaje')?.hidden, que: document.getElementById('av-que')?.textContent, fecha: document.getElementById('av-fecha')?.textContent, guardado: [localStorage.getItem('libro.dia'), localStorage.getItem('libro.hora')], foco: document.activeElement?.id }));
  const hasta = (f, x) => p.waitForFunction(f, x);
  await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });

  // Se abre desde la fecha, con el teclado: el foco va al año.
  await p.focus('#am-viajar');
  await p.keyboard.press('Enter');
  await hasta(() => document.activeElement?.id === 'av-dia');
  assert.equal(await p.getAttribute('#am-viajar', 'aria-expanded'), 'true');
  assert.match((await estado()).fecha, /^Hoy, martes 22 de diciembre/);
  // Los días de fiesta están marcados y se salta de uno a otro, también al año que viene.
  assert.ok(await p.locator('.av-anio path').count() >= 10);
  await p.click('[aria-label="Fiesta siguiente"]');
  await hasta(() => window.libroCielo.dia() !== '2026-12-22');
  const uno = await estado();
  assert.ok(uno.dia > '2026-12-22' && uno.que && uno.que !== 'Un día cualquiera en el valle', JSON.stringify(uno));
  for (let i = 0; i < 3; i++) await p.click('[aria-label="Fiesta siguiente"]');
  await hasta(() => window.libroCielo.dia() > '2027-01-01');
  await p.click('[aria-label="Fiesta anterior"]');

  // El año se mueve con la barra; el reloj grande y el paisaje van a ese día.
  await p.fill('#av-dia', '258');
  await hasta(() => window.libroCielo.dia() === '2027-09-15');
  assert.equal((await estado()).que, 'Independencia');
  assert.match(await p.getAttribute('#av-dia', 'aria-valuetext'), /15 de septiembre de 2027\. Independencia/);
  await p.fill('#av-hora', '20');
  await hasta(() => window.libroCielo.hora() === 20);
  assert.match(await p.textContent('#am-reloj'), /8:00/);

  // Un día en medio minuto: empieza de madrugada y, al parar, vuelve a la hora que estaba.
  await p.click('#av-pasa');
  await hasta(() => window.libroCielo.hora() > 4.5 && window.libroCielo.hora() < 19);
  assert.equal(await p.getAttribute('#av-pasa', 'aria-pressed'), 'true');
  await p.click('#av-pasa');
  await hasta(() => window.libroCielo.hora() === 20);
  assert.equal(await p.textContent('#av-pasa span'), 'El día en medio minuto');

  // Nada de eso se guarda, y se vuelve a hoy con un botón…
  assert.deepEqual((await estado()).guardado, ['2026-12-22', '16.5']);
  await p.click('#av-hoy');
  await hasta(() => window.libroCielo.dia() === '2026-12-22');
  assert.ok(await p.isHidden('#av-hoy'), 'en hoy no hay adónde volver');
  // …o solo, a los diez minutos sin tocar nada.
  await p.fill('#av-dia', '46');
  await hasta(() => window.libroCielo.dia() === '2026-02-15');
  await p.evaluate(() => window.vuelveSola());
  await hasta(() => window.libroCielo.dia() === '2026-12-22' && document.getElementById('am-viaje').hidden);

  // Escape cierra el mando, no la pantalla, y el foco vuelve a la fecha.
  await p.focus('#am-viajar');
  await p.keyboard.press('Enter');
  await hasta(() => document.activeElement?.id === 'av-dia');
  await p.keyboard.press('Escape');
  await hasta(() => document.activeElement?.id === 'am-viajar');
  assert.equal(new URL(p.url()).pathname, '/ambiente');

  // Con la dirección se llega a un día; una fecha imposible se queda en hoy, y en la sala no se viaja.
  await p.goto(`${srv.url}/ambiente?dia=2027-09-15`, { waitUntil: 'load' });
  await hasta(() => window.libroCielo.dia() === '2027-09-15' && window.libroCielo.hora() === 10);
  await p.goto(`${srv.url}/ambiente?dia=2027-13-40`, { waitUntil: 'load' });
  await hasta(() => document.querySelector('#am-viajar')?.disabled === false);
  assert.equal(await p.evaluate(() => window.libroCielo.dia()), '2026-12-22');
  await p.goto(`${srv.url}/ambiente/tv?dia=2027-09-15`, { waitUntil: 'load' });
  await hasta(() => document.getElementById('am-viajar').disabled);
  assert.equal(await p.evaluate(() => window.libroCielo.dia()), '2026-12-22');

  // El almanaque lleva al día que enseña.
  await abrir('/?motor=svg');
  await p.evaluate(() => document.getElementById('dh-fiestas').click());
  await p.click('[data-dia="amistad"]');
  assert.equal(await p.getAttribute('#ca-ver', 'href'), '/ambiente?dia=2026-02-14');
  await cerrar();
  console.log('OK 472 · viajar por el año, un día en medio minuto, vuelta a hoy y almanaque');
} finally { await b.close(); srv.parar(); }
