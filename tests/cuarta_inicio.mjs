// 128 · Solo tiempos, sin nombres de usuario, URL ni capturas. No sustituye
// a Lighthouse. Dos cuadros delimitan la primera oportunidad de presentar.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser=await chromium.launch(),srv=await servidor('anio');
try {
  for(let i=0; i<Number(process.env.VUELTAS||3); i++) for(const width of [430,1440]) {
    const {p, cerrar}=await pagina(browser,srv.url,{width,height:width===430?873:940,tema:'oscuro',efectos:'todos',dia:'2026-12-12'});
    p.setDefaultTimeout(30000);
    await p.addInitScript(()=>{
      window.largas=[];
      new PerformanceObserver(lista=>{
        for(const t of lista.getEntries()) window.largas.push([Math.round(t.startTime),Math.round(t.duration)]);
      }).observe({type:'longtask',buffered:true});
      const iniciar=document.startViewTransition?.bind(document);
      if (iniciar) document.startViewTransition=fn=>{
        const fase={};
        window.transicion=fase;
        const t=performance.now(),ahora=()=>Math.round(performance.now()-t);
        const tr=iniciar(async()=>{
          fase.captura=ahora();
          await fn();
          fase.actualiza=ahora();
          requestAnimationFrame(()=>requestAnimationFrame(()=>{fase.dosCuadros=ahora();}));
        });
        tr.ready.then(()=>{fase.lista=ahora();});
        tr.finished.then(()=>{fase.fin=ahora();});
        return tr;
      };
    });
    await p.goto(srv.url+'/',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#m-yo.anda',{state:'attached'});
    const inicio=await p.evaluate(async()=>{
      const t=performance.now(),boton=document.querySelector('#cuenta-btn');
      boton.click();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const respuesta=Math.round(performance.now()-t);
      const abierto=document.querySelector('#d-cuenta').open;
      document.querySelector('#d-cuenta').close();
      const fuentes=performance.getEntriesByType('resource').filter(x=>x.name.includes('.woff2'));
      return {saldo:Math.round(performance.getEntriesByName('libro:saldo')[0].startTime),
        fuentes:Math.round(Math.max(0,...fuentes.map(x=>x.responseEnd))),menu:respuesta,
        abierto,largas:window.largas};
    });
    assert.ok(inicio.abierto);
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    while(await p.locator('dialog[open]').count()) {await p.keyboard.press('Escape');await p.waitForTimeout(200);}
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.waitForSelector('#lienzo .g-linea');
    await p.waitForTimeout(800);
    await p.click('#g-ampliar');
    await p.waitForSelector('#d-grafico[open] #dg-lienzo .g-linea');
    await p.waitForFunction(()=>window.transicion?.fin&&window.transicion?.dosCuadros);
    console.log(JSON.stringify({ancho:width,vuelta:i+1,...inicio,ampliar:await p.evaluate(()=>window.transicion)}));
    await cerrar();
  }
} finally {srv.parar();await browser.close();}
