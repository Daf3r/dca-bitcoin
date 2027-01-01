import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// Dónde se arman las formas, también antes del primer dibujo. No mide tiempo de GPU.
// MODO=no node docs/campamentos/933/sondas/pasos.mjs reino > /tmp/pasos-reino.json
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {sinTarjeta,appSinTarjeta} from '../../../../tests/sin_tarjeta.mjs';
import {cuentas} from '../../../../tests/cuentas.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const arbol=process.env.VILLA_933?resolve(process.env.VILLA_933):raiz;
const {delMundo,MUNDOS,cocidoDe}=await import(pathToFileURL(join(arbol,'valle3d/mundos.mjs')).href);
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(raiz+'valle3d/package.json')('esbuild');
const mapa=process.argv[2]||'valle',m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
assert(['','oculta','vuelve'].includes(process.env.VISIBILIDAD_933||''));
const modo=process.env.MODO||'si',cuadros=Number(process.env.CUADROS||1500);
const fijo=process.env.FIJO==='1',hora=Number(process.env.HORA||10.2);
const movil=process.env.TELEFONO==='1', hz=Number(process.env.HZ||25);
const width=movil?390:1280, height=movil?844:720;
assert([25,60,120,240].includes(hz));
assert(Number.isInteger(cuadros) && cuadros>0 && cuadros<10000);
const {outputFiles:[js]}=await build({
  stdin:{contents:"export {montar} from './montar.js';export {BufferGeometry} from 'three';",resolveDir:join(arbol,'valle3d/fuente')},
  plugins:[delMundo(m,{cocido:m && existsSync(cocidoDe(m))?'dentro':'crudo'})],
  write:false,bundle:true,format:'iife',globalName:'taller933',minify:false,target:'es2022',legalComments:'none'
});
const hilo=readFileSync(join(arbol,'app/static/detalle-3d.js'),'utf8');
const navegador=await chromium.launch();
try{
  const p=await navegador.newPage({viewport:{width,height},hasTouch:movil});
  await abreOrigen(p);
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  p.on('request',q=>{if(q.url().startsWith('http'))errores.push('Red');});
  await p.setContent('<canvas class="valle-3d"></canvas>');
  const verAyudante=await compruebaHilo(p);
  for(const f of [sinTarjeta,cuentas,appSinTarjeta])await p.evaluate(f);
  await p.evaluate(relojDeCine,hora);
  await p.evaluate(()=>{__congela();cuentas.reloj();});
  await p.addScriptTag({content:js.text});
  const datos=await p.evaluate(async ({mapa,modo,cuadros,hilo,hora,fijo,width,height,hz,sinCola,cambio})=>{
    const C=cuentas,obrero=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
    document.documentElement.dataset.mundo=mapa;
    const G=taller933.BufferGeometry.prototype,anterior=G.setAttribute,lista=[],niveles=new Set();
    let total=0, paso=0, frame=0, montaje=true, visibles=false, defecto,v, de=new Map(), entregas=0;
    let cedidos=0,maxEntrada=0;
    const cierra=()=>{
      if(montaje)maxEntrada=Math.max(maxEntrada,paso);
      if(paso>=60000)lista.push({turno:frame,cedidos,etapa:montaje?'montaje':visibles?'visible':'detrás',
        puntos:paso,ejemplos:[...de].sort((a,b)=>b[1]-a[1]).slice(0,4)});
      de=new Map();paso=0;
    };
    // El reloj de cine avanza por cuadros. scheduler.yield devuelve el turno real
    // del navegador y puede ocurrir varias veces antes del siguiente cuadro simulado.
    const cambia=oculta=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:oculta});
      document.dispatchEvent(new Event('visibilitychange'));
    };
    if(cambio)cambia(cambio==='vuelve');
    const cola=globalThis.scheduler,devuelve=cola?.yield;
    if(devuelve)Object.defineProperty(cola,'yield',{configurable:true,value:sinCola?undefined:function(){
      const q=devuelve.call(this);
      cierra();cedidos++;
      if(cambio && cedidos===1)cambia(cambio==='oculta');
      return q;
    }});
    // El total suma cada atributo. Para identificar a los constructores se captura una pila
    // por cada 5000 posiciones cruzadas. No se cobra una pila por vértice ni por pieza pequeña.
    Error.stackTraceLimit=28;
    G.setAttribute=function(k,x){
      if(k==='position'){
        const n=Math.floor((paso+x.count)/5000)-Math.floor(paso/5000);
        if(n){
          const ruta=new Error().stack.split('\n').slice(2).map(l=>/at (?:Object\.|_?[A-Z]\w*\.)?([\w$.]+)/.exec(l)?.[1])
            .filter(k=>k && !/^(new|setAttribute|geometria|pinta|mueve|copy|clone|next|forEach|map|eval|async|montar|unCuadro|performance|Array|Function|__pasa)$/.test(k))
            .slice(0,6).join(' ← ');
          de.set(ruta,(de.get(ruta)||0)+n);
        }
        total+=x.count;paso+=x.count;
      }
      return anterior.apply(this,arguments);
    };
    const uno=async()=>{
      frame++;
      await __pasa(1000/hz);
      await C.ayudante();
      cierra();
      if(C.primero)montaje=false;
      if(v){visibles=true;niveles.add(v.info.nivel);}
    };
    const comienzo=performance.now();
    try{
      taller933.montar(document.querySelector('canvas'),{caja:()=>[width,height],prepara:modo,fijo,nivel:0,alPintar:()=>entregas++,
        altitud:.6,hora:'dia',doce:()=>hora*3600+(performance.now()-comienzo)/1000,
        dia:{hoy:'2026-12-09',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
        hilo:()=>new Worker(obrero,{type:'module'})}).then(q=>{v=q;},e=>{defecto=e;});
      for(let i=0;!v;i++){
        if(defecto)throw defecto;
        if(i>2100)throw Error('Falta el primer dibujo');
        await uno();
      }
      if(!C.r || !C.primero || !total)throw Error('No se identificó el motor o sus formas');
      const entrega=frame,debajo=entregas;
      for(let i=0;i<cuadros;i++)await uno();
      const posteriores=entregas-debajo;
      if(cambio){
        if(!cedidos)throw Error('No hubo trabajo de la calle entre los dos estados');
        if(cambio==='vuelve'?entregas<=debajo:entregas!==debajo)throw Error('El estado de la pestaña quedó atrasado al abrir');
        cambia(false);
        const alVolver=entregas;
        for(let i=0;i<8;i++)await uno();
        if(entregas===alVolver)throw Error('No continuó al volver');
        cambia(true);
        const alSalir=entregas;
        for(let i=0;i<8;i++)await uno();
        if(entregas!==alSalir)throw Error('Sigue dibujando al salir');
      }
      return {entrega,debajo,cedidos,cambio,maxEntrada,sinCola,entregas:posteriores,ligero:v.ligero,dibujos:C.cuadros,total,niveles:[...niveles],max:C.masArma,lista};
    }finally{if(cambio)delete document.hidden;if(devuelve)delete cola.yield;v?.destruye();URL.revokeObjectURL(obrero);}
  },{mapa,modo,cuadros,hilo,hora,fijo,width,height,hz,sinCola:process.env.SIN_COLA==='1',cambio:process.env.VISIBILIDAD_933||''});
  assert.deepEqual(errores,[]);
  console.log(JSON.stringify({mapa,ayudante:await verAyudante(),modo,hora,fijo,hz,cuadros,...datos}));
  assert(datos.total>0 && datos.dibujos>0);
  assert.equal(datos.ligero,movil);
  if(movil && hz>=60 && cuadros>=hz)
    assert(Math.abs(datos.entregas-cuadros*30/hz)<=1,'Revisar la cadencia ligera');
}finally{await navegador.close();}
