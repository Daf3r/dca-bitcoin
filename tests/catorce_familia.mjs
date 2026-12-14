import assert from 'node:assert/strict';
import {familia,agendaOsa,capitulo,vestuario,elegirCapa,actividades} from '../app/static/familia-lente.js';
import {paradaDelGuia,trazoGuia} from '../app/static/vigias.js';
import {paraje} from '../app/static/ruta-lente.js';
import {encuentro,viajeros} from '../app/static/arte-familia.js';

const s=(dia='2026-05-11',hora=10,estado='sol')=>paraje({dia,hora,tiempo:{estado}});
assert.equal(new Set(familia.map(o=>o.oficio)).size,4);
assert.equal(new Set(familia.map(o=>o.objeto)).size,4);
assert.equal(agendaOsa(s('2026-05-12',8)).id,'pesca');
assert.equal(agendaOsa(s('2026-05-12',15)).id,'futbol');
assert.equal(agendaOsa(s('2026-12-04',15)).id,'nieve');
assert.equal(agendaOsa(s('2026-05-12',18)).id,'comal');
assert.equal(agendaOsa(s('2026-05-12',15,'aguacero')).id,'mapa');
assert.equal(agendaOsa(s('2026-05-16',10)).id,'paseo');
assert.equal(agendaOsa(s('2026-05-17',10)).id,'paseo');
assert.equal(agendaOsa(s('2026-05-12',23)).id,'siesta');
assert.equal(elegirCapa(s('2026-12-01')),'pascua');
assert.equal(elegirCapa(s('2027-01-06')),'pascua');
assert.notEqual(elegirCapa(s('2027-01-07')),'pascua');
assert.equal(elegirCapa(s('2026-08-01',11,'aguacero')),'lluvia');
for(const {id} of vestuario) {
  if(id!=='auto')assert.equal(elegirCapa(s(),id),id);
}
assert.equal(elegirCapa(s(),'constructor'),elegirCapa(s()));
const fechas=['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'];
const dias=fechas.map(d=>capitulo(d));
assert.deepEqual(dias.map(d=>d.i),[0,1,2,3,4,5,6]);
assert.equal(new Set(dias.map(d=>d.titulo)).size,1);
assert.equal(new Set(dias.map(d=>d.texto)).size,7);
assert.equal(dias[6].fin,true);
assert.notEqual(dias[6].titulo,capitulo('2027-01-04').titulo);
for(const [i,d] of fechas.entries())assert.deepEqual(capitulo(d),capitulo(fechas[0],i));
for(const hora of [6.5,10,17,21]){
  const pase=s('2026-12-26',hora);
  for(const {id} of actividades) {
    const tinta=encuentro(pase,572,{actividad:id,protagonista:'grande',abrigo:'auto'});
    assert.doesNotMatch(tinta,/NaN|undefined|Infinity|http:|<script|<style|data:image/);
    for(const o of familia) assert.ok(tinta.includes('data-oso="'+o.id+'"'),o.id);
    assert.ok(tinta.includes('class="lv-ojos'));
    assert.ok(tinta.includes('class="lv-huellas'));
  }
  assert.ok(viajeros(pase).includes('data-oso="guia"'));
}
for(const [h,tarea] of [[8,'mapa'],[12.5,'siesta'],[19,'chocolate']]){
  assert.equal(paradaDelGuia(h,25000).accion,tarea);
  assert.equal(paradaDelGuia(h,52000).accion,'');
  assert.match(trazoGuia(tarea,1.7),/^M/);
}
assert.equal(paradaDelGuia(10,61000).huellas,0);
assert.equal(paradaDelGuia(10,31000,true).huellas,0);
assert.ok(paradaDelGuia(10,21000).huellas>paradaDelGuia(10,41100).huellas);
console.log('275–281 · familia, posturas, actividades, clima, vestuario y episodios entre años');
