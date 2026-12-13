// 148 · Abrir solo los recuerdos del filtro actual y mantener el foco de la fecha.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch();
try{
  for(const width of [430,320,1280]){
    const muestra=width!==1280;
    const s=await servidor(muestra?'portafolio':'mil');
    try{
      const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:873,tema:width===1280?'claro':'oscuro',lector:width===320,muestra,
        dia:'2026-12-12',efectos:width===320?'ninguno':'todos',config:width===320?{contraste:'alto',letra:'muy-grande'}:{}});
      p.setDefaultTimeout(30000);
      await abrir();
      await p.evaluate(axe.source);
      await p.click('#pestanas [data-pestana="historia"]');
      await p.click('#dh-vistas [data-vh="linea"]');
      const sec=p.locator('#dh-sec-linea');
      if(!await sec.evaluate(e=>e.open))await sec.locator('summary').first().click();
      const filtro=p.locator('#dh-momentos');
      await p.waitForSelector('#dh-linea .h-fecha-valle');
      const boton=p.locator('#dh-linea .h-ev:not([hidden]) > time .h-fecha-valle:visible').last();
      const probar=async()=>{
        const d=await boton.evaluate(e=>e.closest('time').dateTime);
        await boton.focus();
        const f=await filtro.inputValue();
        const dias=await p.locator('#dh-linea .h-ev:not([hidden]) time').evaluateAll(ts=>Array.from(new Set(ts.map(t=>t.dateTime))));
        await boton.press('Enter');
        await p.waitForSelector('#dr-dia:focus');
        assert.equal(await p.inputValue('#dr-dia'),d);
        assert.deepEqual(await p.locator('#dr-dia option').evaluateAll(o=>o.map(e=>e.value)),dias);
        await p.keyboard.press('Escape');
        assert.ok(await boton.evaluate(b=>document.activeElement===b));
        assert.equal(await filtro.inputValue(),f);
      };
      await probar();
      assert.equal(await p.locator('#dh-encontrados.sr').count(),1);
      await filtro.selectOption({index:1});
      assert.equal(await p.locator('#dh-encontrados.sr').count(),0);
      await probar();
      await filtro.selectOption({index:0});
      await sec.locator('summary').first().click();
      await sec.locator('summary').first().click();
      await p.waitForTimeout(500);
      await p.locator('#dh-linea').evaluate(e=>window.scrollTo({top:window.scrollY+e.getBoundingClientRect().top-352,behavior:'instant'}));
      if(muestra){
        await p.waitForSelector('#aviso',{state:'hidden'});
        await foto('fechas'+width);
      }
      const r=await sec.evaluate(async e=>{
        const a=await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']});
        return {ancho:e.scrollWidth-e.clientWidth,duplicados:e.querySelectorAll('time button + button').length,
          fallos:a.violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])};
      });
      assert.deepEqual(r,{ancho:0,duplicados:0,fallos:[]});
      await cerrar();console.log('OK 148',width);
    } finally{s.parar()}
  }
} finally {await b.close()}
