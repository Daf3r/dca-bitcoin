import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// Experimento local. El complemento solo cambia el paquete de esta página de prueba.
// node docs/campamentos/936/sondas/ensayo.mjs valle
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname,resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {MUNDOS,delMundo,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {mide} from './mide.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const base=process.env.VILLA_936?resolve(process.env.VILLA_936):raiz,V=join(base,'valle3d');
const {delMundo:plugin,cocidoDe:archivo}=base===raiz?{delMundo,cocidoDe}:await import(pathToFileURL(join(V,'mundos.mjs')).href);
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(V+'/package.json')('esbuild');
const {argv,env}=process;
const vistas=env.VISTAS_936==='1',controla=vistas&&env.COLA_936==='1';
const mapa=argv[2]||'valle', m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
const cocido=m && existsSync(archivo(m))?'dentro':'crudo';
const ancla={name:'luz',setup(b) {
  b.onResolve({filter:/^\.\/dia-936\.js$/},()=>({path:fileURLToPath(new URL('./dia-936.mjs',import.meta.url))}));
  b.onLoad({filter:/\/fuente\/clima\.js$/},({path})=>{
    const original=readFileSync(path,'utf8'),marca='  G.add(av, fr);';
    assert.equal(original.split(marca).length,2);
    return {contents:original.replace(marca,`  go.userData.antesDeCompilar=go.cuelga;
  fr.traverse(q=>{if(q.material)q.userData.preparaEspejo=true;});
`+marca),loader:'js',resolveDir:dirname(path)};
  });
  b.onLoad({filter:/\/fuente\/osos\.js$/},({path})=>{
    const contents=readFileSync(path,'utf8')+'\nexport {molde as molde930};';
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
  b.onLoad({filter:/\/montar\.js$/},({path})=>{
    let contents=readFileSync(path,'utf8');
    const compila=`  const compila = (l) => r.compileAsync(/** @type {any} */ ({ traverse: (f) => l.forEach(f), traverseVisible() {} }), cam, e).catch(() => {});`, biblioteca="import * as T from 'three';";
    assert.equal(contents.split(compila).length,2);
    assert.equal(contents.split(biblioteca).length,2);
    contents=contents.replace(biblioteca,biblioteca+"\nimport {experimento936} from './dia-936.js';").replace(compila,`  const compila = experimento936(r,e,cam,lago,()=>seEnsena);`);
    const k='function unCuadro(t) {';
    assert.equal(contents.split(k).length,2);
    contents=contents.replace(k,k+' if (window.reenciende) { window.reenciende=false; alumbra(); }');
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const {outputFiles:[f]}=await build({stdin:{contents:"export {montar} from './montar.js';export {molde930} from './osos.js';export * as T from 'three';",resolveDir:join(V,'fuente')},
    plugins:[ancla,plugin(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'prueba',minify:true,target:'es2022',legalComments:'none'});
if(env.HUELLA_936==='1'){
  const {createHash}=await import('node:crypto');
  console.log(createHash('sha256').update(f.text).digest('hex'));
  process.exit(0);
}
const hilo=readFileSync(join(base,'app/static/detalle-3d.js'),'utf8');
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const escribe=o=>console.log(JSON.stringify({mapa,...o}));
try {
  const metodos=vistas?['base','marcados','base']:(env.OPCIONES||'base,gotas,marcados,todos').split(',');
  const entradas=vistas?['golpe','gradual']:(env.ENTRADAS||'golpe').split(',');
  const control=new Map(),diferencias=[],detalles=new Map();
  let p,verAyudante;
  const fallos=[];
  for (const [indice,metodo] of metodos.entries()) for (const entrada of entradas) {
    assert(['golpe','gradual','seco'].includes(entrada));
    assert(['base','gotas','marcados','todos'].includes(metodo));
    let plan;
    for(const letra of (vistas || entrada==='seco'?'A':env.CASOS||'A')) {
      assert('ABCDXY'.includes(letra));
      if(!p){
        p=await b.newPage({viewport:{width:960,height:475},deviceScaleFactor:1});
        await abreOrigen(p);
        p.on('pageerror',e=>{console.error(e.message);fallos.push(e.name);});
        p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('Red');});
        p.on('console',q=>{if(q.type()==='error') {console.error(q.text().slice(0,250));fallos.push('Error');}});
        await p.setContent('<main></main>');
        verAyudante=await compruebaHilo(p);
        await p.evaluate(relojDeCine,11);
        await p.evaluate(()=>__congela());
        if(vistas)await p.evaluate((await import('../../937/sondas/vistas.mjs')).instalaVistas);
      }
      try {
        await p.evaluate(vistas=>{
          document.querySelector('main').replaceChildren(document.createElement('canvas'));
          window.__aciegas=true;
          if(vistas)__salta(2**20-performance.now());
        },vistas);
        await p.addScriptTag({content:f.text});
        const q=await p.evaluate(mide,{entrada,vistas,controla,original:indice===0,letra:'XY'.includes(letra)?'C':letra,plan,hilo,mapa,metodo,paquete:letra==='X'?'atributos':letra==='Y'?'cero':env.PAQUETE||'neutro'});
        escribe({entrada,ayudante:await verAyudante(),letra,metodo,indice,...q});
        if(vistas) {
          const cuadros=entrada==='golpe'?[0,1,23]:[0,1,99,409];
          assert.deepEqual(q.serie.map(o=>o.nombre),cuadros.map(t=>entrada+'-'+t));
          const actual=q.serie.map(({nombre,ancho,alto,llamadas,triangulos,colores,distintos,maximo,primero})=>{
            assert(colores>=64 && llamadas>0 && triangulos>3000,'Dibujo incompleto '+nombre);
            if(distintos)diferencias.push({indice,nombre,distintos,maximo,primero});
            return {nombre,ancho,alto,llamadas,triangulos};
          });
          if(!indice)control.set(entrada,actual);
          assert.deepEqual(actual,control.get(entrada));
          if(controla){
            assert.equal(q.control.pendientes,0);
            if(!indice)detalles.set(entrada,q.control);
            assert.deepEqual(q.control,detalles.get(entrada),'Las respuestas del ayudante no coinciden');
          }
        }
        assert.deepEqual(fallos,[]);
        assert(q.total>0 && q.error===0 && q.perdido===false);
        if(entrada!=='seco') {
          assert.equal(q.fin.lluvia,1);assert.equal(q.fin.frente,1);
          if(letra!=='A')assert(q.indicios.some(x=>x.pedido==='reflejo' && x.resuelto));
        }
        if (letra==='A') plan=q.plan;
      } finally {if(!vistas){await p.close();p=null;}}
    }
  }
  if(diferencias.length)console.error(diferencias);
  assert.deepEqual(diferencias,[],'Diferencias de imagen');
} finally {await b.close();}
