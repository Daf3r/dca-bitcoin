// Tres montajes del mismo mapa y tamaño. La comparación A/B/A exige el
// defecto en el control con tela y el mismo dibujo tras cerrar y volver a abrir.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';

const archivos=process.argv.slice(2);
assert.equal(archivos.length,3);
const [a,b,v]=archivos.map(f=>JSON.parse(readFileSync(f,'utf8')));
assert.deepEqual(a,v,'No se recuperó el mismo estado al retirar el cambio');
const {mundo,perfil,ancho,alto,vueltas,visibles,inicio,version}=a;
assert(vueltas>=3&&mundo&&version);
assert.equal(a.datos.length,vueltas);
assert.equal(b.datos.length,vueltas);
for(const k of ['mundo','perfil','ancho','alto','vueltas','visibles','inicio','version']){
  assert.deepEqual(a[k],b[k],k);
}
const tela=a.datos[0].tela;
if(mundo==='remiendo')assert(tela);
assert.equal(visibles>0,tela);
for(let i=0;i<vueltas;i++){
  const x=a.datos[i],y=b.datos[i];
  assert(x.llamadas>0&&x.triangulos>0&&/^[a-f0-9]{64}$/.test(x.huella));
  for(const k of ['huella','tela','llamadas','triangulos'])assert.equal(x[k],y[k],k);
  assert.equal(x.tela,tela);
  assert.equal(x.huella,a.datos[0].huella);
  assert.deepEqual(x.bajas,{forma:0,material:0});
  assert.deepEqual(y.bajas,{forma:+tela,material:+tela});
  assert.deepEqual(y.tras,inicio);
  const n=i+1;
  const sin=tela?{...inicio,formas:inicio.formas+n,programas:inicio.programas+1,
    Buffer:inicio.Buffer+4*n,VertexArray:inicio.VertexArray+n,Program:inicio.Program+1}:inicio;
  assert.deepEqual(x.tras,sin);
}
console.log(JSON.stringify({mundo,perfil,version,vueltas,visibles,
  pares:vueltas,pixeles:ancho*alto*vueltas,original:a.datos.at(-1).tras,
  conCierre:b.datos.at(-1).tras,retirada:v.datos.at(-1).tras}));
