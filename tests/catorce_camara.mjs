import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const s=await servidor('portafolio'), b=await chromium.launch();
try {
  const casos=[[390,844,'todos','oscuro'],[1360,900,'todos','claro'],[320,630,'ninguno','claro'],[844,390,'esenciales','oscuro']];
  for(const [width,height,efectos,tema] of casos.filter(([w])=>!process.env.SOLO_ANCHO || w===Number(process.env.SOLO_ANCHO))) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,efectos,tema,muestra:true,dia:'2026-10-12',hora:10,
      lector:width===320});
    p.setDefaultTimeout(24000);
    await abrir();
    await p.locator('#m-pueblo').evaluate(b=>b.click());
    await p.click('#pu-lente');
    await p.waitForSelector('#d-lente[open] #lv-iglesia');
    const d=p.locator('#d-lente');
    await d.evaluate(n=>Promise.allSettled(n.getAnimations().map(a=>a.finished)));
    const cabe=async()=>{
      const rect=await d.evaluate(n=>{
        const {right,bottom,left,top}=n.getBoundingClientRect();
        return {right,bottom,left,top,exceso:n.scrollWidth-n.clientWidth};
      });
      assert.ok(rect.exceso<=1 && rect.right<=width+1 && rect.bottom<=height+1 && rect.left>=-1 && rect.top>=-1,JSON.stringify(rect));
    };
    await cabe();
    assert.equal(await p.locator('#lv-sonido').getAttribute('aria-pressed'),'false');
    const animadas=await p.locator('#lv-papel').evaluate(s=>s.getAnimations({subtree:true}).map(a=>a.animationName).filter(Boolean));
    assert.equal(animadas.includes('lv-por-la-via'),efectos==='todos');
    assert.equal(animadas.includes('lv-aleteo'),efectos==='todos');
    await foto('269-plaza-'+width);
    await p.locator('#lv-foto').focus();
    await p.keyboard.press('ArrowLeft');
    await p.waitForFunction(()=>document.querySelector('#d-lente').dataset.zona==='rio');
    await p.keyboard.press('+');
    await p.waitForFunction(()=>Number(document.querySelector('#lv-foto').dataset.zoom)>1);
    await foto('269-rio-'+width);
    await p.click('#lv-restaurar');
    const caja=await p.locator('#lv-foto').boundingBox();
    const px=caja.x+caja.width*.72,py=caja.y+caja.height*.51;
    await p.mouse.move(px,py);
    await p.mouse.down();
    await p.mouse.move(px-caja.width*.62,py,{steps:4});
    await p.mouse.up();
    assert.equal(await d.getAttribute('data-zona'),'plaza');
    for(const sitio of ['monte','rio','plaza','estacion']){
      await p.click(`#lv-mapa [data-sitio="${sitio}"]`);
      await cabe();
      if(width===1360||width===390) {
        await p.locator('#lv-planos').evaluate(n=>Promise.allSettled(n.getAnimations().map(a=>a.finished)));
        await foto('269-'+sitio+'-'+width);
      }
    }
    await p.click('#lv-mapa [data-sitio="plaza"]');
    await p.click('[data-plan="canasta"]');
    for(let i=0;i<4;i++){
      if(i)await p.click('#lv-siguiente');
      assert.equal(await p.locator('#lv-de-calle .lv-oficio').count(),3);
      assert.equal(await p.locator('#lv-de-calle .lv-pan').count(),1);
      if(process.env.CAPTURAS&&width===390){
        await p.locator('#lv-planos').evaluate(n=>Promise.allSettled(n.getAnimations().map(a=>a.finished)));
        await foto('314-pan-'+i);
      }
    }
    assert.match(await p.innerText('#lv-leyenda'),/entrega|recibe|escuela/i);
    await p.click('#lv-regreso');
    for(const destino of ['iglesia','cafe','escuela','estacion']){
      if(destino==='estacion')await p.click('#lv-mapa [data-sitio="estacion"]');
      await p.click(`#lv-planes [data-plan="${destino}"]`);
      const previo=await p.innerText('#lv-leyenda');
      await p.click('#lv-accion');
      assert.notEqual(await p.innerText('#lv-leyenda'),previo);
      await cabe();
      if(width===390)await foto('270-'+destino);
      await p.keyboard.press('Escape');
      assert.equal(await d.isVisible(),true);
    }
    await p.click('#lv-tiempo');
    await p.click('[data-era="1976"]');
    assert.match(await p.innerText('#lv-fecha'),/1976/);
    await p.click('[data-clima="aguacero"]');
    await p.waitForSelector('#lv-foto .lv-lluvia',{state:'attached'});
    await p.click('[data-clima="escampa"]');
    await p.waitForSelector('#lv-foto .lv-arco',{state:'attached'});
    await p.click('#lv-ahora');
    await p.click('#lv-mapa [data-sitio="monte"]');
    await p.click('#lv-planes [data-plan="observatorio"]');
    await p.click('[data-carta="eclipse"]');
    await p.waitForSelector('.lv-eclipse');
    await foto('273-eclipse-'+width);
    await p.click('#lv-regreso');
    await p.click('#lv-sonido');
    assert.equal(await p.getAttribute('#lv-sonido','aria-pressed'),'true');
    if(width===390||width===1360) {
      await p.evaluate(axe.source);
      const a=await p.evaluate(async()=> (await window.axe.run('#d-lente',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].html.slice(0,156)]));
      assert.deepEqual(a,[]);
    }
    await p.keyboard.press('Escape');
    await p.waitForSelector('#d-lente',{state:'detached'});
    assert.equal(await p.evaluate(()=>document.activeElement.id),'pu-lente');
    assert.equal(await p.locator('#d-pueblo[open]').count(),1);
    await p.click('#pu-cerrar');
    await cerrar();
    console.log(width,efectos,'· paseo, zoom, cielo, interiores, teclado y regreso');
  }
} finally {await b.close();s.parar();}
