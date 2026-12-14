import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {vecinos,cajaVecino,piezasDisfraz,DISFRAZABLES,E,svgVecinos} from '../app/static/arte-vecinos.js';

const n=s=>(s.match(/M/g)??[]).length;
function oso(t,disfraz=false,f=1){return {t,x:0,y:0,k:1/E,r:1,f,disfraz};}
const balon=vecinos([oso('pelota')]).tonos;
assert.equal((balon.r1.match(/M/g)??[]).length,1,'el pentágono rojo también se ve si dejaron el balón en la plaza');
assert.ok(balon.rasgo&&balon.pelo,'los gajos distinguen la pelota de un punto de luz');
const cara=vecinos([oso('osezno',true)]).tonos;
const nuca=vecinos([oso('oseznoEspaldas',true)]).tonos;
for(const t of DISFRAZABLES){
  const traje=piezasDisfraz(t);
  const orejas=traje.filter(([c,q])=>c==='palma'&&q[0]==='e'&&q[2]<-7&&q[3]>.55);
  assert.equal(orejas.length,2,t+' · ambas orejas por encima del borde');
  const {x0,y0,x1}=cajaVecino(oso(t));
  for(const [,q] of traje){
    const pts=q[0]==='p'?q[1]:[[q[1]-q[3],q[2]-q[4]],[q[1]+q[3],q[2]+q[4]]];
    assert.ok(pts.every(([x,y])=>x>=x0-.001&&x<=x1+.001&&y>=y0-.001&&y<=0));
  }
}
assert.equal(n(cara.rasgo),3);
assert.ok(n(cara.pelo2)>0,'luz sobre el hocico');
assert.equal(n(nuca.rasgo),0);
for(const dir of [-1,1]){
  const {tonos}=vecinos([oso('panadero',false,dir)]);
  assert.ok(n(tonos.palma)>=8&&n(tonos.pelo2)>=8,'canasta, gorro y bollos del ciclista');
  const bici=svgVecinos([oso('panadero',false,dir)],{marcha:true});
  assert.ok(bici.includes('v-paso-pedal'));
  assert.doesNotMatch(bici,/Infinity|NaN|undefined/);
}
for(const [nombre,tope] of [['latveria',520000],['latveria-mini',8000]]){
  const imagen=await readFile(new URL('../app/static/'+nombre+'.webp',import.meta.url));
  assert.equal(imagen.toString('ascii',8,12),'WEBP');
  assert.ok(imagen.length<tope);
}
console.log('313–314 · la talla y las orejas del disfraz, ambos perfiles de la bicicleta y presupuesto de estampas');
