// Sala sin historial. Se usan las teclas del mando y el reloj simulado de
// Chromium. No requiere la hora local de la máquina ni una sesión real.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height] of [[1280,720],[320,660],[844,390],[1920,1080]]){
    const quieto=width===320;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,muestra:true,lector:width===1280||quieto,
      efectos:quieto?'ninguno':'todos',tema:quieto?'claro':'oscuro',config:quieto?{letra:'muy-grande'}:{},
      dia:'2026-12-14',hora:11});
    p.setDefaultTimeout(35000);
    const tecla=k=>p.keyboard.press(k);
    const mando=p.locator('#proyeccion');
    const programa=()=>mando.getAttribute('data-programa');
    const nombre=()=>p.innerText('#proy-titulo');
    const control=id=>p.locator('#proy-'+id);
    const tiempo=t=>p.clock.fastForward(t);
    const limpias=async()=>{
      assert.doesNotMatch(await mando.innerText(),/sats|USD|BTC|compras?|[$@]|Ana\b|\d{4}/i);
      const fallos=await mando.evaluate(d=>{
        const fuera=[];
        for(const el of d.querySelectorAll('h2,figure > svg,button:not([hidden])')){
          const r=el.getBoundingClientRect();
          if(r.left< -1||r.top< -1||r.bottom>innerHeight+1||r.right>innerWidth+1||
            el.tagName==='BUTTON'&&(r.width<44||r.height<44||el.scrollWidth>el.clientWidth+1))fuera.push([el.id,r.toJSON()]);
        }
        if(d.scrollHeight>d.clientHeight+1||d.scrollWidth>d.clientWidth+1)fuera.push('recorte');
        return fuera;
      });
      assert.deepEqual(fallos,[],'mando y vistas '+width+' '+JSON.stringify(fallos));
      assert.equal(await mando.locator('figure > svg').count(),1);
    };
    try{
      await p.clock.install({time:new Date('2026-12-14T17:00:00Z')});
      const red=[];
      p.on('request',r=>{ if(/estaciones-tv|viaje-tv|ritmo-postal/.test(r.url()))red.push(r.url()); });
      await abrir('/?motor=svg#tv');
      assert.equal(red.length,0);
      await tecla('ArrowLeft');
      await p.locator('#tvm-paseo').press('Enter');
      await mando.waitFor();
      assert.equal(await programa(),'paseo');
      assert.equal(await mando.locator('#proy-programas button').count(),4);
      assert.equal(await p.evaluate(()=>document.activeElement.id),'proy-pausa');
      await tecla('ArrowDown');
      assert.equal(await programa(),'anio');
      assert.match(await nombre(),/^Enero/);
      await limpias();
      if(width===1280){
        await p.clock.pauseAt(new Date('2026-12-14T17:02:00Z'));
        await tecla('Home');
        await tiempo(3000);
        await tecla('Enter');
        assert.ok(await mando.evaluate(e=>e.hasAttribute('data-pausa')));
        await tiempo(31500);
        assert.match(await nombre(),/^Enero/);
        assert.ok(await mando.evaluate(e=>e.querySelector('figure').getAnimations({subtree:true}).every(a=>a.playState==='paused')));
        await tecla('Enter');
        await tiempo(1900);
        assert.match(await nombre(),/^Enero/);
        await tiempo(100);
        assert.match(await nombre(),/^Febrero/);
        const anio=new Set(['Enero','Febrero']);
        for(let i=0;i<10;i++){
          await tiempo(5000);
          anio.add((await nombre()).split(' · ')[0]);
        }
        assert.equal(anio.size,12);
        await tiempo(5000);
        assert.match(await nombre(),/^Enero/);
        await tecla('Enter');
      }else if(quieto){
        await tiempo(30000);
        assert.match(await nombre(),/^Enero/);
        assert.equal(await mando.evaluate(e=>e.querySelector('figure').getAnimations({subtree:true}).length),0);
      }else await tecla('Enter');
      await tecla('ArrowRight');
      await foto('250-'+width);
      await tecla('ArrowDown');
      assert.equal(await programa(),'navidad');
      assert.match(await nombre(),/^14 de diciembre/);
      await limpias();
      await foto('302-'+width);
      await tecla('End');
      assert.match(await nombre(),/Reyes/);
      await tecla('ArrowRight');
      assert.match(await nombre(),/^1 de diciembre/);
      if(width===1280){
        const descarga=p.waitForEvent('download');
        await control('postal').press('Enter');
        const f=await descarga;
        assert.equal(f.suggestedFilename(),'valle-2026-12-01.jpg');
        assert.deepEqual([...(await readFile(await f.path())).subarray(0,3)],[0xff,0xd8,0xff]);
        await p.clock.resume(); // axe usa temporizadores para recorrer el documento.
      }
      await p.evaluate(axe.source);
      const v=await mando.evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',
        values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes.map(n=>n.target)]));
      assert.deepEqual(v,[]);
      await tecla('ArrowDown');
      assert.equal(await programa(),'reposo');
      await limpias();
      if(!quieto){
        await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+15000)));
        await control('pausa').press('Enter');
        const comienzo=await nombre();
        await tiempo(7200);
        assert.ok(await mando.evaluate(e=>e.hasAttribute('data-inmersivo')));
        await foto('302-largo-'+width);
        await tiempo(37000);
        assert.equal(await nombre(),comienzo);
        await tiempo(1000);
        assert.notEqual(await nombre(),comienzo);
      }
      await tecla('ArrowLeft');
      assert.equal(await mando.getAttribute('data-inmersivo'),null);
      await tecla('ArrowDown');
      assert.equal(await programa(),'paseo');
      assert.equal(await control('postal').isVisible(),false);
      await tecla('Escape');
      await mando.waitFor({state:'detached'}); // la ventana se quita cuando termina de irse (642)
      assert.equal(await p.evaluate(()=>document.activeElement.id),'tvm-paseo');
      assert.equal(new Set(red).size,3);
      assert.equal(red.length,3);
      console.log('250 y 302 · año, Navidad, pausa, salvapantallas y retorno al mando',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
