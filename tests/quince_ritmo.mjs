// La semana de referencia y el máximo del mes son fechas de calendario.
// Los huecos, el 29 de febrero y las correcciones de precio también cuentan.
import assert from 'node:assert/strict';
import {animosDeSerie, sumarDias} from '../app/static/lib.js';

const origen='2023-11-29';
const serie=Array.from({length:431},(_,i)=>[sumarDias(origen,i),10+Math.floor(100*Math.abs(Math.sin(i*.513)))])
  .filter(([,p],i)=>i%6!==3 && (i<180 || i>220) && p>0).reverse();
serie.push(['2024-02-29',248],['2024-02-29',367],['2024-03-02',0]);
const precios=new Map(serie.filter(([,v])=>v>0)), esperado=[];
for(const fecha of [...precios.keys()].sort()){
  const v=precios.get(fecha),antes=precios.get(sumarDias(fecha,-7));
  if(!antes)continue;
  const max=Math.max(...Array.from({length:30},(_,i)=>precios.get(sumarDias(fecha,-i))||0));
  esperado.push([fecha,(v/antes-1)*100,(1-v/max)*100]);
}

let fechas=0,real;
const Fecha=globalThis.Date;
try{
  globalThis.Date=class extends Fecha{
    constructor(...args){super(...args);fechas++;}
  };
  real=animosDeSerie(serie);
}finally{globalThis.Date=Fecha;}
assert.deepEqual(real.map(r=>[r.fecha,r.sem,r.dist]),esperado);
assert.ok(fechas<=precios.size*2,`${fechas} fechas creadas al leer ${precios.size} cierres`);
console.log('333 · Ventana mensual con huecos, precios corregidos y año bisiesto',fechas,precios.size);
