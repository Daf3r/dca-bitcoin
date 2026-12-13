// Los controles se verifican con teclas físicas simuladas. El mando Panasonic sigue en 117.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const width of [1280,1920]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width*9/16,lector:width===1280,
      muestra:true,hora:12,dia:'2026-08-11',tema:'oscuro',config:{incursion:width===1920?1:0}});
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
      await p.clock.install({time:new Date('2026-08-11T18:00:00Z')});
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
      await tecla('ArrowDown');
      if(await foco()==='tvm-pausa')await tecla('ArrowDown');
      assert.equal(await foco(),'tvm-paseo');
      await tecla('ArrowDown');
      assert.equal(await foco(),'tvm-contraste');
      await tecla('Enter');
      assert.equal(await p.getAttribute('#tvm-contraste','aria-pressed'),'true');
      await sinCifras();
      await accesible();
      assert.ok(await p.locator('#tvm-contraste').evaluate(e=>parseFloat(getComputedStyle(e).outlineWidth)>=4));
      await foto('contraste-'+width);
      await tecla('ArrowUp');
      assert.equal(await foco(),'tvm-paseo');
      await tecla('Enter');
      const proy=p.locator('#proyeccion');
      await proy.waitFor();
      assert.equal(await proy.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 0)');
      assert.equal(await foco(),'proy-pausa');
      const vista=()=>proy.locator('h2').innerText();
      const primera=await vista();
      await p.clock.fastForward(13000);
      assert.notEqual(await vista(),primera);
      await tecla('Enter');
      const segunda=await vista();
      await p.clock.fastForward(42000);
      assert.equal(await vista(),segunda);
      const vistas=new Set();
      for(let j=0;j<6;j++){
        const t=await vista();
        vistas.add(t);
        assert.doesNotMatch(await proy.innerText(),/sats|USD|BTC|compras?|[$@]|\d{4}/i);
        if(t==='Doomsday'){
          assert.equal(await proy.locator('.in-torre,.in-castillo').count(),2);
          assert.equal(await proy.locator('image,img,audio').count(),0);
          await p.waitForFunction(()=>['.in-castillo','.in-torre','.in-cosmos'].every(sel=>
            document.querySelector('#proyeccion '+sel+' use')?.getBBox().width>100));
          await foto('incursion-tv-'+width);
        }
        await tecla('ArrowRight');
      }
      assert.equal(vistas.size,width===1920?6:5);
      assert.equal(vistas.has('Doomsday'),width===1920);
      // Una actualización mientras se proyecta no debe desvelar un saldo.
      await p.evaluate(async()=>{
        const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
        const tv=await import(document.querySelector('link[href^="/tv.js"]').href);
        S.compras=[...S.compras];
        tv.pintarTV();
        tv.fiestaTV(30,50,20);
      });
      assert.ok(await proy.isVisible());
      assert.ok(await p.isHidden('#tv-fiesta'));
      await tecla('Escape');
      assert.ok(!await proy.count());
      assert.equal(await foco(),'tvm-paseo');
      assert.equal(await p.innerText('#tvm-cuenta'),lugar);
      assert.deepEqual(await hora(),real);
      assert.ok(await p.locator('html[data-sala-pausa]').count());
      await tecla('ArrowDown');
      assert.equal(await foco(),'tvm-contraste');
      await tecla('Enter');
      assert.equal(await p.getAttribute('#tvm-contraste','aria-pressed'),'false');
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.sala.contraste')),'0');
      await tecla('Escape');
      assert.equal(await foco(),'tv-album');
      console.log('OK · luces',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
