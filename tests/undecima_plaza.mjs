import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

async function comprobarTarjeta(p) {
  const datos=await p.locator('#hito-cel:not([hidden]) p').evaluate(t=>{
    const titulo=t.querySelector('#hc-txt').getBoundingClientRect(), sello=t.querySelector('.fi-medalla').getBoundingClientRect();
    const r=t.getBoundingClientRect();
    return {posicion:getComputedStyle(t.parentElement).position,
      cabe:t.scrollWidth<=t.clientWidth+1 && titulo.left>sello.right && r.left>=0 && r.right<=innerWidth+1,
      visible:r.top>=document.querySelector('.saldo').getBoundingClientRect().bottom-1 &&
        r.bottom<=document.querySelector('#pestanas').getBoundingClientRect().top+1};
  });
  assert.deepEqual(datos,{posicion:'fixed',cabe:true,visible:true},'la tarjeta completa se ve sobre la montaña');
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for (const [width,hora,efectos] of [[390,12,'todos'],[1280,20,'todos'],[320,12,'ninguno']]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:850,muestra:true,tema:'oscuro',dia:'2026-02-20',hora,efectos,
      config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    try{
      await abrir();
      await p.click('#m-pueblo');
      const plaza=p.locator('#pu-paisaje');
      await plaza.waitFor();
      await foto('plaza-'+width);
      assert.ok(await p.isVisible('#pu-luces'));
      const luz=p.locator('#pu-luces');
      const noche=hora===20;
      assert.equal(await luz.getAttribute('aria-pressed'),String(noche));
      // (494) El barquito va en la foto de la fuente; lo que se mueve es su agua.
      assert.equal(await plaza.locator('.pu-fuente').count(),1);
      if(width===390){
        const barco=plaza.locator('.pu-fuente');
        const estado=()=>barco.evaluate(e=>getComputedStyle(e).animationPlayState);
        assert.equal(await estado(),'running');
        for(const [abrirFicha,id] of [['pu-fauna','d-fauna'],['pu-clima','d-tiempo'],['pu-fiestas','d-almanaque']]){
          await p.click('#'+abrirFicha);
          await p.waitForSelector('#'+id+'[open]');
          assert.equal(await estado(),'paused',id);
          if(id==='d-fauna'){
            const lago=p.locator('#m-laguna');
            assert.ok(await lago.evaluate(e=>e.getAnimations({subtree:true}).every(a=>a.playState!=='running')));
          }
          await p.keyboard.press('Escape');
          await p.waitForSelector('#'+id+'[open]',{state:'detached'});
          assert.equal(await estado(),'running',id);
        }
      }
      await luz.press('Enter');
      assert.equal(await luz.getAttribute('aria-pressed'),String(!noche));
      assert.equal(await plaza.locator('.pu-guirnalda').isVisible(),!noche);
      if(efectos==='ninguno')assert.equal(await plaza.evaluate(el=>el.getAnimations({subtree:true}).length),0);
      if(width===390)await foto('luces-'+width);
      await p.locator('#d-pueblo').evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
      await p.evaluate(axe.source);
      const fallos=await p.evaluate(async()=> (await axe.run('#d-pueblo',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(fallos,[]);
      await p.click('#pu-despues');assert.equal(await luz.count(),0);
      await p.click('#pu-cerrar');await p.waitForSelector('#pu-paisaje .pu-calle',{state:'detached'});
      if(width===390){
        await p.click('#cuenta-btn');await tocarAjuste(p, '#dc-sistema-btn');
        await p.click('[data-previa="halving"]');
        await p.waitForSelector('#hito-cel .fi-medalla');
        await comprobarTarjeta(p);
        await foto('halving-'+width);
        await p.waitForSelector('svg.fiesta-faroles.apaga');
        await p.waitForSelector('svg.fiesta-eclipse');
        await foto('faroles-'+width);
        await p.keyboard.press('Escape');
        await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-fiesta-hito') && !document.querySelector('.fiesta-capa'));
        await p.click('#pestanas [data-pestana=graficos]');
        await p.click('#pu-red'); // 503
        await p.click('#red-ciclos > summary');
        await p.waitForFunction(()=>document.querySelector('#red-lista').textContent.includes('3.125 → 1.5625 BTC'));
      }
      if(width<=390){
        await p.click('#cuenta-btn');await tocarAjuste(p, '#dc-sistema-btn');
        const vistas=await p.evaluate(()=>localStorage.getItem('libro.fiestas'));
        await p.click('[data-previa="millon"]');
        await p.waitForSelector('#hito-cel svg.foto-medalla-millon');
        await comprobarTarjeta(p);
        await foto('millon-'+width);
        await p.keyboard.press('Escape');
        await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-fiesta-hito') && !document.querySelector('.fiesta-capa'));
        assert.equal(await p.evaluate(()=>localStorage.getItem('libro.fiestas')),vistas);
      }
      console.log('OK · Plaza',width,hora,efectos);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
