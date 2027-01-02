// Prueba del lector con la página ficticia de /medir. Cuenta los avisos de un
// segundo oyente del mismo pulso. La traza se lee en memoria y no se guarda.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {leeArchivo897} from './lee-archivo.mjs';
import {promedios897} from './promedios.mjs';

const raiz=resolve(process.env.VILLA_897||fileURLToPath(new URL('../../../../',import.meta.url)));
const modulo=f=>import(pathToFileURL(join(raiz,f)).href);
const {servidor,pagina}=await modulo('tests/segunda_base.mjs');
const {appSinTarjeta,sinTarjeta}=await modulo('tests/sin_tarjeta.mjs');
const {LISTOS}=await modulo('app/static/mapa.js');
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const mundo=process.argv[2]||'valle';
assert(!process.env.MUNDO&&LISTOS.some(m=>m.id===mundo));

const s=await servidor('anio',raiz,'al-dia',mundo);
let b;
try{
  b=await chromium.launch({args:['--disable-gpu']});
  const {p}=await pagina(b,s.url,{width:1280,height:720,escala:.5,hora:11,
    config:{tresd:'3d',solas:'0','valle.nivel':'pleno'}});
  const paquete='/valle-3d'+(mundo==='valle'?'':'-'+mundo)+'.js';
  let fallos=0,mapa=false;
  p.setDefaultTimeout(150000);
  p.on('pageerror',()=>fallos++);
  p.on('request',q=>{
    if(q.url().startsWith('http')&&!q.url().startsWith(s.url+'/'))fallos++;
    if(new URL(q.url()).pathname===paquete)mapa=true;
  });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.addInitScript(()=>{
    const pide=window.requestAnimationFrame;
    window.testigo897=[];
    window.requestAnimationFrame=function(fn){
      if(fn.name==='paso'&&new Error().stack.includes('/medir.js')){
        pide.call(window,ts=>testigo897.push([ts,performance.now()]));
      }
      return pide.call(window,fn);
    };
  });
  await p.goto(s.url+'/medir?mundo='+mundo,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#d-medir[open]');
  await p.waitForFunction(()=>document.documentElement.hasAttribute('data-tresd'));
  assert(mapa,'No se pidió el motor de este mapa');
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.mapa||
    document.documentElement.dataset.mundo||'valle'),mundo);

  const cdp=await p.context().newCDPSession(p);
  const cats=['devtools.timeline','disabled-by-default-devtools.timeline',
    'disabled-by-default-devtools.timeline.frame','blink.user_timing','toplevel','cc','viz','gpu','latencyInfo'];
  await cdp.send('Tracing.start',{transferMode:'ReturnAsStream',streamCompression:'gzip',
    traceConfig:{recordMode:'recordAsMuchAsPossible',includedCategories:cats}});
  await p.click('#me-empezar');
  await p.waitForFunction(()=>document.querySelector('#me-pildora').dataset.fase==='mide');
  // La página pone a cero el reloj en el primer pulso tras la cuenta atrás.
  await p.waitForFunction(()=>{
    const a=testigo897.find(x=>x[0]-testigo897[0][0]>=3000);
    return a&&testigo897.at(-1)[0]-a[0]>=7000;
  },null,{timeout:25000});
  await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok())));
  const tiempos=await p.evaluate(()=>testigo897);
  const fin=once(cdp,'Tracing.tracingComplete');
  await cdp.send('Tracing.end');
  const [resp]=await fin,trozos=[];
  try{
    for(;;){
      const r=await cdp.send('IO.read',{handle:resp.stream,size:1024*1024});
      trozos.push(Buffer.from(r.data,r.base64Encoded?'base64':'utf8'));
      if(r.eof)break;
    }
  }finally{await cdp.send('IO.close',{handle:resp.stream});}
  assert(!resp.dataLossOccurred);
  assert.equal(fallos,0);
  const traza=await leeArchivo897(new Blob(trozos));
  const resultado=promedios897(traza);
  const pasos=traza.traceEvents.filter(e=>e.name==='FunctionCall'&&e.ph==='X'&&
    e.args?.data?.functionName==='paso'&&/(?:^|\/)medir\.js(?:[?#]|$)/.test(e.args.data.url))
    .sort((a,b)=>a.ts-b.ts);
  assert.equal(pasos.length,tiempos.length);
  assert(!/https?:|\.js\b|\b(pid|tid)\b/.test(JSON.stringify(resultado)));
  // El tiempo del pulso se entrega a todos los oyentes. La hora de entrada a
  // cada función puede cruzar los límites de una ventana en el hilo ocupado.
  const cuenta=(col,de,hasta)=>tiempos.filter(q=>{
    const t=(q[col]-tiempos[0][col])/1000;
    return t>=de&&t<=hasta;
  }).length-1;
  const ventanas={};
  for(const [clave,de,hasta] of [['reposo',1.5,2.95],['recorrido',3.05,9.95],
    ['ida',3.05,5.3],['fondo',5.35,7.65],['vuelta',7.7,9.95]]){
    const deTraza=pasos.filter(p=>{
      const t=(p.ts-pasos[0].ts)/1e6;
      return t>=de&&t<=hasta;
    }).length-1;
    assert.equal(resultado[clave].n,deTraza);
    ventanas[clave]={traza:deTraza,pulso:cuenta(0,de,hasta),testigo:cuenta(1,de,hasta)};
  }
  console.log(JSON.stringify({mundo,version:b.version(),n:pasos.length,avisos:tiempos.length,ventanas}));
}finally{await b?.close();s.parar();}
