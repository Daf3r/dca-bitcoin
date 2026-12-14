// Sin clics ni datos del libro. Las visitas y el resumen viven el mismo día.
import assert from 'node:assert/strict';
import {programaCalle,coreografia,instante} from '../app/static/calle-viva.js';
import {calendarioDeLuces} from '../app/static/diciembre.js';
import {viajeDelAdorno} from '../app/static/costumbres-calle.js';
const dias=calendarioDeLuces(2026);
const turno=(n,h)=>programaCalle(dias[n-1],h);
const calle={W:430,H:793,yg:749,limites:[4,269],u:2.4,pino:2.52,kiosko:[88,745,2.4],fuente:[70,764,2.4],centro:124,iglesia:43,puertas:[178,234],umbrales:[{puerta:[178,749,2.4],aula:true},{puerta:[234,749,2.4]}],escuela:[202,754,2.4],portal:[159,750,2.2]};
const ver=(n,h)=>coreografia(calle,turno(n,h));
const adorno=new Set(),casas=new Set(),libretos=new Set();
for(let i=1;i<=15;i++)adorno.add(turno(i,6.17).adorno);
assert.equal(adorno.size,15,'un adorno que se posa en el pino por cada día');
for(let i=16;i<=23;i++){
  const acto=ver(i,19);
  assert.equal(acto.programa.motivo,'posada');
  assert.ok(acto.portal&&acto.destino);
  casas.add(acto.programa.casa);
  libretos.add(acto.programa.color);
  assert.ok(instante(acto,13).filter(v=>v.marcha).length>=3,'los faroles caminan hacia la puerta');
}
assert.equal(casas.size,8);
assert.equal(libretos.size,8);
for(const [d,h,cuento] of [[24,12,'tamales'],[24,20,'cena'],[24,21,'misa'],[24,23.8,'abrazo'],[25,.1,'abrazo'],[25,9,'regalos'],[25,15,'juegos'],[25,18,'paseo'],[31,23.9,'cuenta'],[32,0,'nuevo'],[32,6,'alba'],[37,12,'reyes']]){
  const acto=ver(d,h);
  assert.equal(acto.programa.relato,cuento);
  assert.ok(instante(acto,.1).some(v=>v.tipo!=='gato'));
}
const tren=new Set();
for(let i=1;i<=37;i++){
  const p=turno(i,12);
  tren.add(p.piezas);
  assert.ok(p.piezas>0);
}
assert.equal(tren.size,11);
assert.equal(ver(37,12).destino[0],calle.escuela[0]);
assert.equal(turno(9,2.5).motivo,'ronda');
assert.ok(!turno(9,2.5).adorno);
const sinFiesta=(fecha,h,turno)=>programaCalle(fecha,h,'despejado',turno);
for(const [turno,motivo] of [['tp-mejenga','partido'],['tp-cuentos','cuento'],['tp-mangos','cosecha'],['misa','iglesia'],['vi-globos','globos'],['tp-charcos','charcos']]){
  assert.equal(sinFiesta('2027-06-05',18,turno).motivo,motivo);
}
assert.equal(programaCalle('2027-01-07',10).piezas,0);
// La figura va realmente sujeta al pico. No flota delante de las caras.
for(let t=0;t<9;t+=.05){
  const a=viajeDelAdorno(t);
  assert.ok(a.pico&&a.py-a.pico.y>=3&&a.py<=-10);
  assert.ok(a.pico.y>-29&&a.px<1&&a.px>-17);
}
assert.ok(!viajeDelAdorno(20).pico);
assert.equal(viajeDelAdorno(16).px,viajeDelAdorno(25).px);
assert.equal(turno(23,19).aportes,8);
assert.equal(turno(24,19).aportes,8);
assert.equal(turno(37,11).aportes,8);
const abrazo=ver(24,23.92);
function juntos(obra,t){
  const v=instante(obra,t);
  const a=v.find(v=>v.rol===0),b=v.find(v=>v.rol===1);
  return b.x-a.x;
}
assert.ok(juntos(abrazo,5.45)<4.61*calle.u);
assert.ok(juntos(abrazo,3.55)>7*calle.u);
for(let dia=16;dia<=23;dia++){
  const cortejo=ver(dia,19);
  for(let t=0;t<=39;t+=.1){
    const fila=instante(cortejo,t).filter(v=>v.luz>.3).map(v=>v.x).sort((a,b)=>a-b);
    assert.ok(fila.every((x,i)=>i===0||x-fila[i-1]>4.4*calle.u),'sin choques durante la posada en '+t.toFixed(2)+' s · '+fila.join(' '));
  }
}
assert.equal(turno(25,17.5).puesto,'tren');
assert.ok(ver(25,17.5).actores.some(a=>a.tipo==='camara'));
const feria=programaCalle('2026-05-17',16,'despejado','vuelta');
assert.equal(feria.motivo,'cometas');
assert.equal(programaCalle('2026-05-18',16).motivo,'escuela');

console.log('312 · calendario a la vista, 8 puertas, un tren hasta la escuela, turnos ordinarios');
