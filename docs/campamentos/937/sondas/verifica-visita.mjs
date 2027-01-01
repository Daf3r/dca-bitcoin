// Autocontrol independiente. No necesita reloj, WebGL ni permisos sobre la app.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {leeVisitas895} from './visita-pc.mjs';

const serie=orden=>({orden,mapa:'prueba',marca:'abcde012',series:[...orden].map((etapa,n)=>({
  etapa,orden:n,filas:[1,2,3].map(i=>({turno:etapa+i,tamano:[640,360,0,false],viaje:i===3?null:1200,cierre:0})),
  vivos:[1,2].map(()=>etapa==='A'?['escena','lienzo','renderer','contexto']:[])
}))});
for(const orden of ['ABA','BAB']){
 const q=serie(orden);
 assert(leeVisitas895(q).senal);
 for(const clave of ['testigo','motor']){
   const t=serie(orden);t.series[1].vivos[0].push(clave);
   const {estado,senal}=leeVisitas895(t);
   assert.equal(senal,false);assert.match(estado,/Sin control/);
 }
 const parcial=serie(orden);
 parcial.series.find(f=>f.etapa==='A').vivos[0].pop();
 const d=leeVisitas895(parcial);
 assert(!d.senal);assert.match(d.estado,/parcial/);
 for(const error of [
  r=>r.series.pop(),r=>r.series[0].orden=1,r=>r.series[1].filas[1].viaje=0,
  r=>r.series[1].filas[2].viaje=5000,r=>r.series[2].filas.pop(),r=>r.series[0].filas[1].turno='C1',
  r=>r.series[2].filas[1].tamano[0]++,r=>r.series[0].filas[1].tamano[3]=true,
  r=>r.series[2].vivos.pop(),r=>r.series[1].vivos[0].push('otro'),
  r=>r.series[0].vivos[0].push('motor','motor'),r=>r.series[0].filas[1].cierre=-1,
  r=>r.series[1].filas[0].tamano[2]=1,r=>r.mapa='',r=>delete r.mapa,r=>r.marca='sin-version'
 ]){
   const t=serie(orden);error(t);assert.throws(()=>leeVisitas895(t));
 }
}
console.log('Dos órdenes, dos testigos, liberación parcial y 32 rechazos correctos.');
for(const archivo of process.argv.slice(2)){
 const lineas=readFileSync(archivo,'utf8').replaceAll('\r\n','\n').split('\n');
 const crudas=lineas.filter(f=>f.startsWith('Visitas895 '));
 assert.equal(crudas.length,1);
 const d=JSON.parse(crudas[0].slice('Visitas895 '.length));
 const {estado,resumen,cierres}=leeVisitas895(d);
 assert.equal(lineas[0],['895','orilla',d.mapa,d.marca,d.orden].join(' · '));
 assert.equal(lineas[1],estado);
 assert.deepEqual(lineas.slice(3,6),resumen);
 assert.deepEqual(lineas.slice(8,11),cierres);
 const partes=lineas.filter(f=>f.startsWith('895 · '+d.mapa+' · '));
 assert.equal(partes.length,9);
 for(const [i,f] of d.series.flatMap(x=>x.filas).entries()){
   const [an,al]=f.tamano;
   assert(partes[i].startsWith('895 · '+d.mapa+' · '+an+'×'+al+' px · nivel 0 · PC · '));
   assert(partes[i].endsWith(' · '+f.turno+' · '+d.marca));
 }
 const detalles=lineas.filter(f=>f.startsWith('Detalle local · '));
 assert.equal(detalles.length,9);
 for(const l of detalles){
   const [,respuestas,pedidos]=l.match(/^Detalle local · respuestas (\d+) de (\d+) · errores 0$/)||[];
   assert(+pedidos>=+respuestas&&+respuestas>0);
 }
 assert(!lineas.some(f=>f.includes('INCOMPLETA')));
 console.log(d.mapa,d.orden,estado,...resumen);
}
