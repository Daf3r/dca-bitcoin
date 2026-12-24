import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
import {fechasDeMes} from '../app/static/lib.js';
const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for(const width of [390,1280,320]){
    const lector=width===320;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:852,muestra:true,lector,tema:lector?'claro':'oscuro',dia:'2026-12-12',
      config:lector?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    try{
      // En escritorio las compras mensuales cambian de columna al llegar el nodo.
      // Reproducir una lectura tardía con el teclado ya en el mes.
      let entregar;
      if(width===1280){
        const espera=new Promise(fin=>{entregar=fin;});
        await p.route('**/api/red',async ruta=>{await espera;await ruta.continue();});
      }
      await p.clock.setFixedTime(new Date('2026-12-13T18:00:00Z'));
      await abrir();
      if(!lector){
        assert.match(await p.innerText('#prox'),/5,731 sats para 1,217,500/);
        await p.locator('#t-intercambiar').press('Enter');
        assert.match(await p.textContent('#t-falta'),/38,231/,'La etapa de montaña conserva su distancia');
        assert.match(await p.textContent('#t-meta'),/1\.25M/);
        await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await foto('meta-'+width);
        await p.click('#prox button');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'t-ritmo');
        assert.ok(await p.locator('#t-progreso').evaluate(el=>el.open));
        assert.match(await p.textContent('#t-meta'),/1,217,500/,'El acceso devuelve a la parada del saldo');
        assert.match(await p.textContent('#t-altura'),/1\.25M/);
        assert.match(await p.innerText('#t-recibo'),/Última compra/);
        assert.doesNotMatch(await p.innerText('#toca'),/undefined|NaN/);
      }else assert.match(await p.innerText('#prox'),/Lo anota/);
      await p.locator('#semanas').press('Home');
      const sem=p.locator('#sem-abrir');
      await sem.press('Enter');
      const volver=p.locator('#periodo-volver');
      await volver.waitFor({state:'visible'});
      assert.ok(await p.inputValue('#l-desde'));
      await volver.press('Enter');
      await p.waitForFunction(()=>document.activeElement.id==='sem-abrir');
      await p.click('#pestanas [data-pestana=graficos]');
      await p.click('#rangos [data-r="182"]');
      const anio=p.locator('#anios details').first();
      assert.equal(await p.locator('#anios details:not([open]) dd').count(),0);
      await anio.locator('summary').press('Enter');
      const mes=anio.locator('button[data-periodo]').last();
      const valor=await mes.getAttribute('data-periodo');
      const {desde,hasta}=fechasDeMes(valor);
      assert.equal(await anio.locator('dd').count(),12);
      assert.equal(await anio.locator('dd:has(button):has-text("—")').count(),0);
      await mes.focus();await foto('mes-'+width);
      await p.evaluate(axe.source);
      const problemas=await p.evaluate(async()=> (await axe.run('#rep-anios',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(problemas,[]);
      if(entregar){
        assert.equal(await p.locator('.col-lateral > #rep-anios').count(),1);
        entregar();
        await p.waitForSelector('.col-principal > #rep-anios');
        assert.ok(await mes.evaluate(e=>e===document.activeElement));
      }
      await p.keyboard.press('Enter');await volver.waitFor({state:'visible'});
      assert.equal(await p.inputValue('#l-desde'),desde);
      assert.equal(await p.inputValue('#l-hasta'),hasta);
      assert.equal(await p.getAttribute('#l-chips [aria-pressed=true]','data-f'),'compra');
      await volver.click();
      await p.waitForFunction(v=>document.activeElement.dataset.periodo===v,valor);
      assert.equal(await p.getAttribute('#rangos [aria-pressed=true]','data-r'),'182');
      assert.equal(await p.inputValue('#l-desde'),'');
      await anio.locator('summary').press('Enter');
      await anio.locator('dl').waitFor({state:'detached'});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      console.log('OK · Semana y mes',width,valor);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
