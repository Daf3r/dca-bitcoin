// 151 y 152 · Prueba local independiente del CI. Los tiempos y la memoria
// de JS son indicios del navegador, no mediciones del equipo del usuario.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tiempo } from './intervalos_traza.mjs';

const rondas=Number(process.env.RONDAS||1);
assert.ok(Number.isSafeInteger(rondas)&&rondas>0);
const ventana=process.env.VENTANA==='1';
const navegador=await chromium.launch({headless:!ventana});
const pasos=['portada','tronco','constelacion','torre','manta','estratos','partitura','linea'];
const tareas=['UpdateLayoutTree','Layout','Paint','RasterTask','MainFrame.Draw'];
const redondear=x=>Math.round(x*100)/100;

async function obtenerEntorno() {
  const sesion=await navegador.newBrowserCDPSession();
  try {
    // No guardar los nombres de equipo, identificadores de GPU o argumentos.
    const {gpu}=await sesion.send('SystemInfo.getInfo');
    const estado=str=>/^enabled/.test(str)?'activo':/software/.test(str)?'software':'sin confirmar';
    return {
      presentacion:ventana?'ventana':'sin ventana',
      composicion:estado(gpu.featureStatus?.gpu_compositing),
      raster:estado(gpu.featureStatus?.rasterization),
    };
  } finally { await sesion.detach(); }
}

async function galeria(p,c,vuelta) {
  const eventos=[];
  const observar=({value})=>{
    // Nada de URLs, contenidos, capturas ni trazas en disco.
    for(const {name,ph,pid,tid,ts,dur} of value) {
      if(name.startsWith('novena-') || (ph==='X' && dur>0 && tareas.includes(name)))
        eventos.push({name,pid,tid,ts,dur});
    }
  };
  c.on('Tracing.dataCollected',observar);
  await c.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,cc,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
  try{
    for(const paso of pasos){
      const boton=paso==='portada'?'#pestanas [data-pestana=historia]':'#dh-vistas [data-vh='+paso+']';
      await p.locator(boton).scrollIntoViewIfNeeded();
      await p.evaluate(async({boton,paso})=>{
        const q=s=>document.querySelector(s);
        const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
        await cuadro();
        const t=performance.mark('novena-inicio-'+paso).startTime;
        q(boton).click();
        const destino=paso==='portada'?'#dh-postal svg':paso==='linea'?'#dh-v-linea':'#dh-lienzo svg';
        while(!q(destino)?.checkVisibility()){
          if(performance.now()-t>15000)throw Error('Vista sin dibujar');
          await cuadro();
        }
        await cuadro(); await cuadro();
        performance.mark('novena-fin-'+paso);
      },{boton,paso});
      if(paso!=='portada')assert.equal(await p.getAttribute(boton,'aria-pressed'),'true');
      await p.waitForTimeout(500);
    }
  }finally{
    const fin=new Promise(res=>c.once('Tracing.tracingComplete',res));
    await c.send('Tracing.end'); await fin;
    c.off('Tracing.dataCollected',observar);
  }
  return pasos.map(paso=>{
    const inicio=eventos.find(e=>e.name==='novena-inicio-'+paso);
    const fin=eventos.find(e=>e.name==='novena-fin-'+paso);
    assert.ok(inicio&&fin&&inicio.ts<fin.ts&&inicio.pid===fin.pid);
    const proceso=eventos.filter(e=>e.pid===inicio.pid&&e.ts+e.dur>inicio.ts&&e.ts<fin.ts);
    const hilo=proceso.filter(e=>e.tid===inicio.tid);
    const [estilos,disposicion,pintura,raster,composicion]=tareas.map((nombre,j)=>
      redondear(tiempo(j<3?hilo:proceso,nombre,inicio.ts,fin.ts)));
    return {vuelta,paso,estilos,disposicion,pintura,raster,composicion,total:redondear((fin.ts-inicio.ts)/1000)};
  });
}

async function tabla(p,c) {
  await p.click('#pestanas [data-pestana=movimientos]');
  await p.waitForSelector('#l-tabla:visible');
  await p.focus('#l-tabla');
  await c.send('Performance.enable');
  // Se pide recolección solo en puntos de reposo, fuera de las aperturas.
  const retenido=async()=>{
    await c.send('HeapProfiler.collectGarbage');
    const {metrics}=await c.send('Performance.getMetrics');
    const leer=n=>metrics.find(e=>e.name===n)?.value;
    return {nodos:leer('Nodes'),heapMiB:redondear(leer('JSHeapUsedSize')/1048576)};
  };
  const abrir=async()=>{
    const duracion=await p.evaluate(async()=>{
      const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
      await cuadro();
      const t=performance.now();
      document.querySelector('#l-tabla').click();
      await cuadro();await cuadro();
      return performance.now()-t;
    });
    await p.waitForSelector('#dt-cerrar:focus');
    assert.equal(await p.locator('#dt tbody tr').count(),600);
    assert.equal(await p.locator('#dt thead th[scope=col]').count(),8);
    return redondear(duracion);
  };
  const cerrar=async()=>{
    await p.keyboard.press('Escape');
    await p.waitForSelector('#l-tabla:focus');
    await p.waitForSelector('#dt tbody tr',{state:'detached'});
  };
  const base=await retenido();
  const ciclos=[];
  for(let vuelta=1;vuelta<=3;vuelta++){
    const construir=await abrir();
    await cerrar();
    const reutilizar=await abrir();
    await cerrar();
    const cerrada=await retenido();
    // La transición se simula, no se fuerza el cierre del proceso de Chrome.
    await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
    assert.equal(await p.textContent('#dt-nota'),'');
    const apartada=await retenido();
    ciclos.push({vuelta,construir,reutilizar,cerrada,apartada});
  }
  await c.send('Performance.disable');
  return {base,ciclos};
}

let srv;
try{
  srv=await servidor('miles5000');
  const entorno=await obtenerEntorno();
  for(let ronda=1;ronda<=rondas;ronda++){
    const {p,abrir,cerrar}=await pagina(navegador,srv.url,{width:1440,height:900,lector:true,dia:'2026-12-12',tema:'oscuro'});
    p.setDefaultTimeout(45000);
    try{
      await abrir('/');
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      const archivos=await p.locator('link[href^="/historia.js"]').evaluate(e=>new URL(e.href).searchParams.get('v'));
      assert.match(archivos,/^[a-f0-9]{12}$/);
      const motor=await p.getAttribute('#montana','data-motor')==='pixi'?'WebGL':'SVG';
      const c=await p.context().newCDPSession(p);
      const historia=await galeria(p,c,1);
      await p.click('#pestanas [data-pestana=resumen]');
      await p.waitForTimeout(800);
      historia.push(...await galeria(p,c,2));
      const memoria=await tabla(p,c);
      await c.detach();
      await p.click('#pestanas [data-pestana=resumen]');
      await p.waitForSelector('#montana:visible');
      console.log(JSON.stringify({archivos,ronda,...entorno,motor,historia,memoria}));
    }finally{await cerrar();}
  }
}finally{srv?.parar();await navegador.close();}
