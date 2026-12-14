import assert from 'node:assert/strict';
import {programaCalle} from '../app/static/calle-viva.js';
import {capitulo} from '../app/static/familia-lente.js';
import {recreo,temporada,escenificar,enLaMesa,viajeDePapel} from '../app/static/recreo.js';

const anio=new Date('2026-11-02T12:00:00Z');
const vistos=new Map();
for(let i=0;i<28;i++){
  const dia=new Date(+anio+i*86400000).toISOString().slice(0,10);
  const plan=temporada(programaCalle(dia,15+4/60));
  const escena=escenificar(plan.episodio);
  assert.equal(recreo(plan,0).escena,'cuento');
  assert.equal(plan.episodio.fecha,dia);
  assert.equal(escena.dia,i%7);
  const clave=plan.episodio.pieza;
  if(!vistos.has(clave))vistos.set(clave,new Set());
  vistos.get(clave).add(escena.detalle);
  assert.ok(escena.pareja.includes('guia')||escena.pareja.includes('mameluco')||escena.pareja.includes('grande'));
  if(escena.dia===5)assert.equal(escena.pareja.length,4);
  assert.equal(escena.fin,capitulo(dia).fin);
  assert.match(escena.detalle,/^[a-z-]+$/);
}
assert.equal(vistos.size,4);
assert.deepEqual([...vistos.values()].map(a=>a.size),[7,7,7,7]);
const ribera={u:2.26,k:2.51,iz:104,der:257,x:171,y:655,fuente:[69,650,2.12]};
const domingo=escenificar({pieza:'barco',i:6,fin:true});
let ultimo;
for(let n=0;n<160;n++){
  const t=n/10;
  const [chico,guia]=enLaMesa(domingo,ribera,t);
  const barquito=viajeDePapel(ribera,chico,t);
  assert.ok(guia.x>chico.x+12);
  if(t<5.5)assert.ok(Math.abs(barquito.x-chico.x)<9,'el osezno lo lleva en la mano');
  if(t>=7&&t<12)assert.ok(Math.abs(barquito.x-ribera.fuente[0])<16,'navega dentro de la fuente');
  if(ultimo)assert.ok(Math.hypot(ultimo.x-barquito.x,ultimo.y-barquito.y)<6,'sin saltar al agua');
  ultimo=barquito;
}
console.log('321 · Cuatro relatos a cielo abierto, un paso distinto para cada uno de los 28 días');
