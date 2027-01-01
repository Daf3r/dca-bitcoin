// Compara los dibujos de dos motores de la misma página, con la misma hora y el reloj detenido.
// FOTOS=/tmp/portadas node docs/campamentos/932/sondas/portadas.mjs valle pc
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join, resolve} from 'node:path';
import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {fotografia} from './fotografia.mjs';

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
const tren=env.TREN_932==='1';
const fija=env.ORIGEN_932==='fijo';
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
  const fallos=[],referencia=new Map(),diferencias=[];
  p.on('pageerror',e=>fallos.push(e.message));
  p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('Red');});
  p.on('console',q=>{if(q.type()==='error')fallos.push(q.text().slice(0,250));else if(q.text().startsWith('932 '))console.error(q.text());});
  await p.context().setOffline(true);
  await p.setContent('<main></main>');
  await p.evaluate(relojDeCine,11);
  await p.evaluate(()=>{window.fotos=new Map();__congela();});
  for(const [i,modo] of pasos.entries()){
    const base=modo==='no' && env.ANTES ? resolve(env.ANTES):env.DESPUES?resolve(env.DESPUES):raiz;
    const V=join(base,'valle3d');
    const {delMundo,cocidoDe}=await import(pathToFileURL(join(V,'mundos.mjs')).href);
    const cocido=m && existsSync(cocidoDe(m))?'dentro':'crudo';
    const {outputFiles:[js]}=await build({entryPoints:[join(V,'fuente/montar.js')],
      plugins:[...(tren?[mira]:[]),delMundo(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'escena932',minify:true,target:'es2022',legalComments:'none'});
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
    await p.addScriptTag({content:js.text});
    const {cuentas,fotos}=await p.evaluate(fotografia,{mapa,width,height,modo,hilo,primera:!i,guardar:!!env.FOTOS,
      ligero,tren,entero:!!env.ENTERO,soloInicio:!!env.SOLO_INICIO});
    console.log(JSON.stringify({mapa,dispositivo,modo,i,origen,...cuentas,fallos}));
    assert.deepEqual(fallos,[]);
    assert.equal(cuentas.fallo,0);assert(cuentas.dibujos>0);
    assert.equal(cuentas.ligero,ligero);
    if(tren){
      assert.deepEqual(cuentas.estrenos.map(e=>e.parte),[0,1,2,3]);
      assert(cuentas.estrenos.every(e=>e.visibles>0),'Se midió el tren oculto');
      assert.equal(cuentas.serie.filter(c=>c.nombre.startsWith('tren-')).length,8);
    }
    if(env.FOTOS){
      mkdirSync(env.FOTOS,{recursive:true});
      for(const [k,q] of Object.entries(fotos)){
        writeFileSync(join(env.FOTOS,[mapa,dispositivo,k,i].join('-')+'.png'),Buffer.from(q.split(',')[1],'base64'));
      }
    }
    for(const c of cuentas.serie){
      assert(c.colores>10,'Faltan formas en la imagen');
      assert(c.llamadas>0 && c.triangulos>3000);
      if(!i)referencia.set(c.nombre,[c.llamadas,c.triangulos]);
      if(c.distintos)diferencias.push([modo,c.nombre,c.distintos,c.primero]);
      const [llamadas,triangulos]=referencia.get(c.nombre);
      if(c.llamadas!==llamadas || c.triangulos!==triangulos)diferencias.push([modo,c.nombre,'carga de dibujo']);
    }
  }
  assert.deepEqual(diferencias,[],'Revisar las diferencias con el control');
}finally{await b.close();}
