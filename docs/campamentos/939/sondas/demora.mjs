// Referencia, una entrega del mismo ayudante un paso más tarde, retirada.
// Un paso posterior desplaza la cola, sin eliminar respuestas ni cambiar el mapa.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const rutas=process.argv.slice(2);
assert.equal(rutas.length,3,'Usar referencia, demora y retirada');
const [a,b,v]=rutas.map(f=>JSON.parse(readFileSync(f,'utf8')));
for(const q of [a,b,v]){
  assert(q.cola&&q.entregas.length>0);
  assert.equal(q.pintados.length,q.conteo);
  assert.deepEqual(q.entregas.map(p=>p[1]),a.entregas.map(p=>p[1]));
  assert.equal(q.entregas.length,q.ayudante[0].respuestas);
  assert.equal(q.ayudante[0].errores,0);
  assert.equal(q.ayudante[0].pedidos,q.ayudante[0].respuestas);
  assert.equal(q.pintados.reduce((s,x)=>s+x[1],0),q.total.triangulos);
  for(const k of ['mapa','ancho','alto','hz','modo','alAbrir','conteo','programas'])assert.equal(q[k],a[k],k);
}
assert(!a.retraso&&!v.retraso&&b.retraso>0);
for(const k of ['entregas','pintados','total','detalles'])assert.deepEqual(a[k],v[k],k);
const j=a.entregas.findIndex(r=>r[0]===b.retraso);
assert(j>=0);
assert.deepEqual(b.entregas.slice(0,j),a.entregas.slice(0,j));
assert.equal(b.entregas[j][0],b.retraso+1);
for(let i=j;i<b.entregas.length;i++){
 const n=b.entregas[i][0]-a.entregas[i][0];
 assert(n===0||n===1);
}
for(const k of ['cargados','vertices','dibujos','maximo','picoTri'])assert.equal(a.total[k],b.total[k],k);
const cambios=[];
for(const [i,[llamadas,t]] of b.pintados.entries()){
 const q=a.pintados[i];
 assert.equal(llamadas,q[0]);
 if(t!==q[1])cambios.push([i+1,t-q[1]]);
}
assert(cambios.length>0&&cambios[0][0]>b.retraso);
const diferencia=b.total.triangulos-a.total.triangulos;
assert.equal(cambios.reduce((s,p)=>s+p[1],0),diferencia);
console.log(JSON.stringify({mapa:a.mapa,respuesta:a.entregas[j][1],
 de:a.entregas[j][0],a:b.entregas[j][0],diferencia,cambios}));
