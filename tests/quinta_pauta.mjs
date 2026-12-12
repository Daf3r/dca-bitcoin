import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina, servidor} from './segunda_base.mjs';
import {recortePauta} from '../app/static/arte-historia.js';

for(const n of [1,16,17,30,49,60]){
  const fig={modo:'dia',figuras:Array.from({length:n},(_,i)=>({i}))};
  assert.equal(recortePauta(fig,0).j,0);
  assert.equal(recortePauta(fig,n-1).j,Math.ceil(n/16)-1);
}
const b=await chromium.launch();
try{
  for(const width of [430,320,1440]){
    const muestra=width===430, lector=width===320, s=await servidor(muestra?'portafolio':'mil');
    try{
      const {p,abrir,foto,cerrar}=await pagina(b,s.url,{width,height:width===320?640:873,muestra,lector,
        tema:width===1440?'claro':'oscuro',efectos:lector?'ninguno':'todos',
        config:lector?{letra:'muy-grande',contraste:'alto'}:{}});
      p.setDefaultTimeout(24000);
      await abrir();
      await p.evaluate(axe.source);
      await p.click('#pestanas [data-pestana="historia"]');
      await p.click('#dh-vistas [data-vh="partitura"]');
      const valor=()=>p.inputValue('#dh-recorrer');
      const posicion = await p.locator('#dh-recorrer').evaluate(c=>{
        c.valueAsNumber=Math.ceil(c.max*.6);c.dispatchEvent(new Event('input'));return c.valueAsNumber;
      });
      const inicial = await p.getAttribute('#dh-lienzo svg','viewBox');
      assert.equal(await p.innerText('#dh-tocar'),'Tocar desde aquí');
      await p.click('#dh-ampliar');
      await p.waitForSelector('#d-pauta[open] #dh-recorrer:focus');
      assert.notEqual(await p.getAttribute('#dh-lienzo svg','viewBox'),inicial);
      assert.equal(await p.locator('#dh-lienzo').count(),1);
      const revisar=async()=>{
        const r=await p.evaluate(async()=>{
          const dialogo=document.querySelector('#d-pauta'), marca=document.querySelector('#dh-lienzo .pieza.sel');
          const v=document.querySelector('#dh-lienzo svg').viewBox.baseVal;
          const m=marca.getBBox();
          const pos=m.y+m.height/2;
          const a=await axe.run(dialogo,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']});
          return {exceso:dialogo.scrollWidth-dialogo.clientWidth,dentro:pos>=v.y &&pos<=v.y+v.height,
            axe:a.violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])};
        });
        assert.deepEqual(r,{exceso:0,dentro:true,axe:[]});
      };
      await p.waitForTimeout(320);
      await foto('atril'+width);
      await revisar();
      if(width<=430) {
        for(const [w,h] of [[873,430],[667,375]]){
          await p.setViewportSize({width:w,height:h});
          await p.waitForSelector('#d-pauta .dp-barra #dh-anios');
          await p.waitForTimeout(360);
          await foto((w===873?'atril-horizontal':'atril-667')+(lector?'-grande':''));
          await revisar();
          const incompletos=await p.evaluate(()=>Array.from(document.querySelectorAll('#dp-cerrar,#dh-tocar,#dh-ver,#dh-limpiar,#dh-ant,#dh-sig'))
            .filter(b=>{const r=b.getBoundingClientRect();return r.height<48||r.bottom>innerHeight||r.top<0})
            .map(b=>[b.id,b.getBoundingClientRect().bottom]));
          assert.deepEqual(incompletos,[]);
        }
        await p.setViewportSize({width,height:lector?640:873});
        await p.waitForSelector('#dh-objeto #dh-anios');
      }
      await p.evaluate(()=>{
        window.sonaron=[];
        const el=document.querySelector('#dh-lienzo');
        new MutationObserver(rs=>{
          for(const r of rs) if(r.target.classList.contains('sonando')) window.sonaron.push(Number(r.target.dataset.i));
        }).observe(el,{subtree:true,attributes:true,attributeFilter:['class']});
      });
      await p.click('#dh-tocar');
      await p.waitForFunction(()=>window.sonaron.length>=2);
      assert.equal(await p.evaluate(()=>window.sonaron[0]),posicion-1);
      await p.click('#dh-tocar');
      assert.equal(await valor(),String(posicion));
      await p.locator('#dh-recorrer').press('End');
      assert.equal(await valor(),await p.getAttribute('#dh-recorrer','max'));
      await revisar();
      await p.click('#dh-tocar');
      await p.waitForFunction(()=>!document.querySelector('#dh-objeto[data-suena]'));
      assert.ok(await p.isDisabled('#dh-sig'));
      await p.click('#dh-ver');
      await p.click('#db-volver');
      await p.waitForSelector('#d-pauta[open] #dh-ver:focus');
      assert.equal(await valor(),await p.getAttribute('#dh-recorrer','max'));
      await p.keyboard.press('Escape');
      await p.waitForSelector('#dh-ampliar:focus');
      assert.equal(await p.getAttribute('#dh-lienzo svg','viewBox'),inicial);
      await p.click('#dh-ampliar');
      await p.click('#dh-limpiar');
      await p.click('#dh-tocar');
      await p.click('#dp-cerrar');
      assert.equal(await p.locator('.sonando,#dh-objeto[data-suena]').count(),0);
      assert.equal(await p.locator('#dh-galeria #dh-objeto').count(),1);
      await cerrar();
      console.log('OK 138/139',width);
    }finally{s.parar()}
  }
}finally{await b.close()}
