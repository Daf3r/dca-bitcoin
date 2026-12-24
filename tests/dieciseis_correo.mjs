// 363 · Cada entrega tiene su sello. El apunte se entiende sin la lámina
// y salir de TV descarta la fiesta, incluso antes de que venza su plazo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const [width,height] of [[1280,720],[1920,1080],[1024,768],[390,844],[320,568],[844,390]]){
    const lento=width===1024;
    const {p,abrir,cerrar}=await pagina(b,s.url,{
      width,height,dia:'2026-12-14',hora:width===1920?10:18,tema:'oscuro',lector:true,
      efectos:width===1920?'ninguno':'todos',
    });
    let soltar;
    const arte=new Promise(fin=>{soltar=fin;});
    if(lento)await p.route('**/avisos-tv.webp*',async r=>{await arte;await r.continue();});
    try{
      await p.clock.setFixedTime(new Date('2026-12-15T00:12:00Z'));
      await abrir('/?motor=svg#tv');
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      await p.evaluate(async()=>{
        window.tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
      });
      if(lento){
        await p.evaluate(()=>window.tv.fiestaTV(50,150,100));
        await p.waitForSelector('#tv-fiesta[data-sitio="1"] #tvf-txt');
        assert.equal(await p.textContent('#tvf-txt'),'+100 sats');
        assert.ok(await p.locator('.tvf-sello').isVisible()); // su sitio, ya reservado
      }
      soltar();
      await p.waitForSelector('html[data-tv-grabados]',{state:'attached'});
      for(const [sello,saldo,sats,valor] of [
        ['carta',90000,5000,'+5,000 sats'],
        ['bandera',90000,30000,'100k sats'],
        ['medalla',900000,200000,'1M sats'],
      ]){
        const datos=await p.evaluate(([saldo,sats])=>{
          const q=s=>document.querySelector(s);
          window.tv.fiestaTV(saldo,saldo+sats,sats);
          const caja=q('#tv-fiesta'), imagen=q('.tvf-sello');
          const mueve=imagen.getAnimations().some(a=>a.animationName==='tvf-saluda');
          for(const a of caja.getAnimations({subtree:true})) if(a.effect.getTiming().iterations!==Infinity) a.finish();
          const r=caja.getBoundingClientRect(),d=imagen.getBoundingClientRect();
          const lamina=getComputedStyle(imagen);
          const cabe=['#tvf-k','#tvf-txt','#tvf-sub'].every(s=>{
            const e=q(s),t=e.getBoundingClientRect();
            return e.scrollWidth<=e.clientWidth+1 && t.left>=Math.max(r.left,d.right)-1 &&
              t.right<=r.right+1 && t.top>=r.top-1 && t.bottom<=r.bottom+1;
          });
          return {
            sitio:caja.dataset.sitio,ultimo:q('#tv-ultimo').dataset.sitio,
            valor:q('#tvf-txt').textContent,lamina:lamina.backgroundImage,
            celda:lamina.backgroundPositionX,forma:d.width/d.height,cabe,visible:d.width, mueve,
          };
        },[saldo,sats]);
        assert.equal(datos.sitio,'1',JSON.stringify(datos));
        assert.equal(datos.ultimo,'0');
        assert.equal(datos.valor,valor);
        assert.match(datos.lamina,/\/avisos-tv\.webp/);
        assert.equal(datos.celda,{carta:'0px',bandera:'50%',medalla:'100%'}[sello]);
        assert.ok(datos.cabe,width+' · '+JSON.stringify(datos));
        if(width===320 && !datos.visible)continue; // aquí puede quedar solo el texto
        assert.ok(datos.visible>0 && Math.abs(datos.forma-288/276)<.02,width+' · '+JSON.stringify(datos));
        if(width===1920)assert.equal(datos.mueve,false);
        else assert.ok(datos.mueve);
      }
      if(width===320){
        await p.setViewportSize({width:1280,height:720});
        await p.waitForSelector('#tv-fiesta[data-sitio="1"]:not(.compacta) .tvf-sello');
        assert.equal(await p.textContent('#tvf-txt'),'1M sats');
      }
      await p.evaluate(()=>window.tv.salirTV());
      assert.ok(await p.locator('#tv-fiesta').evaluate(e=>e.hidden));
      assert.equal(await p.textContent('#tvf-txt'),'');
      console.log('363 · '+width+' · carta, bandera, medalla y salida'+(lento?' con entrega tardía':''));
    }finally{soltar();await cerrar();}
  }
}finally{await b.close();s.parar();}
