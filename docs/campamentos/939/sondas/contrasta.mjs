// Cada línea contiene un solo mapa. Hay que comparar archivos del mismo reloj y la misma revisión.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

export function cuenta(q){
  const indice=new Map(q.detalles.map(f=>[f.i,f]));
  const pasos=q.detalles.filter(f=>f.vagones.length);
  assert.deepEqual(pasos.flatMap(f=>f.vagones),[0,1,2,3]);
  assert.deepEqual(pasos.flatMap(f=>f.lejos.map(c=>c.i)),[0,1,2,3]);
  const cambio=pasos.flatMap(f=>[f,indice.get(f.i+1)]).filter(Boolean);
  const medidas=pasos.flatMap(f=>f.lejos);
  assert(medidas.every(x=>x.unidas>0),'No había piezas unidas para cada parte del tren');
  const lejos=cambio.flatMap(f=>f.uniones.filter(u=>u.lejos&&!u.prueba));
  const reutilizadas=cambio.flatMap(f=>f.reutilizadas||[]);
  const suma=(datos,k)=>datos.reduce((n,c)=>n+c[k],0);
  return {
    mapa:q.mapa,hz:q.hz,ancho:q.ancho,alto:q.alto,instantes:pasos.map(f=>f.i),
    unidas:suma(medidas,'unidas'),cambiadas:suma(medidas,'cambiadas'),reactivadas:suma(medidas,'reactivadas'),
    reutilizadas:reutilizadas.length,recuperados:suma(reutilizadas,'vertices'),
    uniones:lejos.length,puntos:suma(lejos,'vertices'),partes:suma(lejos,'partes'),
    bytes:q.total.cargados,entregas:q.total.vertices,llamadas:q.total.dibujos,caras:q.total.triangulos,
    maximo:q.total.maximo,picoTri:q.total.picoTri,programas:q.programas,
    transiciones:pasos.map(f=>[f.i,f.cargados,f.vertices,f.G,f.M,f.dibujos,f.triangulos])
  };
}
function serie(rutas){
  const tomas=rutas.map(f=>JSON.parse(readFileSync(f,'utf8')));
  for(const q of tomas){
    assert.equal(q.origen,tomas[0].origen,'No mezclar orígenes del reloj');
    assert.equal(q.cola,tomas[0].cola,'No mezclar relojes de detalle');
    assert(!q.retraso,'El retraso solo sirve para la prueba de causa');
    if(q.cola&&process.env.CUMPLE==='B6'){
      assert.deepEqual(q.entregas,tomas[0].entregas,'Difieren las entregas de detalle');
      assert.deepEqual(q.pintados,tomas[0].pintados,'Difieren las llamadas o los triángulos de un cuadro');
    }
  }
  if(tomas[0].origen&&tomas[0].cola&&process.env.CUMPLE==='B6')
    assert.deepEqual(tomas[0],tomas[2],'Cambió el detalle de la referencia al retirar la intervención');
  const [a,b,v]=tomas.map(cuenta);
  assert(a&&b,'Uso: node contrasta.mjs a.json b.json [retirada.json]');
  for(const k of ['mapa','hz','ancho','alto','instantes','unidas']){
    assert.deepEqual(b[k],a[k],k);
    if(v)assert.deepEqual(v[k],a[k],k);
  }
  assert(a.reactivadas>0 && a.uniones>0,'No se reprodujo el defecto');
  if(v)assert.deepEqual(v,a,'Al retirar la intervención no se reprodujo el control');
  for(const k of ['caras','programas'])assert.equal(b[k],a[k],k);
  for(const k of ['maximo','picoTri'])assert(b[k]<=a[k],k+' aumentó');
  for(const k of ['bytes','entregas'])assert(b[k]<a[k],k+' no disminuyó');
  if(process.env.CUMPLE==='B6'){
    for(const k of ['cambiadas','llamadas','reactivadas','maximo','picoTri'])assert.equal(b[k],a[k],k);
    assert.equal(b.reutilizadas,4);
    assert.equal(b.uniones+b.reutilizadas,a.uniones);
    assert.equal(b.puntos+b.recuperados,a.puntos);
    assert.deepEqual(b.transiciones.map(f=>f.slice(-2)),a.transiciones.map(f=>f.slice(-2)));
  }else{
    assert.equal(b.cambiadas,0,'El montaje cercano alteró piezas de lejos');
    assert.equal(b.uniones,0,'Se repitieron uniones de lejos');
    assert(b.llamadas<a.llamadas);
  }
  const diferencia={};
  for(const k of ['bytes','entregas','llamadas','caras','maximo','picoTri','programas'])diferencia[k]=a[k]-b[k];
  console.log(JSON.stringify({a,b,v,diferencia}));
}
serie(process.argv.slice(2));
