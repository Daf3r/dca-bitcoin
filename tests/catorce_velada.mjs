import assert from 'node:assert/strict';
import {calendarioDeLuces,escenaDiciembre,etapasDelTren,piezasDelTren,relojDeFiesta,serieDeCasas} from '../app/static/diciembre.js';
import {postalDelDia,programasDelValle} from '../app/static/estaciones-tv.js';
const dic=d=>'2026-12-'+String(d).padStart(2,'0');
const enero=d=>'2027-01-0'+d;
const fechas=calendarioDeLuces(2026);
assert.equal(fechas.length,37);
assert.deepEqual(fechas.slice(0,15),Array.from({length:15},(_,i)=>dic(i+1)));
assert.equal(fechas[36],enero(6));
for(const dia of ['2026-11-30',enero(7)])assert.equal(escenaDiciembre(dia,10),null);
assert.equal(new Set(fechas.slice(0,15).map(d=>escenaDiciembre(d,19).titulo)).size,15);
assert.equal(new Set(serieDeCasas.map(c=>c.anfitrion)).size,8);
assert.equal(new Set(serieDeCasas.map(c=>c.detalle)).size,8);
for(let i=0;i<8;i++){
  const evento=escenaDiciembre(dic(16+i),19);
  assert.equal(evento.casa,i);
  assert.equal(evento.aportes.length,i+1);
  assert.equal(evento.aportes.at(-1),serieDeCasas[i].detalle);
}
for(const [dia,h,id] of [[dic(24),11.6,'tamales'],[dic(24),19,'cena'],[dic(24),21.5,'misa'],[dic(24),23.94,'abrazo'],[dic(25),0,'abrazo'],[dic(25),10,'regalos'],[dic(25),14.5,'juegos'],[dic(25),17,'paseo'],[dic(31),23.98,'cuenta'],[enero(1),0,'nuevo'],[enero(1),6,'alba'],[enero(6),13,'reyes']]){
  const fiesta=escenaDiciembre(dia,h);
  assert.equal(fiesta.id,id);
  assert.equal(fiesta.temporada,2026);
}
assert.equal(relojDeFiesta(dic(31),23+59/60,59),'00:00:01');
assert.equal(relojDeFiesta(dic(31),18,0),'06:00:00');
assert.equal(relojDeFiesta(enero(1),0,0),'');
assert.deepEqual(fechas.map(piezasDelTren),fechas.map(piezasDelTren).sort((a,b)=>a-b));
assert.equal(piezasDelTren(enero(6)),etapasDelTren.length);
// (498) Cada puerta de adviento y cada posada tienen su propia foto del valle en 3D; el tren de juguete crece el 29.
const postal=d=>postalDelDia(d);
assert.equal(new Set(fechas.slice(0,15).map(d=>postal(d).foto)).size,15);
assert.deepEqual(fechas.slice(15,23).map(d=>postal(d).foto),Array.from({length:8},(_,k)=>'fecha-posada-'+k));
assert.deepEqual([26,27,28,29,30].map(d=>postal(dic(d)).foto),['fecha-viaje','fecha-viaje','fecha-viaje','fecha-pasajeros','fecha-pasajeros']);
assert.equal(new Set(fechas.slice(31).map(d=>postal(d).foto)).size,6);
for(const d of fechas)assert.ok(postal(d).titulo.includes(' de ')&&postal(d).foto,d);
// Los momentos del 24, el 25 y el 31 de la sala, cada uno con la suya.
const sala=programasDelValle(dic(24))[1].vistas.map(f=>f(816)).filter(e=>[dic(24),dic(25),dic(31)].includes(e.dia));
assert.equal(sala.length,8);
assert.equal(new Set(sala.map(e=>e.foto)).size,8);
console.log('302 · 37 días, 15 puertas, 8 posadas, taller, fiestas y cuenta atrás');
