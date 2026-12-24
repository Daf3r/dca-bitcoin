// 117 · Reproduce tamaños y señales del navegador. No simula la GPU,
// la memoria disponible, Safari, un mando físico ni la suspensión del SO.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const navegador=await chromium.launch(), srv=await servidor('portafolio');
try {
  for (const [width,height,escala,memoria] of [[360,800,2,2],[430,873,3,null],[1920,1080,1,4]]) {
    const tv=width>1000;
    if(process.env.SOLO_TV && !tv) continue;
    const {p,abrir,cerrar,foto}=await pagina(navegador,srv.url,{
      width,height,escala,tema:'oscuro',muestra:true,efectos:'todos',dia:'2026-12-12',hora:'17',
    });
    p.setDefaultTimeout(30000);
    await p.addInitScript(memoria=>{
      Object.defineProperty(navigator,'deviceMemory',{get:()=>memoria ?? undefined});
      Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});
    },memoria);
    await abrir(tv?'/?motor=svg#tv':'/');
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    if(tv) {
      // Cerrar cualquier lámina automática, incluida la de los cinco minutos.
      await p.keyboard.press('ArrowLeft');
      await p.waitForSelector('html[data-sala="album"]');
      await p.keyboard.press('Escape');
      await p.waitForSelector('html[data-tv]:not([data-sala]) #tv-marco[hidden]',{state:'attached'});
      await p.waitForSelector('#tv-red[data-sitio="1"]');
      const luz=await p.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const tinta=getComputedStyle(q('#m-tintas')).display;
        const disco=q('.sol .sol-disco').getBoundingClientRect();
        const dato=q('#tv-red').getBoundingClientRect();
        const puente=q('.via-puente').getBoundingClientRect();
        const escala=q('.via-ferrea').getScreenCTM()?.d;
        return {tinta,radio:disco.width/2,viaLibre:dato.right<=puente.left || dato.left>=puente.right ||
          dato.bottom<puente.top-46*escala || dato.top>puente.top+7*escala};
      });
      assert.notEqual(luz.tinta,'none');
      assert.ok(luz.radio>10 && luz.viaLibre,JSON.stringify(luz));
    }
    const inicio=await p.evaluate(()=>({
      ancho:innerWidth, alto:innerHeight, escala:devicePixelRatio,
      motor:document.querySelector('#montana').dataset.motor||'svg',
      desborde:document.documentElement.scrollWidth-innerWidth,
      saldo:Math.round(performance.getEntriesByName('libro:saldo')[0].startTime),
    }));
    assert.equal(inicio.ancho,width);
    assert.ok(inicio.desborde<=1);
    await foto('aparato-'+width);
    const prueba=async (clave,selector)=>{
      const t=performance.now();
      if (tv) await p.keyboard.press(clave);
      else await p.click(clave);
      await p.waitForSelector(selector,{state:'attached'});
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      return Math.round(performance.now()-t);
    };
    if(tv) {
      const album=await prueba('ArrowLeft','html[data-sala="album"] #tvm-pausa:focus');
      const pausa=await prueba('Enter','#tvm-pausa:text("Continuar")');
      await foto('aparato-album');
      const sigue=await prueba('Enter','#tvm-pausa:text("Pausa")');
      const salida=await prueba('Escape','html[data-tv]:not([data-sala])');
      await prueba('Escape','html:not([data-tv])');
      console.log(JSON.stringify({...inicio,album,pausa,sigue,salida}));
    } else {
      const cuenta=await prueba('#cuenta-btn','#d-cuenta[open]');
      await p.keyboard.press('Escape');
      await p.waitForSelector('#cuenta-btn:focus');
      const historia=await prueba('#pestanas [data-pestana="historia"]','#dh-memoria .lb');
      const lista=await prueba('#pestanas [data-pestana="movimientos"]','#lista .fila');
      const volver=await prueba('#pestanas [data-pestana="resumen"]','#m-yo');
      assert.equal(await p.locator('#m-yo').count(),1);
      console.log(JSON.stringify({...inicio,cuenta,historia,lista,volver}));
    }
    await cerrar();
  }
} finally {srv.parar();await navegador.close();}
