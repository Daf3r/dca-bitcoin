// 771 · Al expirar se tapa el libro incluso si todavía no llega la respuesta del servidor.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
async function probar(tardia) {
  const { p, abrir, cerrar } = await pagina(b,srv.url,{ efectos:'ninguno', diaReal:true });
  p.setDefaultTimeout(36000);
  const ctx = p.context(), headers = { Origin:srv.url, 'X-Libro':'1' };
  const inicio = await ctx.request.post(srv.url+'/api/login',{ headers, data:{
    usuario:'Daf3r', clave:'clave-de-prueba-12', compartido:true,
  } });
  assert.equal((await inicio.json()).compartido,true);
  const reloj = Date.now();
  await p.clock.setFixedTime(reloj);
  const senales = [];
  let pausa, atrasada;
  await p.route('**/api/yo', async r => {
    senales.push(r.request().headers()['x-libro-actividad']);
    if (pausa) await pausa;
    if (atrasada) await r.fulfill({ json: atrasada });
    else await r.continue();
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
  const comprobar = async (horas, antesDeResponder) => {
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
      // El cierre remoto ocurre con la consulta ya en vuelo. Así ningún
      // sondeo paralelo devuelve un 401 antes de poder inspeccionar la cubierta.
      await antesDeResponder?.();
      if (atrasada) await p.clock.setFixedTime(reloj + (horas + 2) * 3600000);
    } finally { continuar(); pausa = null; }
  };
  await comprobar(2);
  await p.waitForSelector('#s-sats');
  assert.equal(await p.evaluate(() => document.documentElement.inert),false);
  const salir = async () => assert.ok((await ctx.request.post(srv.url+'/api/logout',{ headers, data:{ todas:false } })).ok());
  // La petición ya estaba atendida antes del cierre en otro dispositivo.
  // Si la respuesta pasa dos horas en camino tampoco debe destapar el libro.
  if (tardia) {
    // Aislamos la causa. Las otras lecturas del libro no recibirán un
    // 401 capaz de ocultar por su cuenta el saldo de esta prueba.
    atrasada = await activa.json();
    await p.route('**/login', async ruta => { await salir(); await ruta.continue(); }, { times: 1 });
  }
  await comprobar(4, tardia ? null : salir);
  await p.waitForURL('**/login', { timeout: 10000 });
  await p.waitForSelector('#l-clave');
  assert.equal(senales.filter(x => x === '1').length,1);
  await cerrar();
}
try {
  await probar(true);
  await probar(false);
  console.log('OK · 771 · solo la interacción real renueva, la cuenta se cubre antes de validar y pide entrada al vencer.');
} finally { await b.close(); srv.parar(); }
