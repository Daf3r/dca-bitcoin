// Calendario UTC de los cierres. Un periodo compara cierres separados
// por el mismo número de días, incluso en febrero de un año bisiesto.
import assert from 'node:assert/strict';
import { encuadrar, periodoAnterior, rangoInicial, tramosDePrecio } from '../app/static/intervalos.js';

const serie=Array.from({length:141},(_,i)=>({
  fecha:new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10),
  p:30000+i*50,
}));
const hoy=serie.at(-1).fecha;
assert.deepEqual(rangoInicial(serie,hoy,30),{desde:110,hasta:140});
assert.deepEqual(rangoInicial(serie,hoy,0),{desde:0,hasta:140});
assert.deepEqual(rangoInicial(serie,hoy,365),{desde:0,hasta:140});
assert.equal(rangoInicial([],hoy,0),null);
assert.equal(rangoInicial(serie.slice(0,2),hoy,30),null);
const seleccion={desde:60,hasta:90};
const igual=periodoAnterior(serie,seleccion);
assert.equal(igual.dias,30);
assert.equal(igual.anterior[0].fecha,'2024-01-31');
assert.equal(igual.anterior.at(-1).fecha,'2024-03-01');
assert.equal(igual.anterior.length,31);
assert.equal(igual.variacion,(serie[60].p/serie[30].p-1)*100);
assert.equal(igual.variacionActual,(serie[90].p/serie[60].p-1)*100);
assert.equal(periodoAnterior(serie,{desde:10,hasta:90}),null,'no inventa cierres');
const interrumpida=serie.filter((_,i)=>i!==49&&i!==69);
const conHuecos=periodoAnterior(interrumpida,{desde:59,hasta:88});
assert.ok(conHuecos,'un día intermedio sin cierre no borra los dos periodos');
assert.equal(conHuecos.dias,30);
assert.equal(conHuecos.anterior[0].fecha,igual.anterior[0].fecha);
assert.equal(conHuecos.anterior.at(-1).fecha,igual.anterior.at(-1).fecha);
assert.equal(conHuecos.variacion,igual.variacion);
assert.equal(conHuecos.variacionActual,igual.variacionActual);
assert.equal(conHuecos.anterior.length,30);
assert.equal(conHuecos.huecos,true);
assert.equal(periodoAnterior(serie.toSpliced(30,1),{desde:59,hasta:89}),null,'falta el extremo anterior');

assert.equal(periodoAnterior(serie.toSpliced(41,1,{...serie[41],p:0}),seleccion),null);
assert.equal(periodoAnterior(serie,null),null);
assert.equal(periodoAnterior(serie,{desde:3,hasta:3}),null);
assert.deepEqual(encuadrar(141,seleccion,2,.2),{desde:63,hasta:78});
assert.deepEqual(encuadrar(141,seleccion,2,.2,.8),{desde:54,hasta:69});
assert.deepEqual(encuadrar(141,seleccion,1,0,1),{desde:30,hasta:60});
assert.deepEqual(encuadrar(141,seleccion,.01),{desde:0,hasta:140});
assert.deepEqual(encuadrar(141,{desde:110,hasta:140},2,1),{desde:125,hasta:140});
for(const n of [2,5,10,140,803,3001]) {
  let v={desde:0,hasta:n-1};
  for(let i=0;i<350;i++){
    const nuevo=encuadrar(n,v,.1+(i%43)/17,(i%21)/20,(i%17)/16);
    assert.ok(Number.isInteger(nuevo.desde)&&Number.isInteger(nuevo.hasta));
    assert.ok(nuevo.desde>=0&&nuevo.hasta<n);
    assert.ok(nuevo.hasta-nuevo.desde>=Math.min(n-1,7));
    v=nuevo;
  }
}

// Cada segmento conserva sus bordes incluso al reducir muchos días.
for(const tam of [2,8,100]){
  const tramos=tramosDePrecio(interrumpida,tam);
  assert.deepEqual(tramos.map(t=>[t[0].fecha,t.at(-1).fecha]),
    [[0,48],[50,68],[70,140]].map(([i,j])=>[serie[i].fecha,serie[j].fecha]));
}
assert.deepEqual(tramosDePrecio([],20),[]);
assert.equal(tramosDePrecio(serie,5).length,1);
assert.equal(tramosDePrecio(serie.toSpliced(33,1),5).length,2);

const aislada=serie.slice(0,3).toSpliced(1,1);
assert.deepEqual(tramosDePrecio(aislada,1),[[aislada[0]],[aislada[1]]]);
assert.equal(igual.huecos,false);
assert.equal(periodoAnterior(serie.toSpliced(80,1,serie[79]),seleccion),null,'fechas repetidas');
assert.equal(periodoAnterior(serie.toSpliced(37,1,{...serie[37],p:NaN}),seleccion),null);
assert.equal(periodoAnterior(serie,{desde:-1,hasta:90}),null);
console.log('300 · Intervalos, cierres ausentes y 2100 cambios de encuadre');
