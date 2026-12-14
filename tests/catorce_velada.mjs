import assert from 'node:assert/strict';
import {calendarioDeLuces,escenaDiciembre,etapasDelTren,piezasDelTren,relojDeFiesta,serieDeCasas} from '../app/static/diciembre.js';
import {veladaDeFiesta} from '../app/static/arte-diciembre.js';
import {paraje} from '../app/static/ruta-lente.js';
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
const estampas=new Set();
for(const d of fechas){
  const pase=paraje({dia:d,hora:19.5});
  const fiesta=escenaDiciembre(d,pase.hora);
  const svg=veladaDeFiesta(pase,572,fiesta);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|<style|href="(?!#)/);
  assert.ok(svg.includes('data-oso="'));
  if(fiesta.id==='posada')assert.equal((svg.match(/data-aporte=/g)||[]).length,fiesta.aportes.length);
  if(fiesta.id==='adviento')estampas.add(svg);
}
assert.equal(estampas.size,15);
for(const paso of etapasDelTren){
  const dia=fechas[paso.indice];
  assert.ok(dia);
  const vista=veladaDeFiesta(paraje({dia,hora:15}),572,escenaDiciembre(dia,15),true);
  assert.ok(vista.includes('data-tren="'+piezasDelTren(dia)+'"'));
}
console.log('302 · 37 días, 15 puertas, 8 posadas, taller, fiestas y cuenta atrás');
