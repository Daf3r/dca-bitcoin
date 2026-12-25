// Los avisos temporales del cielo dejan libre la subida y la calle.
// Los avisos accionables conservan su sitio, incluso después de desplazarse.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {efemeride} from '../app/static/lib.js';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height,hora,tema,grande=false] of [
    [320,568,19,'oscuro'],[390,664,15,'claro'],[430,873,8,'oscuro'],
    [768,1024,19,'claro'],[844,390,10,'oscuro'],
    [320,568,10,'oscuro',true],[390,664,14,'claro',true],[568,320,16,'claro',true],
  ]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,hora,dia:'2026-12-14',muestra:true,tema,config:grande?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    await abrir();
    await p.waitForSelector('#m-yo:not(.anda)');
    const caso=width+(grande?'XL':'');
    assert.equal(await p.locator('#m-parada').isVisible(),true,caso+' · se ve la próxima meta');
    const avisar=(texto,diario,titular)=>p.evaluate(async ({texto,diario,titular})=>{
      const url=performance.getEntriesByType('resource').find(r=>r.name.includes('/avisar.js'))?.name;
      const ui=await import(url);
      ui.avisar('');
      ui.avisar(texto,null,diario,{ms:20000, efemeride:diario, titular});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },{texto,diario,titular});
    const pizza=efemeride('2026-05-22');
    const fiesta=await p.evaluate(()=>window.libroCielo.avisoValle('2026-08-06'));
    for(const [motivo,{texto:frase,titular}] of [['cielo',{texto:'Noche de Gemínidas',titular:'Gemínidas'}],['fiesta',fiesta],['pizza',pizza]]){
      await avisar(frase,true,titular);
      assert.equal(await p.textContent('#aviso-titular'),titular);
      assert.equal(await p.textContent('#aviso-txt'),frase);
      const q=await p.evaluate(async ()=>{
        const url=performance.getEntriesByType('resource').find(r=>r.name.includes('/montana.js'))?.name;
        const {franjaDelTren}=await import(url);
        const caja=s=>document.querySelector(s).getBoundingClientRect(), a=caja('#aviso-titular');
        const toca=b=>b.width && b.height && b.left<a.right+1 && a.left<b.right+1 && b.top<a.bottom+1 && a.top<b.bottom+1;
        const cruces=[...document.querySelectorAll('.marca,#cuenta-btn,#cotizacion,#t-saldo,#s-ocultar svg,#s-sats,.saldo-v em,#s-valor,.prox,.yo-anillo,.eti-yo,.campo-txt,.v-pueblo,.campo,.eco-txt,#m-parada:not([hidden]),#anotar')].filter(e=>toca(e.getBoundingClientRect())).map(e=>e.getAttribute('class')||e.id);
        const via=franjaDelTren(document.querySelector('#montana'));
        if(via) {
          const {x,y,w,h}=via;
          if(toca(new DOMRect(x,y,w,h)))cruces.push('tren');
          for(const id of ['#m-parada','.eti-yo']){
            const q=caja(id);
            if(q.left<x+w && q.right>x && q.top<y+h && q.bottom>y)cruces.push('tren con '+id);
          }
        }
        const cot=caja('#cotizacion');
        for(const n of document.querySelectorAll('.campo-txt,.campo-ico,.cima-mastil')){
          const q=n.getBoundingClientRect();
          if(q.left<cot.right && q.right>cot.left && q.top<cot.bottom && q.bottom>cot.top)cruces.push('precio en '+n.getAttribute('class'));
        }
        const tr=document.querySelector('#m-sendero'), m=tr.getScreenCTM(), l=tr.getTotalLength();
        for(let i=0;i<=l;i+=2){
          const {x,y}=tr.getPointAtLength(i);
          const v=new DOMPoint(x,y).matrixTransform(m);
          if(toca(new DOMRect(v.x-5,v.y-5,10,10))) {cruces.push('sendero');break;}
        }
        return {cruces, visible:a.left>=0&&a.right<=innerWidth+1&&a.width>0&&a.height>0&&a.top>0&&a.bottom<=innerHeight};
      });
      if(motivo==='fiesta')await foto(`aviso-${caso}-ahora`);
      assert.ok(q.visible,`${caso} · ${motivo} en pantalla`);
      assert.deepEqual(q.cruces,[],`${caso} · ${motivo} no tapa datos, ruta, casas ni personas`);
    }
    await p.evaluate(()=>scrollBy({top:185,behavior:'instant'}));
    await avisar('Libro de prueba',false);
    assert.equal(await p.locator('#aviso-titular').isVisible(),false);
    assert.equal(await p.locator('#aviso').evaluate(e=>getComputedStyle(e).position),'fixed');
    await p.click('#aviso-btn');
    await p.locator('#aviso').waitFor({state:'hidden'}); // se despide antes de quitarse (642)
    await cerrar();
  }
  console.log('335 · Los avisos del calendario respetan el saldo, el sendero y la plaza');
} finally {await b.close();s.parar()}
