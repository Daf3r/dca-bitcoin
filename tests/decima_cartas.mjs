// El arte se descarga desde un libro ficticio. Solo se conserva si se pide una captura.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {leerJpg} from './jpeg.mjs';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,1280,320]) {
    const movil=width!==1280;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width===320?640:840,muestra:true,lector:width===320,
      tema:movil?'oscuro':'claro',config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    const externos=[];
    p.on('console',m=>{if(m.type()==='error')externos.push(m.text().slice(0,84))});
    try{
      if(width===320)await p.emulateMedia({reducedMotion:'reduce'});
      await abrir();
      await p.click('#pestanas [data-pestana=historia]');
      await p.waitForSelector('#dh-fondos');
      assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('cartas-luz.js'))),false);
      await p.click('#dh-fondos');
      const d=p.locator('#d-cartas');
      await d.waitFor();
      const comprobar=async()=>{
        assert.ok(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
        // Las cinco luces son fotos del valle en 3D; el portal sigue siendo un dibujo.
        const portal=await d.locator('#cl-luces button').last().getAttribute('aria-pressed')==='true';
        assert.equal(await d.locator(portal?'#cl-arte > svg':'#cl-arte > img.lista').count(),1);
        assert.equal(await d.locator('#cl-arte > *').count(),1);
        assert.equal(await d.locator('text,image,foreignObject,script').count(),0);
        assert.doesNotMatch(await d.innerText(),/Luna|Ana\b|BTC|sats|USD|@|\$/i);
        assert.equal(await d.locator('#cl-luces button').count(),6);
        assert.equal(await d.locator('#cl-luces [aria-pressed=true]').count(),1);
      };
      await d.locator('#cl-arte > img.lista').waitFor();
      await comprobar();
      // La entrada del diálogo parte de opacidad cero. Medir el estado de lectura
      // también cuando CAPTURAS está desactivado y foto() vuelve de inmediato.
      await d.evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
      assert.equal(await d.evaluate(el=>getComputedStyle(el).opacity),'1');
      await foto('fondos-'+width);
      await p.evaluate(axe.source);
      const errores=await p.evaluate(async()=>(await axe.run(document.querySelector('#d-cartas'),{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary]));
      assert.deepEqual(errores,[]);
      const nombres=new Set();
      if(width!==320)for(let i=0;i<6;i++){
        await d.locator('#cl-luces button').nth(i).click();
        await d.locator('#cl-arte > :is(svg,img.lista)').waitFor();
        await comprobar();
        const archivo=p.waitForEvent('download');
        await p.click('#cl-guardar');
        const dl=await archivo;
        assert.match(dl.suggestedFilename(),/^valle-[a-z-]+\.jpg$/);
        nombres.add(dl.suggestedFilename());
        const jpg=await readFile(await dl.path()),{medidas,personal}=leerJpg(jpg);
        assert.deepEqual(medidas,movil?[1440,2880]:[2560,1440]);
        assert.equal(personal,false,'sin etiquetas dentro del archivo');
        assert.ok(jpg.length>90_000,dl.suggestedFilename()+' '+jpg.length);
        if(process.env.CAPTURAS)await dl.saveAs(process.env.CAPTURAS+'/'+dl.suggestedFilename());
        await dl.delete();
      }
      if(width!==320)assert.equal(nombres.size,6);
      await d.locator('#cl-formato [aria-pressed=false]').click();
      await d.locator('#cl-arte > :is(svg,img.lista)').waitFor();
      await comprobar();
      await p.keyboard.press('Escape');
      await d.waitFor({state:'detached'});
      assert.equal(await p.evaluate(()=>document.activeElement.id),'dh-fondos');
      if(width===390){
        await p.click('#dh-vistas [data-vh=linea]');
        const linea=p.locator('#dh-sec-linea');
        if(!await linea.evaluate(e=>e.open))await linea.locator('summary').first().click();
        await p.click('#dh-recuerdo');
        await p.click('#dr-luces [value="22"]');
        await p.click('#dr-fondos');
        await d.waitFor();
        assert.equal(await p.innerText('#cl-titulo'),'El farol del pescador');
        await p.evaluate(()=>document.documentElement.toggleAttribute('data-discreto',true));
        await d.waitFor({state:'detached'});
      }
      assert.deepEqual(externos,[]);
      console.log('OK · Cartas',width,nombres.size);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
