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
  await p.click('#m-pueblo');
  await p.waitForSelector('#d-pueblo[open] .caminata');
  await p.waitForTimeout(1820);
  const huellas=await p.locator('.caminata .andar').evaluateAll(grupos=>grupos.map(g=>({
    pies:g.querySelectorAll('.tr-pie-i,.tr-pie-d').length,
    paso:getComputedStyle(g).getPropertyValue('--paso').trim(),
    brazo:!!g.querySelector('.oso-saluda'),sombra:!!g.querySelector('ellipse')
  })));
  assert.equal(new Set(huellas.map(h=>h.paso)).size,3);
  assert.ok(huellas.every(h=>h.brazo&&h.sombra&&h.pies===2));
  await foto('94-familia');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.locator('.caminata').evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
  console.log('94 · Tres andares, sombra y reposo');
  await p.keyboard.press('Escape');
  await cerrar();
}finally{
  srv.parar();
  await browser.close();
}
