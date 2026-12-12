import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser=await chromium.launch(),srv=await servidor();
try{
  for(const reducir of [false,true]){
    const {p,abrir,foto,cerrar}=await pagina(browser,srv.url,{width:reducir?320:390,height:820,tema:reducir?'claro':'oscuro',lector:reducir,hora:'21'});
    if(reducir) await p.emulateMedia({reducedMotion:'reduce'});
    await abrir();
    assert.match(await p.getAttribute('#m-fauna','aria-label'),/paseo nocturno/);
    if(reducir){
      await p.locator('#m-pueblo').press('Enter');
      await p.locator('#pu-fauna').press('Enter');
    }else await p.tap('#m-fauna');
    const pasar=selector=>reducir?p.locator(selector).press('Enter'):p.tap(selector);
    await pasar('#fa-paseo summary');
    await p.waitForSelector('.fa-destellos');
    const vista=async nombre=>{
      await p.locator('#fa-paseo').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await foto('106-'+nombre);
    };
    if(!reducir) await vista('arroyo');
    await pasar('#fa-seguir');
    await p.waitForFunction(()=>document.getElementById('fa-seguir').textContent.includes('Encender'));
    await p.keyboard.press('Escape');
    await p.waitForSelector('#fa-senda svg',{state:'detached'});
    await pasar(reducir?'#pu-fauna':'#m-fauna');
    await pasar('#fa-paseo summary');
    await p.waitForSelector('#fa-senda svg');
    assert.match(await p.innerText('#fa-pista'),/tejado/);
    await pasar('#fa-seguir');
    await p.waitForSelector('.fa-farol');
    if(!reducir) await vista('farol');
    await pasar('#fa-seguir');
    await p.waitForSelector('.fa-hallazgo');
    assert.match(await p.innerText('#fa-pista'),/tecolote/);
    if(reducir) assert.ok(await p.locator('#fa-senda').evaluate(e=>!e.getAnimations({subtree:true}).length));
    await vista(reducir?'teclado':'tecolote');
    assert.equal(await p.evaluate(()=>localStorage.getItem('libro.fauna.vistas')),null);
    await pasar('#fa-seguir');
    await p.waitForSelector('.fa-destellos');
    await cerrar();
  }
  console.log('106 · Dos entradas, dos cuentas, toque, teclado, pausa, sin escritura y sin movimiento');
}finally{srv.parar();await browser.close();}
