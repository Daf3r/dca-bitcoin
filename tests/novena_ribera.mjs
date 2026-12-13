import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { servidor, pagina } from './segunda_base.mjs';
import { faunaAhora, especies } from '../app/static/arte-fauna.js';

for (const epoca of ['seca','lluviosa']) {
  const horas=Array.from({length:24},(_,h)=>faunaAhora(h+.5,false,'',epoca));
  assert.deepEqual(new Set(horas),new Set(Object.keys(especies)));
  assert.equal(faunaAhora(16,true,'',epoca),'rana');
  assert.equal(faunaAhora(16,true,'ss-silencio',epoca),null);
}
assert.equal(faunaAhora(17,false,'','lluviosa'),'rana');
assert.equal(faunaAhora(17,false,'','seca'),'conejo');
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']}), s=await servidor('portafolio');
try {
  for (const [width,dia,motor] of [[430,'2026-02-10','svg'],[1150,'2026-07-10','pixi']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:880,muestra:true,dia,hora:7,config:{incursion:1}});
    try {
      await abrir('/?motor='+motor);
      if(motor==='pixi') await p.waitForSelector('#montana[data-motor=pixi]');
      const visita=p.locator('#m-fauna'), lluvia=dia.includes('-07-');
      const especie=lluvia?'colibri':'ardilla';
      assert.equal(await visita.getAttribute('data-visita'),especie);
      assert.ok(await visita.locator(lluvia?'.fa-gotas':'.fa-cortez').isVisible());
      await visita.click();
      assert.equal(await p.textContent('#fa-nombre'),especies[especie][0]);
      await p.keyboard.press('Escape');
      await p.evaluate(()=>window.libroCielo.fijarHora(19));
      await p.waitForSelector('#m-fauna[data-visita=luciernagas]');
      await p.waitForFunction(()=>document.querySelector('#m-fauna').getAnimations({subtree:true}).length>0);
      const estado=()=>visita.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.playState));
      await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
      await p.waitForSelector('html[data-escena-fuera]');
      assert.ok((await estado()).every(e=>e==='paused'));
      await p.evaluate(()=>window.scrollTo(0,0));
      await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-escena-fuera') && !document.querySelector('.escena').hasAttribute('data-desliza'));
      assert.ok((await estado()).includes('running'));
      await p.emulateMedia({reducedMotion:'reduce'});
      assert.ok(!(await estado()).includes('running'));
      console.log('OK · fauna',width,motor);
    } finally { await cerrar(); }
  }
} finally { await b.close();s.parar(); }
