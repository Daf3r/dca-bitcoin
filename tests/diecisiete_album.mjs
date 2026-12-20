// 375 · El tiempo es del álbum manual. El control enfocado conserva su cometido.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('portafolio'), b = await chromium.launch();
try {
  const {p,abrir,cerrar}=await pagina(b,srv.url,{width:1366,height:768,tema:'oscuro',hora:'14',muestra:true});
  p.setDefaultTimeout(30000);
  const tecla=k=>p.keyboard.press(k);
  const segundos=()=>p.innerText('#tvm-segundos');
  const paginaActual=async()=>Number((await p.innerText('#tvm-cuenta')).split('/')[0]);
  const foco=()=>p.evaluate(()=>document.activeElement.id);
  await p.clock.install({time:new Date('2026-12-12T20:12:00Z')});
  await abrir('/?motor=svg#tv');
  await p.waitForSelector('.tv-apertura',{state:'detached'});
  await p.clock.pauseAt(new Date('2026-12-12T20:14:00Z'));
  await tecla('ArrowRight');
  assert.equal(await segundos(),'18 s');
  assert.ok(await p.isVisible('#tvm-o'),'P e Intro pausan desde la portada');
  await tecla('Tab');
  assert.equal(await foco(),'tvm-next');
  assert.ok(await p.isHidden('#tvm-o'),'P e Intro tienen acciones distintas sobre la flecha');
  assert.equal(await p.innerText('#tvm-intro'),'Siguiente');
  await tecla('Enter');
  assert.equal(await paginaActual(),2);
  await tecla('p');
  assert.equal(await foco(),'tvm-next');
  assert.equal(await p.innerText('#tvm-intro'),'Siguiente');
  assert.equal(await p.innerText('#tvm-tecla-p'),'Continuar');
  await tecla('Tab');
  assert.equal(await foco(),'tvm-ritmo');
  assert.equal(await p.innerText('#tvm-intro'),'Duración');
  for (const n of [30,60,10]) {
    await tecla('Enter');
    assert.equal(await segundos(),n+' s');
    assert.equal(await p.$eval('#tv-marco',e=>e.style.getPropertyValue('--tvm-ms')),n*1000+'ms');
  }
  await p.clock.fastForward(20000);
  assert.equal(await paginaActual(),2);
  await tecla('p');
  await p.clock.fastForward(6500);
  assert.equal(await paginaActual(),2);
  await tecla('p');
  await p.clock.fastForward(15000);
  assert.equal(await paginaActual(),2);
  await tecla('p');
  await p.clock.fastForward(3400);
  assert.equal(await paginaActual(),2);
  await p.clock.fastForward(150);
  assert.equal(await paginaActual(),3);
  assert.equal(await foco(),'tvm-ritmo');
  await tecla('v');
  assert.equal(await foco(),'tv-album');
  await tecla('Enter');
  assert.equal(await segundos(),'10 s');
  await p.clock.resume();
  await p.reload();
  await p.waitForSelector('#m-yo');
  await tecla('ArrowRight');
  assert.equal(await segundos(),'10 s');
  await tecla('p');
  await p.waitForSelector('html[data-sala-pausa]');
  const n=Number((await p.innerText('#tvm-cuenta')).split('/')[1]);
  assert.ok(n>=10,'la prueba debe pasar de una a dos cifras');
  const cdp=await p.context().newCDPSession(p);
  for (const [width,height,borde] of [[920,550,0],[1024,768,0],[1153,650,26],[1280,720,29],[1366,768,0],[1920,1080,43]]) {
    // Recorrer también las páginas con la tipografía de reserva del equipo.
    await p.$eval('#tvm-cuenta',(e,usar)=>{e.style.fontFamily=usar?'sans-serif':'';},width===1366);
    await p.setViewportSize({width,height});
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:borde,bottom:borde,left:Math.round(width*borde/height),right:Math.round(width*borde/height)}});
    let fijos;
    for (let i=0;i<n;i++) {
      await p.waitForSelector('#tvm-lienzo .rv-reserva',{state:'detached'});
      const {cajas,letra,pie,hueco}=await p.evaluate(()=>{
        const cajas=[...document.querySelectorAll('#tv-mando button:not(#tvm-explorar), #tvm-ayuda, #tvm-ayuda > span')].map(e=>{
          const r=e.getBoundingClientRect();
          return [e.id || e.className,Math.round(r.x),Math.round(r.y),Math.round(r.width)];
        });
        const ayuda=document.getElementById('tvm-ayuda').getBoundingClientRect();
        const hueco=ayuda.top-document.getElementById('tvm-lienzo').getBoundingClientRect().bottom;
        return {cajas,letra:parseFloat(getComputedStyle(document.querySelector('#tvm-desc')).fontSize),pie:ayuda.bottom,hueco};
      });
      if (borde) {
        assert.ok(pie>0 && pie<=height-borde+.5,width+' · ayuda dentro del área visible');
        assert.ok(hueco>=8,width+' · hueco entre la lámina y la ayuda, página '+(i+1));
      }
      assert.ok(letra >= (width < 1153 ? 20 : width < 1280 ? 21 : 23),width+' · leyenda legible');
      fijos ??= cajas;
      assert.deepEqual(cajas,fijos,width+' · página '+(i+1));
      await tecla('ArrowRight');
    }
    console.log('375 ·',width,'·',n,'páginas con mando fijo');
  }
  await cerrar();
} finally { srv.parar(); await b.close(); }
