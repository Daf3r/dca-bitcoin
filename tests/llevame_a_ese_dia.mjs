// (479) Del comprobante al valle de ese día: el enlace lleva la fecha y la altura en el camino, sin una cifra, y el valle la respeta.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('anio'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 390, height: 844 });
  await abrir();
  const datos = await p.evaluate(async () => {
    const de = (n) => document.querySelector(`link[href^="/${n}.js"]`)?.href ?? performance.getEntriesByType('resource').find((x) => x.name.includes(`/${n}.js`)).name;
    const { R } = await import(de('estado')), { abrirComprobante } = await import(de('comprobante')), { altitud, escalaMontana } = await import(de('lib'));
    const c = R.items.filter((x) => x.tipo === 'compra')[20];
    abrirComprobante(`c${c.id}`);
    return { fecha: c.fecha, alto: altitud(c.satsAcum, escalaMontana(R.sats, 3)) };
  });
  await p.waitForSelector('#d-comp[open]');
  const href = await p.getAttribute('#cp-dia', 'href');
  assert.equal(href, `/ambiente?dia=${datos.fecha}&alto=${datos.alto.toFixed(3)}`);
  await p.waitForFunction(() => document.getElementById('cp-dia').getBoundingClientRect().height >= 47.5); // cuando acaba de abrirse
  await cerrar();

  // Al llegar en 3D: la cámara va al camino y lo dice; al volver a hoy, el caminante sube otra vez con las horas.
  const v = await pagina(b, srv.url, { width: 560, height: 460, hora: '10', config: { tresd: '3d' } });
  v.p.setDefaultTimeout(150_000);
  await v.p.goto(srv.url + href, { waitUntil: 'load' });
  // El letrero se retira solo: se lee entero en cuanto sale.
  const dice = await (await v.p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd') && document.querySelector('#am-cartel h2')?.textContent === 'Hasta aquí' && document.getElementById('am-cartel').textContent)).jsonValue();
  assert.match(dice, /A esta altura del camino se llegó ese día/);
  assert.ok(!/sats|\$/.test(await v.p.innerText('body')), 'sin una cifra del libro');
  await v.p.evaluate(() => document.getElementById('av-hoy').click());
  await v.p.waitForFunction((d) => window.libroCielo.dia() !== d, datos.fecha);
  await v.cerrar();
  console.log('OK 479 · del comprobante a su día en el valle');
} finally { srv.parar(); await b.close(); }
