import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// La misma fábrica y los mismos datos ficticios que 895. La variante A se reconstruye al final.
// node docs/campamentos/930/sondas/ensayo.mjs valle
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname,resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {MUNDOS,delMundo,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {mide} from './mide.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const base=process.env.VILLA_930?resolve(process.env.VILLA_930):raiz,V=join(base,'valle3d');
const {delMundo:plugin,cocidoDe:archivo}=base===raiz?{delMundo,cocidoDe}:await import(pathToFileURL(join(V,'mundos.mjs')).href);
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(V+'/package.json')('esbuild');
const {argv,env}=process;
const mapa=argv[2]||'valle', m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
const cocido=m && existsSync(archivo(m))?'dentro':'crudo';
const ancla={name:'luz',setup(b) {
  b.onLoad({filter:/\/fuente\/osos\.js$/},({path})=>{
    const contents=readFileSync(path,'utf8')+'\nexport {molde as molde930};';
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
  b.onLoad({filter:/\/montar\.js$/},({path})=>{
    let contents=readFileSync(path,'utf8');
    const k='function unCuadro(t) {';
    assert.equal(contents.split(k).length,2);
    contents=contents.replace(k,k+' if (window.reenciende) { window.reenciende=false; alumbra(); }');
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const {outputFiles:[f]}=await build({stdin:{contents:"export {montar} from './montar.js';export {molde930} from './osos.js';export * as T from 'three';",resolveDir:join(V,'fuente')},
    plugins:[ancla,plugin(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'prueba',minify:true,target:'es2022',legalComments:'none'});
const hilo=readFileSync(join(base,'app/static/detalle-3d.js'),'utf8');
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const escribe=o=>console.log(JSON.stringify({mapa,...o}));
try {
  for (const entrada of (env.ENTRADAS||'seco,golpe,gradual').split(',')) {
    assert(['golpe','gradual','seco'].includes(entrada));
    let plan;
    for(const letra of (entrada==='seco'?'A':env.CASOS||'ABCADA')) {
      assert('ABCD'.includes(letra));
      const p=await b.newPage({viewport:{width:960,height:475},deviceScaleFactor:1});
      await abreOrigen(p);
      const fallos=[];
      try {
        p.on('pageerror',e=>{console.error(e.message);fallos.push(e.name);});
        p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('Red');});
        p.on('console',q=>{if(q.type()==='error') {console.error(q.text().slice(0,250));fallos.push('Error');}});
        await p.setContent('<canvas></canvas>');
        const verAyudante=await compruebaHilo(p);
        await p.evaluate(relojDeCine,11);
        await p.addScriptTag({content:f.text});
        await p.evaluate(()=>{window.__aciegas=true;__congela();});
        const q=await p.evaluate(mide,{entrada,letra,plan,hilo,mapa});
        escribe({entrada,ayudante:await verAyudante(),letra,...q});
        assert.deepEqual(fallos,[]);
        assert(q.total>0 && q.error===0 && q.perdido===false);
        if(entrada!=='seco') {
          assert.equal(q.fin.lluvia,1);assert.equal(q.fin.frente,1);
          if(letra!=='A')assert(q.indicios.some(x=>x.pedido==='reflejo' && x.resuelto));
        }
        if (letra==='A') plan=q.plan;
      } finally {await p.close();}
    }
  }
} finally {await b.close();}
