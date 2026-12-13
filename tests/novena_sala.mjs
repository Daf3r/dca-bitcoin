// Los controles se verifican con teclas físicas simuladas. El mando Panasonic sigue en 117.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const width of [1280,1920]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width*9/16,lector:width===1280,
      muestra:true,hora:12,dia:'2026-08-11',tema:'oscuro'});
    const tecla=k=>p.keyboard.press(k);
    const hora=()=>p.evaluate(()=>[window.libroCielo.hora(),localStorage.getItem('libro.hora')]);
    const foco=()=>p.evaluate(()=>document.activeElement.id);
    const sinCifras=async()=>{
      assert.doesNotMatch(await p.innerText('#tv-marco'),/sats|BTC|USD|[$@]|Ana\b|\d{4}/i);
      assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#tv-mando button:not([hidden]),#tvm-desc,#tvm-t')].every(e=>{
        const r=e.getBoundingClientRect();return r.top>=0 && r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1;
      })));
    };
    const accesible=async()=>{
      const v=await p.evaluate(async()=>(await axe.run(document.querySelector('#tv-marco'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(v,[]);
    };
    try{
      await abrir('/?motor=svg#tv');
      await p.evaluate(axe.source);
      const real=await hora();
      await tecla('ArrowLeft');
      await tecla('ArrowLeft');
      await p.waitForSelector('.sl-lago');
      await tecla('Enter');
      const lugar=await p.innerText('#tvm-cuenta');
      const original=await p.innerHTML('#tvm-lienzo');
      await tecla('ArrowUp');
      assert.equal(await foco(),'tvm-explorar');
      await tecla('Enter');
      const luces=new Set();
      for(let i=0;i<4;i++){
        luces.add(await p.innerText('#tvm-t'));
        await sinCifras();
        assert.deepEqual(await hora(),real);
        if(i===1){await foto('mirador-tv-'+width);await accesible();}
        await tecla('ArrowRight');
      }
      assert.equal(luces.size,4);
      await tecla('Escape');
      assert.equal(await p.innerText('#tvm-cuenta'),lugar);
      assert.equal(await p.innerHTML('#tvm-lienzo'),original);
      assert.ok(await p.locator('html[data-sala-pausa]').count());
      await tecla('Escape');
      assert.equal(await foco(),'tv-album');
      console.log('OK · luces',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
