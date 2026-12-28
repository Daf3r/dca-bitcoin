// 771 · Al expirar se tapa el libro incluso si todavía no llega la respuesta del servidor.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b,srv.url,{ efectos:'ninguno', diaReal:true });
  const ctx = p.context(), headers = { Origin:srv.url, 'X-Libro':'1' };
  const inicio = await ctx.request.post(srv.url+'/api/login',{ headers, data:{
    usuario:'Daf3r', clave:'clave-de-prueba-12', compartido:true,
  } });
  assert.equal((await inicio.json()).compartido,true);
  const reloj = Date.now();
  await p.clock.setFixedTime(reloj);
  const senales = [];
  let pausa;
  await p.route('**/api/yo', async r => {
    senales.push(r.request().headers()['x-libro-actividad']);
    if (pausa) await pausa;
    await r.continue();
  });
  await abrir();
  assert.deepEqual(senales,['0']);
  const consulta = () => p.waitForResponse(r => r.url().endsWith('/api/yo'));
  const [pasiva] = await Promise.all([consulta(),p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))]);
  assert.equal((await pasiva.json()).compartida,true);
  assert.deepEqual(senales,['0','0']);
  await p.evaluate(() => window.dispatchEvent(new Event('pointerdown')));
  assert.equal(senales.length,2);
  const [activa] = await Promise.all([consulta(), p.keyboard.press('Tab')]);
  assert.equal(activa.request().headers()['x-libro-actividad'],'1');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Tab');
  assert.equal(senales.filter(x => x === '1').length,1);
  // El reloj local rebasa el plazo. Otra pestaña puede tener una sesión
  // aún válida. Se confirma sin reactivar el contador desde esta página.
  const comprobar = async horas => {
    await p.clock.setFixedTime(reloj + horas*3600000);
    let continuar;
    pausa = new Promise(r => { continuar = r; });
    const llamada = p.waitForRequest(r => r.url().endsWith('/api/yo'));
    await p.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    try {
      assert.equal((await llamada).headers()['x-libro-actividad'],'0');
      assert.equal(await p.isVisible('#s-sats'),false);
      assert.equal(await p.title(),'Libro DCA');
      assert.equal(await p.evaluate(() => document.documentElement.inert),true);
    } finally { continuar(); pausa = null; }
  };
  await comprobar(2);
  await p.waitForSelector('#s-sats');
  assert.equal(await p.evaluate(() => document.documentElement.inert),false);
  assert.ok((await ctx.request.post(srv.url+'/api/logout',{ headers, data:{ todas:false } })).ok());
  await comprobar(4);
  await p.waitForURL('**/login');
  await p.waitForSelector('#l-clave');
  assert.equal(senales.filter(x => x === '1').length,1);
  await cerrar();
  console.log('OK · 771 · solo la interacción real renueva, la cuenta se cubre antes de validar y pide entrada al vencer.');
} finally { await b.close(); srv.parar(); }
