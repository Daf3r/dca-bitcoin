// Pruebas sobre un libro aislado. CAPTURAS es opcional.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
const srv = await servidor();
try {
  const {p,abrir,foto,cerrar}=await pagina(browser,srv.url);
  await abrir();
  await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
  assert.equal(await p.locator('#lienzo svg,#v-lienzo svg,#s-lienzo svg,#c-lienzo svg').count(),0);
  const tab=async t=>p.click('#pestanas button[data-pestana="'+t+'"]');
  await tab('graficos');
  await p.waitForSelector('#lienzo svg');
  await p.click('#g-ampliar');
  await p.waitForSelector('#dg-lienzo svg');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#dg-lienzo svg',{state:'detached'});
  for (const [vista,id] of [['sats','s'],['costo','c'],['valor','v']]) {
    await p.click('#vistas [data-vista="'+vista+'"]');
    await p.waitForSelector('#'+id+'-lienzo svg');
  }
  await tab('resumen');
  await p.waitForTimeout(600);
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await foto('93-resumen');
  console.log('93 · Gráficos bajo demanda, ampliación y regreso');
  await cerrar();
}finally{
  srv.parar();
  await browser.close();
}
