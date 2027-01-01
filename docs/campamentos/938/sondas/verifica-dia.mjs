// Autocontrol con un texto local completo. No imprime su contenido.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {comparaDia} from './compara-dia.mjs';

const txt=readFileSync(process.argv[2]||0,'utf8');
const original=comparaDia(txt);
const filas=txt.split(/\r?\n/).filter(s=>s.startsWith('TRAMO895 ')).map(s=>JSON.parse(s.slice(9)));
const imprime=q=>q.length+' de '+q.length+' recorridos completos.\n'+q.map(u=>'TRAMO895 '+JSON.stringify(u)).join('\n');
assert.deepEqual(comparaDia('\ufeff'+imprime(filas).replaceAll('\n','\r\n')),original);
let n=0;
function rechaza(f){
  const casos=structuredClone(filas);
  f(casos[0],casos);
  assert.throws(()=>comparaDia(imprime(casos)));
  n++;
}
assert.throws(()=>comparaDia(txt+'\nINCOMPLETA'));
assert.throws(()=>comparaDia('0 de 0 recorridos completos.'));
n+=2;
rechaza((_,q)=>q.pop());
rechaza((_,q)=>q.push(...structuredClone(q)));
rechaza((q,r)=>q.caso=r[1].caso);
rechaza(q=>q.an++);
rechaza(q=>q.nivel++);
rechaza(q=>q.detalle.respuestas=0);
rechaza(q=>q.detalle.fallos++);
rechaza(q=>q.detalle.respuestas=q.detalle.pedidos+1);
rechaza(q=>q.ligero=!q.ligero);
rechaza(q=>q.problemas.push('interrumpida'));
rechaza(q=>q.hitos.pop());
rechaza(q=>q.fases[0].p95=q.fases[0].p99+1);
rechaza(q=>q.total.pico.i=q.n);
rechaza(q=>q.total.sobra+=1);
rechaza(q=>q.total.n--);
rechaza(q=>q.primero.t-=1);
rechaza(q=>q.fases[1].n++);
rechaza(q=>q.hitos[0].i++);
rechaza(q=>q.total.muestras=q.total.n+1);
rechaza(q=>q.hitos[1].t=q.hitos[0].t);
rechaza(q=>q.hitos.at(-1).t=0);
if(original.tipo==='pulso')rechaza(q=>q.hitos.at(-1).divisor=2);
else if(original.tipo==='temporada')rechaza(q=>q.hitos.find(x=>x.nombre==='salida').cohetes=false);
else rechaza((_,r)=>r.find(q=>q.caso==='B').resueltos=0);
const parciales=structuredClone(filas);
for(const q of parciales)q.pendientes++;
const sin=comparaDia(imprime(parciales));
assert(sin.pares.every(q=>!q.gpu&&q.diferencias.primerGPU===null));
console.log(original.tipo,original.pares.length,'pares,',n,'rechazos y control con GPU incompleta');
