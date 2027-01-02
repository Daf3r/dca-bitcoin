// La tele elige sus propias escenas. Se verifica objeto por objeto. Los
// recuentos globales de dos recorridos naturales no son intercambiables.
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';

const archivos=process.argv.slice(2),tiempo=Number(process.env.MINUTOS||150);
assert.equal(archivos.length,3);
const grupos=archivos.map(f=>ventana(f,tiempo));
const resumen=[];
for(const [i,{mundo,cortes,version,paso,salidas}] of grupos.entries()){
  assert.equal(mundo,'remiendo');
  assert.equal(paso,2000);
  assert.equal(version,grupos[0].version);
  const cuantos=cortes.at(-1).cuerdas;
  assert(cuantos.length>0);
  const fechas=[];
  for(const q of cuantos){
    assert(Number.isSafeInteger(q.entrada)&&Number.isSafeInteger(q.salida));
    assert(q.entrada>=0&&q.salida>q.entrada&&q.salida<=tiempo*60000);
    assert.equal(q.vista,'envivo');
    assert.deepEqual(Object.fromEntries(Object.entries(q.gl).map(([k,v])=>[k,v.bytes])),
      {index:12,position:48,normal:48,uv:32});
    const esperado=i===1?q.salida:null;
    for(const b of [q.forma,q.material,...Object.values(q.gl).map(x=>x.baja)])assert.equal(b,esperado);
    fechas.push([q.entrada,q.salida]);
  }
  for(const c of cortes){
    assert(c.gl.salidas&&Array.isArray(c.cuerdas));
    assert.equal(c.cuerdas.length,cuantos.filter(x=>x.entrada<=c.ms).length);
    for(const [j,q] of c.cuerdas.entries()){
      const ultima=cuantos[j];
      if(ultima.salida<=c.ms)assert.deepEqual(q,ultima);
      else{
        assert.equal(q.entrada,ultima.entrada);
        assert.equal(q.salida,null);
        for(const b of [q.forma,q.material,...Object.values(q.gl).map(x=>x.baja)])assert.equal(b,null);
      }
    }
  }
  const sueltos=salidas.filter(x=>x.plano?.orden===79&&x.plano?.color===0x1f9a72);
  if(i===1)assert.equal(sueltos.length,0);
  resumen.push({version,mundo,paso,tiempo,fechas,
    formas:cuantos.filter(q=>q.forma!==null).length,
    materiales:cuantos.filter(q=>q.material!==null).length,
    bajas:cuantos.flatMap(q=>Object.values(q.gl)).filter(r=>r.baja!==null).length,
    bajasImplicitas:sueltos.map(x=>[x.corte,x.atributo,x.bytes])});
}
console.log(JSON.stringify(resumen));
