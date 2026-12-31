// Autocomprobación sin rendimiento real. Node 24, sin navegador, sin cifras del usuario.
import assert from 'node:assert/strict';
import {informe895} from './pares.mjs';

const dt=[8,18,19,20,21,22,14,7,11,12];
const d={mapa:'ensayo',an:640,al:360,nivel:0,n:0,t:[],js:[],gpu:[],sombra:[],espejo:[],prog:[],tex:[],mat:[],geo:[],
  fase:[],entrada:500,primerEnvio:520,previos:[[20,47]],alarma:true,reloj:true,disjunta:false,
  soportaGC:false,pausas:[],largas:[[520,580]],antes:[1,2,3,4],pendientes:0,perdidas:0,resolucion:'normal',ligero:false};
for(let t=d.entrada;t<90100;){
  const i=d.n++,k=i%dt.length;
  d.t.push(t);d.fase.push(t<60000?-1:Math.floor((t-60000)/5000));
  d.sombra.push(i%5===0);d.espejo.push(i%5===1);
  d.js.push([1,17,6,18,5,3,13,2,4,2][k]);d.gpu.push([3,5,18,18,6,0,9,6,5,11][k]);
  for(const c of ['mat','geo','prog','tex'])d[c].push(i===1?1:0);
  t+=dt[k];
}
const {corto,largo}=informe895(d);
const eventos=q=>q.split('\n').filter(x=>/^\d+\.\d+ \| (?:inicio seco|lluvia|seco)/.test(x));
const peores=eventos(corto), todos=eventos(largo);
const idx=d.t.filter((t,i)=>t<90000 && d.t[i+1]-t>16);
assert.equal(todos.length,idx.length);
const comunes=idx.filter((_,i)=>i%5===2).length;
const j=d.t.map((_,i)=>i%10===3?1:0);
const prueba=informe895({...d,prog:j,fuera:j,tex:j,huesos:j,inicial:j});
assert(prueba.corto.includes('Ambos >16 · '+comunes+' · con P '+comunes+' · con T '+comunes+' · con P y T '+comunes+' · sin P ni T 0'));
assert(prueba.corto.includes('enlace dentro del dibujo 0 · alguna fuente de textura nueva '+comunes));
assert(prueba.largo.includes('P fuera del dibujo 1,T huesos 1,T fuentes nuevas 1'));
assert.equal(peores.length,30);
assert.deepEqual(peores,[...todos].sort((a,b)=>+b.split(' | ')[2]-a.split(' | ')[2]).slice(0,30));
assert(todos.every((q,i)=>q.startsWith((idx[i]/1000).toFixed(3)+' | ')));
for(const [i,k] of ['JS','GPU','ambos','ninguno','sin dato'].entries())assert.equal(todos[i].split(' | ')[5],k);
assert(todos[0].endsWith('P1,T1,G1,M1,tarea larga'));
assert.match(corto,/85–90 lluvia 3/);assert.match(corto,/GC no observable/);
assert(!corto.includes('INCOMPLETA'));assert(!corto.includes('NaN'));
const res=corto.split('\n').find(q=>q.startsWith('Total | ')).split(' | ').slice(1).map(Number);
assert.equal(res[1],idx.length);assert.equal(res.slice(2).reduce((s,x)=>s+x,0),idx.length);
for (const caso of [{disjunta:true},{reloj:false}]) {
  const salida=eventos(informe895({...d,...caso}).largo);
  assert(salida.every(q=>q.includes(' | — | sin dato | ')));
}
const limpio=informe895({...d,pausas:[[511,519]],soportaGC:true});
assert(eventos(limpio.largo)[0].includes('GC registrado'));
assert(informe895({...d,n:200}).corto.includes('INCOMPLETA'));
console.log('895 · intervalos, tandas, alertas, porcentajes, selección de 30 y contador ausente o discontinuo verificados.');
// Si dos lecturas se ven iguales a centésimas, se ordena con la precisión disponible antes de redondear.
const sim={...d,t:[0,16,36.001,56.005,65],n:5};
const precisa=eventos(informe895(sim).corto);
assert.equal(precisa.length,2);
assert(precisa[0].startsWith('0.036 | inicio seco | 20.00'));
assert(precisa[1].startsWith('0.016 | inicio seco | 20.00'));
