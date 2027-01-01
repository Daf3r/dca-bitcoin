// GALA=ABCA VUELTAS=1 node durante.mjs islas > /tmp/local.jsonl
// node compara-gala.mjs /tmp/local.jsonl
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const orden=process.env.GALA||'ABCA';
assert(['ABCA','ACCA'].includes(orden));
assert(process.argv.length>2);
for(const archivo of process.argv.slice(2)){
 const a=readFileSync(archivo,'utf8').trim().split('\n').map(s=>JSON.parse(s));
 const fin=a.filter(p=>p.fase==='fin'),mapa=fin[0].mapa;
 assert.equal(a.length,32);
 assert.deepEqual(fin.map(p=>p.local),[...orden]);
 assert(a.every(p=>p.caso==='C'&&p.mapa===mapa));
 const casos=fin.map((p,i)=>{
  const l=a.filter(q=>q.indice===i&&q.fase!=='fin');
  assert(p.venado&&p.fiesta&&p.cohetes&&p.nieve&&!p.perdido&&!p.error);
  assert.equal(p.vueltas,1);
  assert.deepEqual(l.map(q=>q.fase),['seco','reserva','visita','nieve','fiesta','cohetes','salida']);
  const lista=l.flatMap(q=>q.locales),enlaces=l.flatMap(q=>q.enlaces);
  const dentro=enlaces.filter(q=>q.alDibujar),deFuera=enlaces.filter(q=>!q.alDibujar);
  const cargas=l.map(q=>Object.values(q.porPaso).reduce((s,e)=>s+e.bytes,0));
  const estado=({programas,...datos})=>datos;
  const sello=l.map(({fase,antes,tras,actores,envios})=>({fase,antes:estado(antes),tras:estado(tras),actores,envios}));
  return {sello,detalle:l.map(q=>q.porPaso),datos:{mapa,indice:i,local:p.local,lista,dentro,previos:deFuera.length,programas:l.at(-1).tras.programas,cargas}};
 });
 for(const q of casos)console.log(JSON.stringify(q.datos));
 assert.deepEqual(casos[0].detalle,casos[3].detalle,'La retirada no reproduce el control');
 assert.deepEqual(casos[0].datos.dentro,casos[3].datos.dentro);
 if(orden==='ACCA'){
   // Exigir que la intervención haga exactamente lo que se quiere y que la retirada lo reproduzca.
   assert.deepEqual(casos.map(q=>q.datos.dentro.length),[1,0,0,1]);
   assert.deepEqual(casos.map(q=>q.datos.previos),[7,8,8,7]);
   assert.equal(casos[0].datos.dentro[0].grupo,'adornos del mapa');
   assert.deepEqual(casos[1].detalle,casos[2].detalle);
 }
 for(const q of casos.slice(1)){
  assert.deepEqual(q.sello,casos[0].sello,'Cambió un actor o una pasada en '+q.datos.local);
  assert.deepEqual(q.datos.cargas,casos[0].datos.cargas,'Se desplazó la subida de geometrías');
  assert.equal(q.datos.programas,casos[0].datos.programas,'Cambió la cuenta final');
 }
}
