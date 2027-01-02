// Inventario auxiliar. Una sola salida por día completo. No compara tiempos o memoria de V8.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const archivos=process.argv.slice(2);
assert(archivos.length);
for (const nombre of archivos) {
  const q=readFileSync(nombre,'utf8').trim().split('\n').map(l=>JSON.parse(l));
  const {mundo,version,minutos,paso}=q[0], cortes=q.filter(x=>x.fase==='corte');
  assert.equal(q[0].fase,'carga');
  assert.equal(minutos,1440);
  assert.equal(q.at(-1).fase,'fin','Falta el final de la sesión');
  assert.equal(q.at(-1).minutos,minutos);
  assert(q.every(x=>x.mundo===mundo&&!x.fallos&&!x.remotas));
  assert.deepEqual(q.filter(x=>x.fase==='avance').map(x=>x.minuto),
    [1,2,3,...Array.from({length:minutos/5},(_,i)=>5*(i+1))]);
  assert.equal(cortes.length,49);
  const tipos=['forma','textura'];
  const pares=d=>tipos.map(t=>d[t]);
  const datos=[];
  for (const [i,c] of cortes.entries()) {
    const p=c.propiedad,previo=cortes[i-1];
    assert(p&&c.mapa===mundo&&c.tv&&!c.duerme&&!c.oculta&&!c.perdidas&&c.relevos===1);
    assert.equal(c.minuto,30*i);
    assert.equal(c.ms,c.minuto*60000);
    assert(c.cuadros3d>(previo?.cuadros3d||0));
    assert.deepEqual(c.gl.formatos,{});
    for(const t of tipos){
      for(const campo of ['altas','bajas','sinObjeto','enUso','fuera','desdeHora']){
        const n=p[campo][t];
        assert(Number.isSafeInteger(n)&&n>=0,campo);
      }
      for(const campo of ['altas','bajas','sinObjeto']){
        assert(p[campo][t]>=(previo?.propiedad[campo][t]||0));
      }
      assert.equal(p.altas[t]-p.bajas[t]-p.sinObjeto[t],p.enUso[t]+p.fuera[t]);
      assert(p.desdeHora[t]<=p.fuera[t]);
      if(c.minuto<60)assert.equal(p.desdeHora[t],0);
    }
    const suma=d=>Object.values(d).reduce((x,y)=>x+y,0);
    assert.equal(suma(p.clases),suma(p.enUso));
    for(const [k,n] of Object.entries(p.nuevos))assert(n>0&&n<=p.clases[k]);
    datos.push([c.minuto,c.geometrias,c.texturas,...pares(p.enUso),...pares(p.fuera),
      ...pares(p.desdeHora),p.nuevos]);
  }
  const fin=cortes.at(-1);
  assert(fin.dias>cortes[0].dias&&fin.fecha!==cortes[0].fecha);
  assert.deepEqual(pares(cortes[0].propiedad.altas),[0,0]);
  assert(fin.propiedad.altas.forma>0&&fin.propiedad.altas.textura>0);
  console.log(JSON.stringify({mundo,version,minutos,paso,final:fin.propiedad,
    columnas:['minuto','formasGL','texturasGL','formasEnUso','texturasEnUso','formasFuera',
      'texturasFuera','formasFuera1h','texturasFuera1h','nuevos'],datos}));
}
