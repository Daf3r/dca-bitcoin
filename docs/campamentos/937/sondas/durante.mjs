import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// Una página limpia por intervención. El ensayo se inyecta en memoria, sin escribir en la app.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import {readFileSync,existsSync} from 'node:fs';
import {MUNDOS,delMundo,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {censo} from './censo.mjs';
import {instalaVistas} from './vistas.mjs';
const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const V=join(raiz,'valle3d'), mapa=process.argv[2]||'valle',m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(V+'/package.json')('esbuild');
// Con GALA, las cuatro escenas ya tienen la misma preparación común de Navidad.
// Solo cambia el conjunto que se comunica a compileAsync al llegar la decoración local.
const vistas=process.env.VISTAS_937==='1', cola=vistas||process.env.COLA_937==='1', detalle=process.env.DETALLE_937==='1';
const gala=process.env.GALA||'',sinK=process.env.SIN_KHR_937==='1';
const causa=process.env.DEMORA_937==='1',esperas=[];
const pulso=process.env.PULSO_937==='1';
assert(!pulso||causa,'El pulso adicional es exclusivo de la prueba de demora');
assert(!causa||vistas&&sinK,'La prueba de causa compara tres referencias sin KHR');
assert(!vistas||(!gala&&!process.env.CASOS));
assert(!gala||/^[ABC]{1,8}$/.test(gala));
const vista={name:'lectura937',setup(b){
  b.onLoad({filter:/\/fuente\/montar\.js$/},({path})=>{
    let contents=readFileSync(path,'utf8');
    const marca='op.alArmar?.({ e, osos, vec, r, cam, oso });';
    assert.equal(contents.split(marca).length,2);
    contents=contents.replace(marca,marca+
      'window.actores937=()=>({vis,nev,nav,gal,lago,frio,copos:COPOS,mom,tiempo});');
    if(gala||vistas||detalle){
      const local='const gal = engalana({ compila: (l) => compila(l),';
      assert.equal(contents.split(local).length,2);
      contents=contents.replace(local,'const gal = engalana({ compila: (l) => window.gala937(l,compila),');
    }
    const llamada='nav = navidad(veg.userData.pinos);';
    assert.equal(contents.split(llamada).length,2);
    contents=contents.replace(marca,marca+
      'window.reserva937=()=>({cam,T,adornos:window.previa937=navidad(veg.userData.pinos)});'
    ).replace(llamada,'nav = window.previa937 ?? navidad(veg.userData.pinos);');
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const cocido=m&&existsSync(cocidoDe(m))?'dentro':'crudo';
const {outputFiles:[f]}=await build({stdin:{contents:"export {montar} from './montar.js';",resolveDir:join(V,'fuente')},
 plugins:[vista,delMundo(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'prueba',minify:true,target:'es2022',legalComments:'none'});
const hilo=readFileSync(join(raiz,'app/static/detalle-3d.js'),'utf8');
const vueltas=vistas?1:Number(process.env.VUELTAS||2);
assert([1,2].includes(vueltas));
const pasos=causa?'AAA':vistas?(mapa==='islas'?'ACCA':'ACA'):gala?'C'.repeat(gala.length):process.env.CASOS||'ABCA';
assert(/^[ABC]{1,8}$/.test(pasos));
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try{
 let p,control,verAyudante;
 const fallos=[],diferencias=[];
 for(const [indice,caso] of [...pasos].entries()){
 const local=vistas?(mapa==='islas'&&indice===2?'C':'A'):gala[indice]||(detalle?'A':'');
 if(!p){
 p=await b.newPage({viewport:{width:960,height:475}});
 await abreOrigen(p);
 p.on('pageerror',e=>{fallos.push(e.name);console.error(e.message.slice(0,240))});
 p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('red')});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,180));fallos.push('consola');}});
 await p.exposeFunction('muestra937',q=>{
   if(causa&&q.fase==='fiesta')esperas.push(q.locales.map(f=>f.demoraDeReloj));
   console.log(JSON.stringify({mapa,...q}));
 });
 await p.setContent('<main></main>');
 verAyudante=await compruebaHilo(p);
 if(sinK)await p.evaluate(()=>{
   const prototipo=WebGL2RenderingContext.prototype,consulta=prototipo.getExtension;
   prototipo.getExtension=function(clave){
     return clave==='KHR_parallel_shader_compile'?null:consulta.apply(this,arguments);
   };
 });
 await p.evaluate(relojDeCine,11);
 await p.evaluate(()=>__congela());
 if(vistas)await p.evaluate(instalaVistas);
 }
 await p.evaluate(({indice,caso,local,cola})=>{
   document.querySelector('main').replaceChildren(document.createElement('canvas'));
   window.registra937=q=>muestra937({indice,caso,local,...q});
   window.previa937=null;
   window.__aciegas=true;
   if(cola)__salta(2**20-performance.now());
 },{indice,caso,local,cola});
 await p.addScriptTag({content:f.text});
 const fin=await p.evaluate(censo,{mapa,hilo,vueltas,caso,local,vistas,controla:cola,detalle,original:indice===0,retener:causa&&indice!==1,pulso});
 assert.deepEqual(fallos,[]);
 assert.equal(fin.error,0);
 assert(!fin.perdido);
 if(sinK)assert.equal(fin.khr,false);
 assert(fin.total>260);
 assert.equal(fin.tramos,1+5*vueltas);
 assert(fin.venado,'No hubo un dibujo del venado');
 assert(fin.fiesta && fin.cohetes,'No hubo fiesta o cohetes');
 assert(fin.nieve,'No hubo nieve');
 console.log(JSON.stringify({mapa,ayudante:await verAyudante(),indice,caso,local,fase:'fin',vueltas,...fin}));
 if(vistas){
   assert.deepEqual(fin.serie.map(q=>q.nombre),['seco','visita','nieve','fiesta','cohetes','salida']);
   const actual=fin.serie.map(({nombre,ancho,alto,llamadas,triangulos,colores,distintos,maximo,primero})=>{
     assert(colores>=64&&llamadas>0&&triangulos>3000,'Falta el dibujo de '+nombre);
     if(distintos)diferencias.push({nombre,indice,distintos,maximo,primero});
     return {nombre,ancho,alto,llamadas,triangulos};
   });
   control??=actual;
   assert.deepEqual(actual,control);
 }else{await p.close();p=null;}
 }
 if(causa){
   assert.deepEqual(esperas,[[100],[50],[100]],'No se aisló el paso que se investigaba');
   assert.deepEqual(diferencias.map(q=>[q.indice,q.nombre]),[[1,'fiesta']],'Cambió otro cuadro o la lista de diferencias está vacía');
   console.log(JSON.stringify({mapa,fase:'causa',pulso,esperas,diferencias}));
 }else assert.deepEqual(diferencias,[],'Hay que revisar las diferencias de imagen');
}finally{await b.close()}
