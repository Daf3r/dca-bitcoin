// Último cuadro, sin adelantar la hora, sin un nuevo dibujo ni otra visita.
import assert from 'node:assert/strict';

export async function cierraAgenda(p,c,observa,ultimo){
  const q=[];
  for(const limite of [6,1]){
    await p.evaluate(n=>plan896.cierraSesion(n),limite);
    await c.send('HeapProfiler.collectGarbage');
    await c.send('HeapProfiler.collectGarbage');
    const h=await c.send('Runtime.getHeapUsage');
    const z=await p.evaluate(()=>{
      const {ms,cuadros3d,planes,geometrias,texturas,programas,gl}=lectura();
      return {ms,cuadros3d,planes,geometrias,texturas,programas,bytes:gl.bytes};
    });
    const reservas=await observa(limite===1);
    for(const k of ['ms','cuadros3d','geometrias','texturas','programas'])assert.equal(z[k],ultimo[k],k);
    assert.deepEqual(z.bytes,ultimo.gl.bytes);
    assert.equal(z.planes.creados,ultimo.planes.creados);
    assert.equal(z.planes.guardados,Math.min(limite,ultimo.planes.guardados));
    q.push({limite,js:h.usedSize,externa:h.backingStorageSize,...z,reservas});
  }
  return q;
}
