import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import axe from 'axe-core';
const s=await servidor('portafolio'),b=await chromium.launch();
try {
  for(const [width,height] of [[390,844],[320,740],[1440,900]]){
    const lector=width===320;
    const {p,abrir,foto,cerrar}=await pagina(b,s.url,{width,height,muestra:true,lector,tema:lector?'claro':'oscuro',
      efectos:lector?'ninguno':'todos',config:lector?{letra:'muy-grande',contraste:'alto'}:{}});
    p.setDefaultTimeout(43000);
    await abrir();
    await p.click('#pestanas [data-pestana=historia]');
    await p.click('#dh-anuario');
    const papel=p.locator('#an-papel'), modo=p.locator('#an-completo');
    const visible=()=>papel.locator('[role=tabpanel]:visible,[role=region][id^="an-"]:visible').evaluateAll(es=>es.map(e=>e.id));
    assert.ok(await modo.isVisible(),'alternativa de lectura continua');
    assert.equal(await p.textContent('#an-capitulo'),'Capítulo 1 de 3');
    assert.deepEqual(await visible(),['an-balance']);
    await foto('301-'+width);
    await p.click('#an-siguiente');
    assert.deepEqual(await visible(),['an-familia']);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'an-tab-familia');
    await p.keyboard.press('ArrowRight');
    assert.deepEqual(await visible(),['an-listado']);
    assert.equal(await p.textContent('#an-capitulo'),'Capítulo 3 de 3');
    await p.click('#an-previo');
    await modo.click();
    assert.deepEqual(await visible(),['an-balance','an-familia','an-listado']);
    assert.equal(await modo.getAttribute('aria-pressed'),'true');
    assert.ok(!await p.locator('#an-menu').isVisible());
    assert.ok(await papel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.click('#an-meses button');
    assert.ok(await p.locator('#an-diario').evaluate(e=>e.open));
    assert.equal((await visible()).length,3,'el enlace a un mes conserva el modo continuo');
    await p.emulateMedia({media:'print'});
    assert.ok(await p.isVisible('#an-listado')&&await p.isVisible('#an-balance'));
    for(const sel of ['#an-familia','#an-menu','#an-completo','#an-siguiente','#an-arbol .an-iniciales','.an-lamina']){
      assert.ok(!await p.isVisible(sel),'sin '+sel+' en papel');
    }
    await p.emulateMedia({media:'screen'});
    if(lector){
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=> (await axe.run('#d-anuario',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(e=>[e.id,e.nodes[0]?.target])),[]);
    }
    await modo.click();
    assert.deepEqual(await visible(),['an-balance']);
    await p.click('#an-cerrar');
    await p.waitForFunction(()=>!document.getElementById('an-cifras').children.length);
    await cerrar();
    console.log('301 · Capítulos, lectura seguida, teclado e impresión privada',width);
  }
} finally {await b.close();s.parar();}
