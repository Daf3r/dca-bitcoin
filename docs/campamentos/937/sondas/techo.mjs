import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// El motor se arma en memoria. Solo se interviene en la copia local de la sonda.
// node docs/campamentos/937/sondas/techo.mjs valle
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import {readFileSync,existsSync} from 'node:fs';
import {MUNDOS,delMundo,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {repite} from './alturas.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const V=join(raiz,'valle3d'), mapa=process.argv[2]||'valle',m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(V+'/package.json')('esbuild');
const hilo=readFileSync(join(raiz,'app/static/detalle-3d.js'),'utf8');

const guarda={name:'techo937',setup(b){
 b.onLoad({filter:/[/\\]fuente[/\\]tapado\.js$/},({path})=>{
   let contents=readFileSync(path,'utf8');
   function sustituye(antes,despues){
     assert.equal(contents.split(antes).length,2,'Revisar la prueba del techo');
     contents=contents.replace(antes,despues);
   }
   const comienza='  async function dibuja(',apunta='    const mat = new T.ShaderMaterial({';
   // Cada clase de suelo pide un programa distinto. Solo se guarda el material.
   // Se sigue renovando la textura y el destino, incluidos los de pasadas simultáneas.
   sustituye(comienza,`  const guardados = [];
  if (v.guarda937) {
    const u = v.e.userData, suelta = u.suelta;
    u.suelta = () => {
      for (const m of guardados) m?.dispose();
      guardados.length = 0;
      suelta?.();
    };
  }
`+comienza);
   sustituye(apunta,`    const i = macizo ? 1 : 0;
    const mat = guardados[i] ?? new T.ShaderMaterial({`);
   const entra='    van++;';
   sustituye(entra,`    if (v.guarda937) guardados[i] = mat;
`+entra);
   const dibuja='        parte(k, r, e, cam, mat, blanco);';
   sustituye(dibuja,`        if (v.guarda937) mat.uniforms.uSuelo.value = uSuelo;
`+dibuja);
   sustituye('blanco.dispose(); mat.dispose(); uSuelo.dispose();',`blanco.dispose();
      if (!v.guarda937) mat.dispose();
      else if (mat.uniforms.uSuelo.value === uSuelo) mat.uniforms.uSuelo.value = null;
      uSuelo.dispose();`);
   return {contents,loader:'js',resolveDir:dirname(path)};
 });
}};
const cocido=m&&existsSync(cocidoDe(m))?'dentro':'crudo';
const {outputFiles:[f]}=await build({stdin:{contents:"export {montar} from './montar.js';export {sondea} from './tapado.js';",resolveDir:join(V,'fuente')},
 plugins:[guarda,delMundo(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'techo',minify:true,target:'es2022',legalComments:'none'});
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:960,height:475}});
 await abreOrigen(p);
 const fallos=[];
 p.on('pageerror',e=>{fallos.push(e.name);console.error(e.message.slice(0,240));});
 p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('red');});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,180));fallos.push('consola');}});
 await p.exposeFunction('muestra937',q=>console.log(JSON.stringify({mapa,...q})));
 await p.setContent('<canvas></canvas>');
 const verAyudante=await compruebaHilo(p);
 await p.evaluate(relojDeCine,11);
 await p.evaluate(()=>{__congela();__salta(2**20-performance.now());window.__aciegas=true;});
 await p.addScriptTag({content:f.text});
 const fin=await p.evaluate(repite,{mapa,hilo});
 console.log(JSON.stringify({mapa,ayudante:await verAyudante(),...fin}));
 assert.deepEqual(fallos,[]);
 assert.equal(fin.error,0);
 assert.equal(fin.perdido,false);
 assert.equal(fin.vivos,0);
 assert.equal(fin.pendientes,0);
 assert.equal(fin.retiros,fin.usados);
 assert.equal(fin.lecturas,24);
 assert.equal(fin.distintos,0);
 assert.equal(fin.suelta,2);
}finally{await b.close();}
