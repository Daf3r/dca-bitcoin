import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina,servidor } from './segunda_base.mjs';
const browser=await chromium.launch(),srv=await servidor();
try {
  for (const efectos of ['todos','ninguno']) {
    const {p,cerrar}=await pagina(browser,srv.url,{width:1440,height:940,dia:'2026-03-10',hora:'11',efectos});
    await p.goto(srv.url+'/ambiente?motor=svg');
    await p.waitForSelector('#am-juegos button');
    console.log(efectos,await p.locator('#am-juegos button').evaluateAll(bs=>bs.map(b=>b.dataset.sitio)));
    for(const sitio of ['tren','torre','perro','gallinas']) {
      const b=p.locator('[data-sitio="'+sitio+'"]');
      assert.equal(await b.count(),1,sitio);
      for (let i=0;i<2;i++) {
        const estado=await b.evaluate(async b=>{
          b.click();
          const anterior=b.querySelector('svg')?.getAnimations()[0];
          b.click();
          const nuevo=b.querySelector('svg')?.getAnimations()[0];
          if(nuevo) {
            await nuevo.ready;
            nuevo.pause();
            nuevo.currentTime=540;
          }
          return [b.childElementCount,anterior?.playState,nuevo&&getComputedStyle(nuevo.effect.target).opacity,document.querySelector('#am-aviso').textContent];
        });
        assert.ok(estado[3]);
        assert.equal(estado[0],efectos==='todos'?1:0);
        if(efectos==='todos') assert.ok(estado[1]==='idle' && +estado[2]>.4,JSON.stringify(estado));
        await p.evaluate(()=>{
          for(const hidden of [true,false]) {
            Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
            document.dispatchEvent(new Event('visibilitychange'));
          }
          delete document.hidden;
        });
        assert.equal(await b.locator('svg').count(),0);
      }
    }
    await cerrar();
  }
} finally { srv.parar();await browser.close(); }
