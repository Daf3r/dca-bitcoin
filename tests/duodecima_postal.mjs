// 212 y 454 · La postal es una foto del valle en 3D. Ni el libro ni los textos de la tarjeta se rasterizan.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {leerJpg} from './jpeg.mjs';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,1280,320]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?640:852,muestra:true,
      tema:width===1280?'claro':'oscuro',lector:width===320,hora:width===1280?'21':'12',
      config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(35000);
    try{
      await abrir();
      const boton=p.locator('#const-postal'),d=p.locator('#d-cartas');
      assert.equal(await boton.count(),1);
      await boton.scrollIntoViewIfNeeded();
      await p.waitForSelector('#const-mirador .cs-cara');
      const foto=async (el,nombre)=>{
        if(process.env.CAPTURAS)await el.screenshot({path:process.env.CAPTURAS+'/'+nombre+'-'+width+'.png'});
      };
      await foto(p.locator('.rep-const'),'mirador');
      // Esperar al final del desplazamiento y la transición de la tarjeta.
      // El área de diseño es entera. El navegador puede devolver 47,99997
      // en un rectángulo transformado aunque el botón mida exactamente 48.
      await boton.click({trial:true});
      assert.ok(await boton.evaluate(el=>el.offsetWidth>=48 && el.offsetHeight>=48));
      const posiciones=await boton.evaluate(el=>{
        const r=el.getBoundingClientRect(),oso=document.querySelector('.cs-cara').getBoundingClientRect();
        return [r.toJSON(),oso.toJSON()];
      });
      const [r,oso]=posiciones;
      assert.ok(r.height>=44 && r.width>=44 && (r.left>=oso.right || r.bottom<=oso.top),JSON.stringify(posiciones));
      await boton.click();
      await d.waitFor();
      await d.evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
      assert.equal(await d.locator('#cl-luces [aria-pressed=true]').innerText(),width===1280?'Noche':'Día');
      assert.equal(await d.locator('#cl-luces button').count(),3);
      await foto(d,'postal');
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=> (await axe.run('#d-cartas',{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])),[]);
      const nombres=new Set(),pesos=new Set();
      if(width===1280)await d.locator('#cl-formato [aria-pressed=false]').click();
      for(const luz of await d.locator('#cl-luces button').all()){
        await luz.click();
        await d.locator('#cl-arte > img.lista').waitFor();
        assert.ok(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
        assert.equal(await d.locator('text,image,foreignObject,script,use,style').count(),0);
        assert.doesNotMatch(await d.innerHTML(),/Luna|Ana\b|BTC|sats|USD|@|\$|var\(|#cs-|20\d\d-/i);
        if(width===320)continue;
        const archivo=p.waitForEvent('download');
        await p.click('#cl-guardar');
        const dl=await archivo;
        assert.match(dl.suggestedFilename(),/^mirador-(dia|ocaso|noche)-(cuadrada|panoramica)\.jpg$/);
        nombres.add(dl.suggestedFilename());
        const jpg=await readFile(await dl.path()),{medidas,personal}=leerJpg(jpg);
        assert.deepEqual(medidas,width===390?[2048,2048]:[2560,1440]);
        assert.equal(personal,false,'sin etiquetas dentro del archivo');
        pesos.add(jpg.length);
        assert.ok(jpg.length>90_000,dl.suggestedFilename()+' '+jpg.length);
        if(process.env.CAPTURAS)await dl.saveAs(process.env.CAPTURAS+'/'+dl.suggestedFilename());
        await dl.delete();
      }
      if(width!==320)assert.deepEqual([nombres.size,pesos.size],[3,3]);
      await p.keyboard.press('Escape');await d.waitFor({state:'detached'});
      assert.equal(await p.evaluate(()=>document.activeElement.id),'const-postal');
      await boton.click();await d.waitFor();
      await p.evaluate(()=>document.documentElement.setAttribute('data-discreto',''));
      await d.waitFor({state:'detached'});
      assert.ok(await boton.isHidden());
      console.log('OK · Postal del mirador',width,nombres.size,'JPG');
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
