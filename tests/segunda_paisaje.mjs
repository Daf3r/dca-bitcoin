// Mismo libro, orientación y hora a ambos lados del cambio de motor.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { servidor, pagina } from './segunda_base.mjs';

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const srv=await servidor();
try{
  const base={};
  for(const motor of ['svg','pixi']){
    const {p,abrir,foto,cerrar}=await pagina(browser,srv.url,{width:390,height:844,dia:'2026-05-20'});
    await p.addInitScript(()=>{
      Object.defineProperty(navigator,'deviceMemory',{get:()=>8});
      Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});
    });
    await abrir('/?motor='+motor);
    if(motor==='pixi')await p.waitForSelector('canvas.sierra-gl');
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    for(const [width,height,hora,dia] of [[390,844,6,'2026-03-10'],[844,390,12,'2026-07-20'],[1440,940,12,'2026-08-02'],[390,844,16,'2026-09-15'],[390,844,20,'2026-12-24']]){
      await p.setViewportSize({width,height});
      await p.evaluate(([h,d])=>{
        localStorage.setItem('libro.dia',d);
        window.libroCielo.fijarHora(h);
      },[hora,dia]);
      await p.waitForTimeout(950);
      const info=await p.evaluate(()=>{
        const q=s=>document.querySelector('#montana '+s);
        const paso=q('#m-yo').getAttribute('transform');
        const marcas=[...document.querySelectorAll('#montana .etapa')].map(e=>e.getAttribute('transform'));
        const recorte=getComputedStyle(q('.ribera-espejo')).clipPath;
        return {paso,marcas,roca:!!q('.v-q-islote'),recorte:recorte.includes('#m-orilla') && q('#m-orilla path')?.getAttribute('d')===q('.lago-agua').getAttribute('d'),motor:q('canvas.sierra-gl')?'pixi':'svg',
          desborde:document.documentElement.scrollWidth>innerWidth+1,
          invalido:!!document.querySelector('#montana [d*="NaN"]')};
      });
      assert.ok(info.recorte&&!info.desborde&&!info.invalido,JSON.stringify(info));
      assert.equal(info.motor,motor);
      const key=width+'-'+hora;
      if(motor==='svg')base[key]=info;
      else assert.deepEqual({...info,motor:'svg'},base[key]);
      console.log(motor,key,info.paso,info.marcas.length,info.roca);
      await foto('95-'+motor+'-'+key);
    }
    await cerrar();
  }
  assert.ok(Object.values(base).some(c=>c.roca));
} finally {srv.parar();await browser.close();}
