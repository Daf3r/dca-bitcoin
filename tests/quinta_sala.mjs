// 140 · Teclas de mando simuladas. La lectura a distancia requiere el televisor real.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina,servidor } from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [1280,1920]){
    const {p,abrir,foto,cerrar}=await pagina(b,s.url,{width,height:width*9/16,lector:width===1280,muestra:true,tema:'oscuro',dia:'2026-03-10',hora:'12'});
    await abrir('/?motor=svg#tv');
    await p.evaluate(axe.source);
    const tecla=k=>p.keyboard.press(k);
    await p.waitForSelector('#tv-album',{state:'attached'});
    await tecla('ArrowRight');
    await p.waitForSelector('[data-sala="album"]');
    await tecla('Enter');
    await p.waitForSelector('[data-sala-pausa]');
    await tecla('ArrowRight');
    await p.waitForSelector('#tvm-explorar:visible');
    const activas=new Set();
    for(let i=0;i<14;i++){
      const tipo=await p.getAttribute('#tvm-lienzo','data-vh');
      if (tipo!=='postal' && !activas.has(tipo)) {
        activas.add(tipo);
        const rotulo=await p.innerText('#tvm-desc');
        if(tipo==='constelacion'){
          assert.match(rotulo,/por compra/);
          assert.doesNotMatch(rotulo,/elige/i);
        }
        const pagina=await p.innerText('#tvm-cuenta');
        await tecla('ArrowUp');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'tvm-explorar');
        await tecla('Enter');
        await p.waitForSelector('[data-sala-pieza]');
        const ultimo=await p.innerText('#tvm-cuenta');
        if(tipo==='partitura'){
          assert.match(await p.innerText('#tv-marco .tvm-k'),/pauta 4 de 4/i);
          assert.equal(await p.locator('.tvm-oso svg').count(),1);
        }
        assert.notEqual(await p.innerText('#tvm-desc'),rotulo);
        await tecla('ArrowRight');
        assert.match(await p.innerText('#tvm-cuenta'),/^1 \/ /);
        await tecla('ArrowLeft');
        assert.equal(await p.innerText('#tvm-cuenta'),ultimo);
        assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#tv-mando button:not([hidden]),#tvm-desc')].every(e=>{
          const r=e.getBoundingClientRect();return r.top>=0 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight;
        })),tipo+' '+width);
        if(tipo==='partitura'||activas.size===1){
          await foto('mando-'+tipo+width);
          const r=await p.evaluate(async()=>(await axe.run(document.querySelector('#tv-marco'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0]?.target]));
          assert.deepEqual(r,[]);
        }
        await tecla('Escape');
        assert.equal(await p.locator('#tv-marco .dh-horizonte,.tvm-oso').count(),0);
        assert.equal(await p.innerText('#tvm-desc'),rotulo);
        assert.equal(await p.innerText('#tvm-cuenta'),pagina);
        assert.ok(await p.locator('html[data-sala-pausa]:not([data-sala-pieza])').count());
      }
      if(activas.size===6)break;
      await tecla('ArrowRight');
    }
    assert.ok(activas.has('partitura') && activas.size>=4,JSON.stringify([...activas]));
    for(let i=0;i<14 && await p.isHidden('#tvm-explorar');i++)await tecla('ArrowRight');
    await p.click('#tvm-pausa');
    await p.click('#tvm-explorar');
    await p.click('#tvm-prev');
    await p.click('#tvm-volver');
    assert.equal(await p.locator('html[data-sala-pausa]').count(),0);
    await p.click('#tvm-explorar');
    await p.evaluate(()=>document.documentElement.setAttribute('data-discreto',''));
    await p.waitForSelector('html[data-sala]',{state:'detached'});
    assert.equal(await p.textContent('#tvm-desc'),'');
    await tecla('ArrowRight');
    assert.equal(await p.locator('html[data-sala]').count(),0);
    console.log('OK 140',width,...activas); await cerrar();
  }
}finally{s.parar();await b.close()}
