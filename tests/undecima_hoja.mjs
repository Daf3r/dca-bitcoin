// 203–205 · Una operación a la vez, también al recuperar la hoja.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [390,320,1280]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:852,muestra:true,tema:width===320?'claro':'oscuro',dia:'2026-12-12',
      config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    try{
      await abrir();
      const abrirFicha=async()=>{await p.click('#anotar');await p.waitForSelector('#hoja.abierta');await p.locator('.hoja-panel').evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)))};
      const tipo=t=>p.click('#h-tipo [data-tipo="'+t+'"]');
      if(width===390){
        await p.evaluate(()=>localStorage.setItem('libro.borrador',JSON.stringify({tipo:'compra',t:Date.now(),sats:'3100'})));
        await abrirFicha();
        assert.equal(await p.inputValue('#h-sats'),'3,100');
        assert.equal(await p.evaluate(()=>localStorage.getItem('libro.borrador')),null);
        await p.click('#h-borrador-no');
        await p.click('#hoja .cerrar');
        await p.waitForSelector('#hoja',{state:'hidden'});
      }
      // Los sats de un atajo se recalculan al llegar el cierre de ese día: se espera al histórico completo para no comparar con el número
      // provisional. La condición es síncrona: una función async devuelve una promesa, y waitForFunction la da por buena sin esperar.
      const estado=await p.evaluateHandle(async()=>(await import(document.querySelector('link[href*="/estado.js"]').href)).S);
      await p.waitForFunction(s=>s.histEstado==='ok'&&!s.histPendiente,estado);
      await abrirFicha();
      assert.ok(await p.isVisible('#h-usd'));
      assert.equal(await p.isVisible('#h-precio'),false);
      const top=await p.locator('#h-sats').evaluate(e=>e.getBoundingClientRect().top);
      if(width===390)assert.ok(top<220,top);
      await foto('hoja-inicial-'+width);
      await p.click('#h-dia [data-dia=ayer]');
      const fecha=await p.inputValue('#h-fecha');
      await p.click('#h-repetir');
      assert.equal(await p.inputValue('#h-fecha'),fecha);
      assert.equal(await p.getAttribute('#h-sats','data-estimado'),'1');
      const sats=await p.inputValue('#h-sats');
      assert.ok(sats);
      await p.fill('#h-nota','Fiesta en casa');
      await tipo('traslado');
      assert.equal(await p.inputValue('#h-sats'),'');
      assert.equal(await p.inputValue('#h-nota'),'');
      assert.equal(await p.isVisible('#h-usd'),false);
      await p.fill('#h-sats','10000');
      await p.click('#h-avanzado summary');
      await p.fill('#h-comision','50');
      assert.match(await p.innerText('#h-recibo'),/50 sats/);
      await p.click('#h-a [data-v="nueva"]');
      await p.fill('#h-wallet-nueva','Casa del lago');
      await tipo('venta');
      await tipo('traslado');
      assert.equal(await p.inputValue('#h-wallet-nueva'),'Casa del lago');
      assert.doesNotMatch(await p.evaluate(async()=>{
        const {borradores}=await (await fetch('/api/yo')).json();
        return localStorage.getItem('libro.borrador.'+borradores.espacio);
      }),/Casa del lago/);
      await tipo('venta');
      assert.equal(await p.inputValue('#h-sats'),'');
      await p.fill('#h-sats','2000');
      await p.fill('#h-usd','1.88');
      await tipo('compra');
      assert.equal(await p.inputValue('#h-sats'),sats);
      assert.equal(await p.inputValue('#h-nota'),'Fiesta en casa');
      assert.equal(await p.inputValue('#h-fecha'),fecha);
      await p.keyboard.press('Escape');await p.waitForSelector('#hoja',{state:'hidden'});
      await abrirFicha();
      assert.equal(await p.getAttribute('#h-sats','data-estimado'),'1');
      assert.equal(await p.inputValue('#h-fecha'),fecha);
      await p.click('#guardar');
      assert.match(await p.innerText('#hoja-error'),/estimación/);
      await p.fill('#h-sats','31795');
      await p.fill('#h-usd','0.00');
      assert.ok(await p.isDisabled('#guardar'));
      assert.match(await p.innerText('#guardar'),/dólares/);
      // La tinta y el fondo de «Guardar» cambian al mismo tiempo al
      // pasar de una pista a una acción. Medir desde el primer fotograma.
      await p.evaluate(axe.source);
      const primerPlano=await p.locator('#h-usd').evaluate(async input=>{
        const b=document.querySelector('#guardar');
        for(const a of b.getAnimations())a.finish();
        b.getBoundingClientRect();
        input.value='24.82';
        input.dispatchEvent(new Event('input',{bubbles:true}));
        const mov=b.getAnimations();
        for(const a of mov){a.pause();a.currentTime=0}
        const r=await axe.run(b,{runOnly:{type:'rule',values:['color-contrast']}});
        for(const a of mov)a.finish();
        return [b.disabled,...r.violations.map(v=>v.nodes[0]?.any[0]?.data?.contrastRatio)];
      });
      assert.deepEqual(primerPlano,[false],'Guardar recién activo · '+width+' '+JSON.stringify(primerPlano));
      assert.equal(await p.getAttribute('#h-sats','data-estimado'),'');
      assert.match(await p.innerText('#h-recibo'),/24.82/);
      await p.locator('#h-sats').focus();
      await p.locator('.hoja-panel').evaluate(el=>el.scrollTop=0);
      await foto('hoja-importe-'+width);
      const fallos=await p.evaluate(async()=> (await axe.run('#hoja',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(fallos,[]);
      assert.ok(await p.locator('.hoja-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await tipo('venta');assert.equal(await p.inputValue('#h-usd'),'1.88');
      await tipo('traslado');assert.equal(await p.inputValue('#h-comision'),'50');
      assert.equal(await p.inputValue('#h-wallet-nueva'),'');
      await p.click('#h-borrador-no');
      assert.equal(await p.inputValue('#h-sats'),'');
      await tipo('compra');assert.equal(await p.inputValue('#h-sats'),'31,795');
      // Los dos extremos pueden cumplir y, sin embargo, perder la tinta
      // durante el cambio. Congelar el cruce real en vez de esperar al final.
      for(const [grupo,boton] of [['#h-tipo','[data-tipo=traslado]'],['#h-sentido','[data-sentido=entre_wallets]'],['#h-dia','[aria-pressed=false]']]){
        const cruces=await p.locator(grupo).evaluate(async (el,selector)=>{
          for(const a of el.getAnimations({subtree:true}))a.finish();
          el.getBoundingClientRect();
          const b=el.querySelector(selector);
          b.click();
          if (b.getAttribute('aria-pressed')!=='true') throw new Error(selector);
          const mov=el.getAnimations({subtree:true});
          for(const a of mov){a.pause();a.currentTime=.3*a.effect.getTiming().duration}
          const r=await axe.run(el,{runOnly:{type:'rule',values:['color-contrast']}});
          for(const a of mov)a.finish();
          return r.violations.flatMap(v=>v.nodes.map(n=>[n.target,n.any[0]?.data?.contrastRatio]));
        },boton);
        assert.deepEqual(cruces,[],grupo+' durante el cambio · '+width+' '+JSON.stringify(cruces));
      }
      console.log('OK · Hoja',width,top);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
