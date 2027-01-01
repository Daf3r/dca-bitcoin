import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// Pulso virtual y motor completo. Nada se guarda en el código de los mapas.
// node docs/campamentos/938/sondas/motor.mjs valle [pc|telefono]
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {delMundo,MUNDOS,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {sinTarjeta,appSinTarjeta} from '../../../../tests/sin_tarjeta.mjs';
import {cuentas} from '../../../../tests/cuentas.mjs';
import {cadencia} from './ritmo.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url)),V=join(raiz,'valle3d');
const mapa=process.argv[2]||'valle',m=mapa==='valle'?'':mapa,tipo=process.argv[3]||'pc';
assert(['valle',...MUNDOS].includes(mapa));
assert(['pc','telefono'].includes(tipo));
const movil=tipo==='telefono';
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(V+'/package.json')('esbuild');
const [width,height]=movil?[390,844]:[1280,720];
const marca='  function pinta(ahora) {';
const carga={name:'ritmo938',setup(b){
 b.onLoad({filter:/[/\\]fuente[/\\]montar\.js$/},({path})=>{
   const original=readFileSync(path,'utf8');
   assert.equal(original.split(marca).length,2);
   const prueba=`
  const compas938=(${cadencia.toString()})();
  window.ahora938=()=>({reloj,antes,cada:compas938.cada,camara:cam.position.toArray(),tP,cual});
  function pinta(ahora) {
    const opcional=window.elegida938&&!LIGERO&&!ventanita&&!reposo.matches&&!otroNivel&&!FOTO&&seEnsena;
    if(!compas938.pinta(ahora,antes,opcional)){pide();return;}`;
   return {contents:original.replace(marca,prueba),resolveDir:dirname(path),loader:'js'};
 });
}};
const cocido=m&&existsSync(cocidoDe(m))?'dentro':'crudo';
const {outputFiles:[f]}=await build({
 stdin:{contents:"export {montar} from './montar.js';",resolveDir:join(V,'fuente')},
 plugins:[carga,delMundo(m,{cocido})],bundle:true,write:false,format:'iife',globalName:'motor938',minify:true,target:'es2022',legalComments:'none'
});
const hilo=readFileSync(join(raiz,'app/static/detalle-3d.js'),'utf8');
const b=await chromium.launch();
try{
 const p=await b.newPage({viewport:{width,height},hasTouch:movil});
 await abreOrigen(p);
 const fallos=[];
 p.on('pageerror',e=>fallos.push(e.message));
 p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('red');});
 await p.setContent('<canvas class="valle-3d"></canvas>');
 const verAyudante=await compruebaHilo(p);
 for(const g of [sinTarjeta,cuentas,appSinTarjeta])await p.evaluate(g);
 await p.evaluate(relojDeCine,11);
 await p.evaluate(()=>{__congela();cuentas.reloj();});
 await p.addScriptTag({content:f.text});
 const resultado=await p.evaluate(async({hilo,mapa,movil,width,height})=>{
   const url=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'})),inicio=performance.now();
   let v,error,n=0;
   const avanza=async hz=>{await __pasa(1000/hz);await cuentas.ayudante();};
   const muestras=[];
   document.documentElement.dataset.mundo=mapa;
   window.elegida938=false;
   try{
     motor938.montar(document.querySelector('canvas'),{caja:()=>[width,height],fijo:true,
       altitud:.6,hora:'dia',doce:()=>39600+(performance.now()-inicio)/1000,
       dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
       hilo:()=>new Worker(url,{type:'module'}),alPintar:()=>n++
     }).then(q=>{v=q;},e=>{error=e;});
     for(let i=0;!v;i++){
       if(error)throw error;
       if(i>2100)throw Error('No terminó el montaje');
       await avanza(120);
     }
     if(!n||v.ligero!==movil)throw Error('Motor equivocado');
     async function serie(nombre,hz,pulsos,activar,sitio){
       window.elegida938=activar;
       const a=ahora938(),antes=n;
       let anterior=null,primero=-1,ultimo=0,salto=0;
       const ritmos=new Set();
       if(sitio)v.ve(sitio,0,.65);
       for(let i=1;i<=pulsos;i++){
         const prev=n;
         await avanza(hz);
         if(n>prev+1)throw Error('Dibujo doble');
         if(n>prev){
           if(anterior!==null)ritmos.add(i-anterior);
           anterior=i;
           if(primero<0)primero=i;
           ultimo=i;
           if(sitio&&v.llego&&!salto)salto=i;
         }
       }
       const z=ahora938(),tiempo=(z.antes-a.antes)/1000,simulado=z.reloj-a.reloj;
       if(!Number.isFinite(simulado)||Math.abs(tiempo-simulado)>.000001)throw Error('El reloj de la escena cambió de velocidad');
       if(sitio&&(z.cual!==sitio||!salto||z.tP!==1||Math.hypot(...z.camara.map((u,i)=>u-a.camara[i]))<1))throw Error('La cámara no terminó el viaje');
       muestras.push({nombre,hz,pulsos,dibujos:n-antes,ritmos:[...ritmos].sort((a,b)=>a-b),cada:z.cada,
         primero,ultimo,simulado:Math.round(simulado*1e6)/1e6,sitio:z.cual,llegada:salto});
     }
     // Antes de la comparación, el motor sale de su primer dibujo y prepara el tren.
     for(let i=0;i<120;i++)await avanza(120);
     if(movil){
       await serie('libre',120,240,false);
       await serie('solicitada',120,240,true,'plaza');
       await serie('retirada',120,240,false,'portada');
     }else{
       await serie('libre',240,240,false);
       await serie('detección',240,240,true);
       await serie('opción',240,240,true,'plaza');
       await serie('retirada',240,240,false,'portada');
     }
     return {muestras,nivel:v.info.nivel};
   }finally{v?.destruye();URL.revokeObjectURL(url);}
 },{mapa,movil,hilo,width,height});
 console.log(JSON.stringify({mapa,ayudante:await verAyudante(),tipo,...resultado,fallos}));
 assert.deepEqual(fallos,[]);
 assert.equal(resultado.nivel,0);
 for(const q of resultado.muestras){
   if(q.nombre==='detección'){assert.equal(q.cada,2);continue;}
   const espera=movil?4:q.nombre==='opción'?2:1;
   assert.equal(q.dibujos,q.pulsos/espera,q.nombre);
   assert.deepEqual(q.ritmos,[espera]);
   assert.equal(q.cada,espera===2?2:0);
   if(q.llegada)assert(Math.abs(q.llegada/q.hz-.65)<.05);
 }
}finally{await b.close();}
