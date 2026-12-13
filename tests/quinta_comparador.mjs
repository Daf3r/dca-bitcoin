// Complemento del protocolo 117/145 · probar con un informe real de /medir
// sobre un libro de muestra y con series de control conocidas.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina, servidor} from './segunda_base.mjs';
const html=await readFile(new URL('../docs/comparar-medidas.html',import.meta.url),'utf8');
const b=await chromium.launch(),s=await servidor('portafolio');
const control=n=>`Libro DCA · Rendimiento
Instalada · 430 × 873 px · ×3 · oscuro
SVG al empezar · efectos todos
Hasta el saldo ${n} ms · respuesta 106 ms
Montaña 58 fps · recorrido 59 fps · peor medio segundo 51 fps
Reposo 60 Hz
Tirones 2 · pausas de más de 50 ms 0`;
try{
  const app=await pagina(b,s.url,{width:430,height:873,muestra:true,tema:'oscuro'});
  app.p.setDefaultTimeout(60000);
  await app.p.goto(s.url+'/medir?motor=svg');
  await app.p.click('#me-empezar');
  await app.p.waitForSelector('#me-otra');
  const informe=await app.p.inputValue('#me-texto');
  assert.match(informe,/^Libro DCA · Rendimiento/);
  await app.cerrar();
  for(const width of [320,1100]){
    const p=await b.newPage({viewport:{width,height:840}});
    const fallos=[],red=[];
    p.on('pageerror',e=>fallos.push(e.message));
    p.on('request',r=>{if(r.url().startsWith('http'))red.push(r.url())});
    await p.setContent(html);
    const comparar=async(a,c)=>{
      await p.fill('#in-a',a);
      await p.fill('#in-b',c);
      await p.click('#comparar');
    };
    await comparar(informe,informe);
    assert.ok(await p.isEnabled('#exportar'),await p.innerText('#estado'));
    assert.equal(await p.locator('#resultados article').count(),8);
    assert.match(informe,/SVG al empezar · SVG al terminar/);
    assert.match(informe,/pausas de más de 50 ms (\d+) · valle (\d+) · resto (\d+)/);
    const ampliado=control(225).replace('al empezar','al empezar · SVG al terminar')
      .replace('50 ms 0','50 ms 3 · valle 2 · resto 1');
    await comparar(ampliado,ampliado.replace('60 Hz','59 Hz'));
    assert.match(await p.innerText('#resultados'),/Valle 2 · Resto 1/);
    await comparar(ampliado,ampliado.replace('60 Hz','30 Hz'));
    assert.match(await p.innerText('#aviso'),/cadencias distintas/i);
    assert.doesNotMatch(await p.locator('article').first().innerText(),/B − A|Sin cambio/);
    for(const invalido of [ampliado.replace('SVG al terminar','WebGL al terminar'),
      ampliado.replace('valle 2','valle 4'),ampliado.replace('efectos todos','efectos todos · Doomsday')]){
      await comparar(ampliado,invalido);
      assert.ok(await p.isDisabled('#exportar'));
    }
    await comparar([273,371,363].map(control).join('\n\n'),[302,305,311].map(control).join('\r\n'));
    const saldo=p.locator('article').filter({hasText:'Hasta ver el saldo'});
    assert.deepEqual(await saldo.locator('.numero').allTextContents(),['363 ms','305 ms']);
    assert.match(await saldo.innerText(),/-58/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.evaluate(axe.source);
    const a=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
    assert.deepEqual(a,[]);
    if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/comparador'+width+'.png',fullPage:true});
    const espera=p.waitForEvent('download');
    await p.click('#exportar');
    const descarga=await espera;
    const csv=await readFile(await descarga.path(),'utf8');
    assert.equal(csv.split('\n').length,7);
    assert.doesNotMatch(csv,/Libro DCA|Luna|sats|Rendimiento/);
    await comparar(control(124),control(100).replace('SVG','WebGL'));
    assert.match(await p.innerText('#estado'),/distintas/);
    await p.selectOption('#tipo',{index:2});
    await p.click('#comparar');
    assert.ok(await p.isEnabled('#exportar'));
    await p.selectOption('#tipo',{index:1});
    await comparar(control(111),control(128).replace('58 fps','sin muestra').replace('60 Hz','sin muestra · estimación incierta'));
    assert.match(await p.innerText('#aviso'),/incierta/);
    assert.match(await p.innerText('#resultados'),/Sin muestra/);
    for(const otro of ['',control(300).replace('todos','todos · prueba parcial'),control(121)+'\n=saldo',control(300).replace('SVG','<img src=q>')]){
      await comparar(control(300),otro);
      assert.ok(await p.isDisabled('#exportar'));
      assert.equal(await p.locator('article').count(),0);
      assert.ok(await p.isHidden('#salida'));
    }
    await p.click('#limpiar');
    assert.equal(await p.inputValue('#in-a'),'');
    assert.equal(await p.inputValue('#in-b'),'');
    assert.deepEqual(fallos,[]);
    assert.deepEqual(red,[]);
    await p.close();
    console.log('OK 117/145 · Comparador local, CSV, medianas, privacidad y axe',width);
  }
}finally{await b.close();s.parar()}
