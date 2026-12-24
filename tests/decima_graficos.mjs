import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for(const width of [390,1280,320,760]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:890,muestra:true,lector:width===320,dia:'2026-12-12',tema:width===760?'claro':'oscuro',
      config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    try{
      await abrir();
      await p.click('#pestanas [data-pestana=graficos]');
      await p.click('#pu-red'); // 503 · la red se abre desde su puerta
      await p.waitForSelector('#red-v:visible');
      await p.waitForSelector('#lienzo .g-linea');
      assert.equal(await p.locator('#red-ciclos').count(),1);
      assert.equal(await p.locator('#red-ciclos').evaluate(d=>d.open),width>=720);
      const alto=await p.locator('#red').evaluate(e=>e.offsetHeight);
      if(width===390)assert.ok(alto<900,alto);
      await p.locator('#red').scrollIntoViewIfNeeded();
      await foto('red-'+width);
      const boton=p.locator('#red-ciclos > summary');
      if(width<720){await boton.focus();await boton.press('Enter')}
      await p.waitForSelector('#red-lista li:visible');
      assert.equal(await p.locator('#red-lista li').count(),3);
      assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#red-lista li')].every(e=>{
        const a=e.getBoundingClientRect(),c=document.querySelector('#red').getBoundingClientRect();
        return a.left>=c.left&&a.right<=c.right+1;
      })));
      await p.evaluate(axe.source);
      const problemas=await p.evaluate(async()=> (await axe.run({include:['#red']},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(problemas,[]);
      await boton.click();
      assert.equal(await p.isVisible('#red-e-n'),false);
      for(const [r,plazo] of [[30,'30 días'],[182,'6 meses'],[365,'1 año'],[0,'Desde']]){
        await p.click('#rangos [data-r="'+r+'"]');
        await p.waitForFunction(plazo=>document.querySelector('#g-lectura .g-resumen')?.textContent.includes(plazo),plazo);
      }
      await p.click('#pu-anios');
      const fila=p.locator('#anios .anio').first();
      await fila.locator('summary').press('Enter');
      await fila.locator('dd').last().waitFor({state:'visible'});
      assert.equal(await fila.locator('dd:visible').count(),12);
      assert.match(await fila.innerText(),/Enero/);
      await foto('meses-'+width);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      console.log('OK · Red y gráficos',width,alto);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
