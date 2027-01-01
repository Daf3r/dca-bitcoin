import {origen as abreOrigen,compruebaHilo} from './origen.mjs';
// Compara los dibujos de dos motores de la misma página, con la misma hora y el reloj detenido.
// FOTOS=/tmp/portadas node docs/campamentos/932/sondas/portadas.mjs valle pc
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join, resolve} from 'node:path';
import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {fotografia} from './fotografia.mjs';
import {aporte939,observa939,controla939} from '../../939/sondas/aporte.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(raiz+'valle3d/package.json')('esbuild');
const {argv,env}=process, mapa=argv[2]||'valle',dispositivo=argv[3]||'pc',m=mapa==='valle'?'':mapa;
const {MUNDOS}=await import(pathToFileURL(join(resolve(env.ANTES||env.DESPUES||raiz),'valle3d/mundos.mjs')).href);
assert(['valle',...MUNDOS].includes(mapa));
assert(['pc','telefono'].includes(dispositivo));
const ligero=dispositivo==='telefono';
const [width,height]=ligero?[390,844]:[Number(env.ANCHO)||960,Number(env.ALTO)||475];
const pasos=(env.PAR||'no,si').split(',');
const tren=env.TREN_932==='1',costa=env.COSTA_932==='1';
if(costa)assert(!tren&&!env.SOLO_INICIO);
const fija=env.ORIGEN_932==='fijo', reabre=env.REABRE_932==='1';
const aporte=env.APORTE_939==='1',viaje=env.ESTACION_939==='1';
if(viaje)assert(aporte);
if(aporte){
  assert(tren&&fija&&!costa&&!env.ENTERO&&!env.SOLO_INICIO&&env.ANTES&&env.DESPUES);
  assert.deepEqual(pasos,['no','si','no','no']);
}
if(reabre)assert(costa&&fija&&!env.ENTERO&&!env.SOLO_INICIO,'La reapertura exige la orilla y el reloj fijo');
assert(!env.ORIGEN_932||fija);
const mira={name:'vagon932',setup(b){
  b.onLoad({filter:/[/\\]fuente[/\\]tren\.js$/},({path})=>{
    const s=readFileSync(path,'utf8'),marca='haz(i, false); falta = 14;';
    assert.equal(s.split(marca).length,2);
    return {contents:s.replace(marca,"window.__vagon932(i,piezas);"+marca),loader:'js',resolveDir:dirname(path)};
  });
}};
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try {
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:ligero});
  await abreOrigen(p);
  const fallos=[],referencia=new Map(),diferencias=[];
  p.on('pageerror',e=>fallos.push(e.message));
  p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('Red');});
  p.on('console',q=>{if(q.type()==='error')fallos.push(q.text().slice(0,250));else if(q.text().startsWith('932 '))console.error(q.text());});
  await p.setContent('<main></main>');
  const verAyudante=await compruebaHilo(p);
  await p.evaluate(relojDeCine,11);
  await p.evaluate(()=>{window.fotos=new Map();__congela();});
  for(const [i,modo] of pasos.entries()){
    const base=modo==='no' && env.ANTES ? resolve(env.ANTES):env.DESPUES?resolve(env.DESPUES):raiz;
    const V=join(base,'valle3d');
    const {delMundo,cocidoDe}=await import(pathToFileURL(join(V,'mundos.mjs')).href);
    const cocido=m && existsSync(cocidoDe(m))?'dentro':'crudo';
    const {outputFiles:[js]}=await build({entryPoints:[join(V,'fuente/montar.js')],
      plugins:[...(tren?[mira]:[]),...(aporte?[aporte939]:[]),delMundo(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'escena932',minify:true,target:'es2022',legalComments:'none'});
    const hilo=readFileSync(join(base,'app/static/detalle-3d.js'),'utf8');
    // Las dos partes se montan en la misma página. Igualar además el tiempo
    // absoluto evita redondeos distintos al restar marcas de doble precisión.
    const origen=await p.evaluate(fija=>{
      if(fija){
        const t=2**20;
        __salta(t-performance.now());
        if(performance.now()!==t)throw Error('No coincide el reloj antes del montaje');
      }
      return performance.now();
    },fija);
    if(aporte)await p.evaluate(observa939,i===2);
    await p.addScriptTag({content:js.text});
    let visita;
    if(reabre){
      const {cuentas:q}=await p.evaluate(fotografia,{mapa,width,height,modo,hilo,primera:!i,guardar:false,
        ligero,costa,prefijo:'anterior-'});
      visita={...q,ayudante:await verAyudante()};
      assert.equal(q.fallo,0);
      assert.equal(q.ligero,ligero);
      assert.equal(q.serie.length,4);
      assert(q.serie.every(t=>!t.distintos&&t.colores>10&&t.llamadas>0&&t.triangulos>3000));
      if(!i)referencia.set('anterior',q.serie);
      else assert.deepEqual(q.serie,referencia.get('anterior'),'La primera visita también debe coincidir');
      // El mismo módulo sigue vivo. Hay un lienzo nuevo en la segunda apertura.
      await p.evaluate(t=>{
        if(performance.now()>=t)throw Error('La visita excedió el margen del reloj');
        __salta(t-performance.now());
        if(performance.now()!==t)throw Error('No se fijó el origen de la segunda visita');
      },origen+8192);
    }
    const {cuentas,fotos}=await p.evaluate(fotografia,{mapa,width,height,modo,hilo,primera:!i,guardar:!!env.FOTOS,
      ligero,tren,costa,aporte,viaje,entero:!!env.ENTERO,soloInicio:!!env.SOLO_INICIO});
    console.log(JSON.stringify({mapa,visita,ayudante:await verAyudante({exige:!env.ENTERO&&!env.SOLO_INICIO}),dispositivo,modo,i,origen,...(aporte?{viaje}:{}),...cuentas,fallos}));
    assert.deepEqual(fallos,[]);
    assert.equal(cuentas.fallo,0);assert(cuentas.dibujos>0);
    assert.equal(cuentas.ligero,ligero);
    if(tren){
      assert.deepEqual(cuentas.estrenos.map(e=>e.parte),[0,1,2,3]);
      assert(cuentas.estrenos.every(e=>e.visibles>0),'Se midió el tren oculto');
      if(aporte)controla939(cuentas,i);
      else assert.equal(cuentas.serie.filter(c=>c.nombre.startsWith('tren-')).length,8);
    }
    if(env.FOTOS){
      mkdirSync(env.FOTOS,{recursive:true});
      for(const [k,q] of Object.entries(fotos)){
        if(aporte&&k!=='tren-3-al-armar')continue;
        writeFileSync(join(env.FOTOS,[mapa,dispositivo,k,i].join('-')+'.png'),Buffer.from(q.split(',')[1],'base64'));
      }
    }
    for(const c of cuentas.serie){
      assert(c.colores>10,'Faltan formas en la imagen');
      assert(c.llamadas>0 && c.triangulos>3000);
      if(!i)referencia.set(c.nombre,[c.llamadas,c.triangulos]);
      if(c.distintos&&!(aporte&&i===2))diferencias.push([modo,c.nombre,c.distintos,c.primero]);
      const [llamadas,triangulos]=referencia.get(c.nombre);
      if(c.llamadas!==llamadas || c.triangulos!==triangulos)diferencias.push([modo,c.nombre,'carga de dibujo']);
    }
  }
  assert.deepEqual(diferencias,[],'Revisar las diferencias con el control');
}finally{await b.close();}
