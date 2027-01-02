// Estimación por muestreo de los objetos nuevos que siguen vivos en el hilo de
// la página. Conservar aparte del heap ordinario y de los bytes de WebGL.
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';
const files=process.argv.slice(2);
assert(files.length>0);
for (const file of files){
  const {mundo,paso,version,cortes,agenda}=ventana(file,720);
  const muestras=cortes.filter(c=>c.reservas);
  assert.equal(muestras.length,13);
  const series=new Map();
  function inventario({intervalo,lista,bytes,muestras:n}){
    assert.equal(intervalo,32768);
    assert.equal(lista.reduce((a,b)=>a+b.bytes,0),bytes);
    assert.equal(lista.reduce((a,b)=>a+b.muestras,0),n);
    for(const q of lista){
      const [nombre,linea,columna]=q.sitio;
      assert(nombre==='sin archivo'||/^[A-Za-z0-9_-]{1,65}\.m?js$/.test(nombre));
      assert(Number.isInteger(linea)&&Number.isInteger(columna));
      assert(q.bytes>0&&q.muestras>=1);
    }
    return lista;
  }
  for(const [i,c] of muestras.entries()){
    assert.equal(c.minuto,60*i);
    for(const q of inventario(c.reservas)){
      const clave=q.sitio.join(' ');
      if(!series.has(clave))series.set(clave,{sitio:q.sitio,bytes:Array(13).fill(0),n:Array(13).fill(0)});
      const r=series.get(clave);
      r.bytes[i]+=q.bytes;
      r.n[i]+=q.muestras;
    }
  }
  assert(muestras.at(-1).reservas.muestras>0);
  const tabla=[...series.values()].map(r=>({...r,cambio:r.bytes[12]-r.bytes[3]}))
    .sort((a,b)=>b.cambio-a.cambio);
  const maximos=tabla.toSorted((a,b)=>b.bytes[12]-a.bytes[12]).slice(0,10);
  let efecto;
  if(agenda!==undefined){
    const fin=cortes.at(-1);
    assert.deepEqual(agenda.map(c=>c.limite),[6,1]);
    const sitios=new Map();
    let signo=1;
    for(const a of agenda){
      for(const k of ['ms','cuadros3d','geometrias','texturas','programas'])assert.equal(a[k],fin[k],k);
      assert.deepEqual(a.bytes,fin.gl.bytes);
      assert.equal(a.planes.creados,fin.planes.creados);
      assert.equal(a.planes.guardados,Math.min(a.limite,fin.planes.guardados));
      for(const q of inventario(a.reservas)){
        const k=q.sitio.join(' ');
        sitios.set(k,(sitios.get(k)||0)+signo*q.bytes);
      }
      signo=-1;
    }
    efecto={
      planes:agenda.map(a=>a.planes),heap:agenda.map(a=>a.js),suma:agenda.map(a=>a.reservas.bytes),
      diferencia:agenda[0].js-agenda[1].js,
      menores:[...sitios].filter(([,bytes])=>bytes>0).sort((a,b)=>b[1]-a[1]).slice(0,10)
    };
  }
  console.log(JSON.stringify({mundo,version,paso,intervalo:32768,efecto,
    heap:muestras.map(c=>c.js),suma:muestras.map(c=>c.reservas.bytes),
    n:muestras.map(c=>c.reservas.muestras),sitios:tabla.length,maximos,
    aumentos:tabla.filter(r=>r.cambio>0).slice(0,10)}));
}
