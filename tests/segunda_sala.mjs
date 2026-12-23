// El mando de una cuenta de lectura y el cambio de hora del propio valle.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser=await chromium.launch(),srv=await servidor();
try{
  const {p,abrir,foto,cerrar}=await pagina(browser,srv.url,{lector:true,width:1280,height:720,tema:'oscuro',dia:'2026-12-24',hora:'17.7'});
  await abrir();
  await p.evaluate(async()=>{
    window.tele=await import(document.querySelector('link[href^="/tv.js"]').href);
    await window.tele.entrarTV({pantallaCompleta:false});
  });
  const tecla=k=>p.keyboard.press(k);
  await tecla('ArrowLeft');
  await tecla('ArrowLeft');
  await p.waitForSelector('.sl-lago');
  await foto('103-lago');
  await tecla('Enter');
  await p.waitForSelector('html[data-sala-pausa]');
  assert.equal(await p.locator('#tvm-lienzo > .foto').evaluate(e=>e.getAnimations()[0]?.playState),'paused');
  await tecla('ArrowLeft');
  await p.waitForSelector('.sl-fiesta');
  assert.equal(await p.innerText('#tvm-t'),'Mercado navideño');
  await foto('103-fiesta');
  await p.evaluate(()=>{
    localStorage.setItem('libro.dia','2027-01-01');
    localStorage.setItem('libro.hora','21');
    window.tele.latir();
  });
  assert.equal(await p.innerText('#tvm-t'),'Mercado navideño');
  await tecla('Enter');
  await p.evaluate(()=>window.tele.latir());
  assert.equal(await p.innerText('#tvm-t'),'Año Nuevo');
  await tecla('ArrowRight');
  await p.waitForSelector('.sl-lago');
  assert.equal(await p.innerText('#tvm-t'),'El farol del pescador');
  await foto('103-luna');
  for (const [h,t] of [[6,'El tren del alba'],[12,'Toda la montaña']]){
    await p.evaluate(h=>localStorage.setItem('libro.hora',h),h);
    await tecla('ArrowLeft');
    await tecla('ArrowRight');
    assert.equal(await p.innerText('#tvm-t'),t);
  }
  const cajas=await p.locator('#tvm-lienzo,.tvm-txt,#tv-mando').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));
  assert.ok(cajas.every(r=>r.left>=0&&r.right<=1280&&r.top>=0&&r.bottom<=720));
  await tecla('Escape');
  await p.waitForSelector('.sl-lago',{state:'detached'});
  console.log('103 · Mando, pausa, cuatro luces, fiestas, cambio de fecha y márgenes');
  await cerrar();
}finally{srv.parar();await browser.close();}
