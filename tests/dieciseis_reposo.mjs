// 362 · Una apertura lenta puede dejar la subida a medias al apagarse la TV.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('milbtc');
async function probar(hora){
  const {p,cerrar}=await pagina(b,s.url,{
    lector:true, width:1920, height:1080, hora, tema:'oscuro', dia:'2026-12-12',
  });
  await p.addInitScript(()=>{
    const limpiar=CanvasRenderingContext2D.prototype.clearRect;
    window.cuadros=0;
    CanvasRenderingContext2D.prototype.clearRect=function(...args){
      if(this.canvas.classList.contains('v-paseantes')) window.cuadros++;
      return limpiar.apply(this,args);
    };
    window.activas=()=>document.getAnimations().filter(a=>a.playState==='running'
      && document.getElementById('montana')?.contains(a.effect?.target))
      .map(a=>a.animationName||a.transitionProperty||a.effect.target.getAttribute('class')||'sin nombre');
    new MutationObserver(()=>{
      if(document.documentElement.hasAttribute('data-tv-duerme')) {
        window.alApagar=window.activas();
        window.ultimoCuadro=window.cuadros;
      }
    }).observe(document,{subtree:true,attributeFilter:['data-tv-duerme']});
  });
  await p.goto(s.url+'/#tv',{waitUntil:'domcontentloaded'});
  if(hora==='21'){
    await p.waitForSelector('#m-etiquetas .eti-yo');
    await p.waitForFunction(()=>window.cuadros>1 && window.activas().length>0 && !document.querySelector('#m-yo.anda'));
    await p.evaluate(async()=>{
      localStorage.setItem('libro.hora','23.5');
      const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
      tv.latir();
    });
  }
  await p.waitForSelector('html[data-tv-duerme] #m-yo',{state:'attached'});
  await p.waitForFunction(()=>window.alApagar);
  // Simula la llegada de los datos después del fundido. Debe quedar en
  // su sitio en ese mismo turno, sin esperar a que despierte el panel.
  const alLlegar=await p.evaluate(async()=>{
    const mod=k=>import(document.querySelector('link[rel=modulepreload][href^="/'+k+'.js"]').href);
    const [{subir},{R}]=await Promise.all([mod('montana'),mod('estado')]);
    subir(0,R.sats,1500,null,true);
    return document.querySelector('#m-yo').classList.contains('anda');
  });
  await p.waitForTimeout(450);
  const datos=await p.evaluate(()=>({
    apagado:window.alApagar, despues:window.activas(), cuadros:window.cuadros-window.ultimoCuadro,
    etiqueta:!!document.querySelector('#m-etiquetas .eti-yo'),
  }));
  assert.deepEqual({...datos,anda:alLlegar},{apagado:[],despues:[],cuadros:0,etiqueta:true,anda:false});
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-tv-duerme')
    && window.activas().length>0 && window.cuadros>window.ultimoCuadro);
  await p.waitForSelector('#m-etiquetas .eti-yo',{state:'visible'});
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-tv'));
  await cerrar();
  console.log('362 ·',hora,'· TV sin cuadros bajo el fundido. Al despertar regresan la montaña y los paseantes.');
}
try {
  await probar('23.5');
  await probar('21');
} finally { await b.close(); s.parar(); }
