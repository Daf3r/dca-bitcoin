// Diagnóstico 147 · Apertura de Historia con 5000 compras en un navegador de prueba.
// Solo se conservan duraciones. Las trazas que Chromium entrega incluyen datos de la página.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const libros=new Map();
const ramas=process.env.REFERENCIA?['quinta','sexta']:['sexta'];
const rondas=Number(process.env.RONDAS||1);
assert.ok(Number.isSafeInteger(rondas)&&rondas>0);
const b=await chromium.launch();
async function abrirHistoria(p) {
  const c=await p.context().newCDPSession(p);
  const eventos=[];
  c.on('Tracing.dataCollected',l=>{
    for (const {name,ph,pid,tid,ts,dur} of l.value) {
      if (name.startsWith('dca-')||ph==='X'&&dur>0) eventos.push({name,ph,pid,tid,ts,dur});
    }
  });
  await c.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,cc,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
  let resultado;
  try{
    resultado=await p.evaluate(async()=>{
      const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const boton=document.querySelector('#pestanas [data-pestana="historia"]');
      await raf();
      const t=performance.mark('dca-abre').startTime;
      boton.click();
      const click=performance.now()-t;
      while(!document.querySelector('#dh-postal svg')){
        if(performance.now()-t>10000)throw Error('No apareció la portada');
        await raf();
      }
      await raf();
      await raf();
      const total=performance.mark('dca-listo').startTime-t;
      return {click,total};
    });
  }finally{
    const listo=new Promise(res=>c.once('Tracing.tracingComplete',res));
    await c.send('Tracing.end');
    await listo;
    await c.detach();
  }
  return {...resultado,eventos};
}

// Una misma duración puede estar anidada en otra o ejecutarse en varios
// hilos. Cada columna cuenta la unión de intervalos dentro de ambas marcas.
function tiempo(eventos,nombre,inicio,fin) {
  const intervalos=eventos.filter(e=>e.name===nombre).sort((a,b)=>a.ts-b.ts);
  let suma=0,previo=inicio;
  for (const e of intervalos){
    const actual=Math.max(previo,e.ts),hasta=Math.min(e.ts+e.dur,fin);
    if(actual>=hasta)continue;
    suma+=hasta-actual;
    previo=hasta;
  }
  return suma/1000;
}

try {
  for(const rama of ramas)libros.set(rama,await servidor('miles5000',rama==='quinta'?process.env.REFERENCIA:undefined));
  console.log('version,ancho,alto,ronda,clic_ms,estilos_ms,layout_ms,pintura_ms,raster_ms,compositor_ms,total_ms');
  for(let i=0;i<rondas;i++)for(const [width,height] of [[430,873],[873,430],[1440,873]]) {
    for(const rama of (i+width)%2?ramas.slice().reverse():ramas) {
      const {p,abrir,cerrar}=await pagina(b,libros.get(rama).url,{width,height,movil:width<1000,dia:'2026-12-12'});
      p.setDefaultTimeout(45000);
      await abrir();
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      await p.waitForTimeout(1000);
      assert.ok(await p.evaluate(async()=>{
        const {R}=await import(document.querySelector('link[href*="/estado.js"]').href);
        return R.nCompras>=5000;
      }));
      const {click,total,eventos}=await abrirHistoria(p);
      assert.ok(await p.locator('#dh-postal svg').isVisible());
      assert.ok(await p.locator('#dh-pasaporte li').count() && await p.locator('#dh-linea time').count());
      await cerrar();
      const a=eventos.find(t=>t.name==='dca-abre');
      const z=eventos.find(t=>t.name==='dca-listo');
      assert.ok(a&&z&&a.ts<z.ts);
      const muestras=eventos.filter(t=>t.pid===a.pid&&t.ts+t.dur>a.ts&&t.ts<z.ts);
      const hilo=muestras.filter(t=>t.tid===a.tid);
      const dibujar=['UpdateLayoutTree','Layout','Paint'].map(n=>tiempo(hilo,n,a.ts,z.ts));
      const capas=['RasterTask','MainFrame.Draw'].map(n=>tiempo(muestras,n,a.ts,z.ts));
      const cifras=[click,...dibujar,...capas,total].map(v=>v.toFixed(2));
      assert.ok(Math.abs(total-(z.ts-a.ts)/1000)<2);
      console.log([rama,width,height,i+1,...cifras].join(','));
    }
  }
} finally {for(const s of libros.values())s.parar();await b.close()}
