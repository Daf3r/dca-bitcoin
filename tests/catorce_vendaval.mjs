// Se anuncia y se ve en Resumen con una cotización real de la API simulada.
// Sin atajos de animación ni clics en El pueblo.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
const dia='2026-03-10';
try{
  for(const [width,cambio,escena] of [[430,-12,'pan'],[1360,13,'globo'],[320,5,'globo'],[390,-6,'pan']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:873,escala:width===430?3:1,
      hora:10,dia,muestra:true,tema:'oscuro',config:{delDia:dia}});
    p.setDefaultTimeout(36000);
    const serie=Array.from({length:121},(_,i)=>[new Date(Date.now()-(121-i)*864e5).toISOString().slice(0,10),50000]);
    await p.route('**/api/historico?*',r=>r.fulfill({json:{precios:serie}}));
    await p.route('**/api/precio',r=>r.fulfill({json:{precio:50000+cambio*500,ts:Date.now(),fuente:'Prueba',viejo:false}}));
    await abrir();
    const calle=p.locator('#montana > .v-paseantes');
    await p.waitForSelector('.v-paseantes[data-escena='+escena+']');
    assert.equal(await calle.count(),1);
    assert.equal(await p.locator('#m-pueblo').getAttribute('aria-description').then(t=>t.includes('gato')),Math.abs(cambio)>=10);
    assert.equal(await p.locator('dialog[open]').count(),0);
    const foto=()=>calle.evaluate(c=>c.toDataURL().slice(-5500));
    const a=await foto();
    await p.waitForFunction(a=>document.querySelector('.v-paseantes').toDataURL().slice(-5500)!==a,a);
    assert.equal(await p.locator('#principal').getAttribute('data-pestana'),'resumen');
    if(width===430){
      await p.setViewportSize({width:412,height:873});
      await p.waitForSelector('.v-paseantes[data-escena=pan]');
    }
    await p.evaluate(async()=>{
      const m=await import([...document.querySelectorAll('link[rel=modulepreload]')].find(e=>e.href.includes('/montana.js')).href);
      m.fijarValleSiguePrecio(false);
    });
    await p.waitForFunction(()=>document.querySelector('.v-paseantes')?.dataset.escena==='calle');
    assert.equal(await calle.count(),1);
    assert.ok(!await p.locator('#m-pueblo').getAttribute('aria-description').then(t=>t.includes('gorra')||t.includes('globo de pan')));
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForSelector('.v-paseantes',{state:'detached'});
    await cerrar();
    console.log('327 · Plaza sin tocar, vuelta y movimiento reducido',width,cambio);
  }
}finally{await b.close();s.parar();}
