import assert from 'node:assert/strict';
import {promedios897} from './promedios.mjs';

function serie(paso=5000){
 const l=[];
 const env=(ts,name,dur,args)=>l.push({pid:5,tid:2,ts,name,dur,args,ph:'X'});
 // Intervalos conocidos en microsegundos. Simular además dos trabajos simultáneos.
 for(let t=0;t<=10000000;t+=t<3000000?5000:paso){
   env(t,'FireAnimationFrame',200);
   env(t+10,'FunctionCall',170,{data:{url:'https://ejemplo.invalid/medir.js?prueba=interna',functionName:'paso'}});
   env(t,'RunTask',1000);
   env(t+450,'UpdateLayoutTree',300);
   env(t+500,'Layout',200);
   env(t+200,'FunctionCall',240,{data:{url:'https://ejemplo.invalid/valle-3d-islas.js',functionName:'cuadro'}});
   if(t>=3010000)env(t+200,'EventDispatch',100,{data:{type:'scroll'}});
   l.push({pid:5,tid:3,ts:t+200,name:'DrawFrame',ph:'I'},
     {pid:5,tid:4,ts:t+1000,name:'RasterTask',dur:1000,ph:'X'},
     {pid:5,tid:5,ts:t+1500,name:'RasterTask',dur:1000,ph:'X'},
     {pid:96,tid:4,ts:t+1000,name:'RasterTask',dur:4000,ph:'X'});
 }
 return l;
}

const real=serie(10000);
const r=promedios897({metadata:{red:'secreto'},traceEvents:real});
assert(!/interna|ejemplo|secreto|valle-3d|https|medir|url|archivo|pid|tid/.test(JSON.stringify(r)));
assert.deepEqual([r.reposo.media,r.recorrido.media,r.cambio,r.cambioPorcentaje],[200,100,-100,-50]);
assert.equal(r.recorrido.principalMs.tarea,100);
assert.equal(r.recorrido.principalMs.estilo,30);
assert.equal(r.recorrido.principalMs.layout,20);
assert.equal(r.recorrido.principalMs.mapa,24);
assert.equal(r.recorrido.principalMs.pinta,null);
assert.equal(r.recorrido.rasterMs,150);
assert.equal(r.recorrido.compositor,100);
assert.equal(r.recorrido.p95,10);
assert.equal(r.recorrido.mas10,0);
assert.deepEqual(r,promedios897([...real].reverse()));
assert.equal(promedios897(serie()).cambio,0);
assert.equal(promedios897(real.filter(x=>x.name!=='DrawFrame')).reposo.compositor,null);
assert.equal(promedios897([...real,{name:'DrawFrame',pid:5,tid:73,ph:'I',ts:5000001}]).reposo.compositor,null);
assert.throws(()=>promedios897(null),/formato/);
assert.throws(()=>promedios897([{name:'DrawFrame'}]),/serie/);
assert.throws(()=>promedios897(real.filter(e=>e.name!=='FireAnimationFrame')),/bucle/);
assert.throws(()=>promedios897(real.filter(e=>e.ts>2800000)),/duracion/);
assert.throws(()=>promedios897(real.filter(e=>e.name!=='EventDispatch')),/gesto/);
assert.throws(()=>promedios897([...real,...real.map(q=>({...q,pid:11}))]),/varias/);
assert.throws(()=>promedios897([...real,...real.map(q=>({...q,ts:q.ts+12000000}))]),/duracion/);
assert.throws(()=>promedios897([...real,{pid:5,tid:2,name:'EventDispatch',ts:2000000,ph:'X',dur:4,args:{data:{type:'scroll'}}}]),/reposo/);
console.log('897 · Dos ritmos, retirada, cobertura de eventos solapados y rechazo de registros ambiguos o truncados.');
