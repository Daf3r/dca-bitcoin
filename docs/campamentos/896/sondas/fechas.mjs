// Rechaza registros parciales. No combina controles del mismo instante con pasos de reloj.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const archivos=process.argv.slice(2);
assert(archivos.length);
const mib=n=>Math.round(n*100/2**20)/100;
for(const f of archivos){
  const filas=readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s));
  const {mundo,noches,planes='',version}=filas[0];
  assert(filas[0].fase==='fechas'&&filas.at(-1).fase==='fin-fechas');
  const cortes=filas.filter(v=>v.fase==='corte'),muestras=filas.filter(v=>v.fase==='perfil');
  assert(cortes.length===1+2*noches&&muestras.length===noches);
  for(const q of filas.filter(r=>r.ms!==undefined)){
    assert(q.tv&&!q.duerme&&!q.oculta&&q.relevos===1);
    assert.equal(q.mapa,mundo);
    assert(!q.fallos&&!q.perdidas&&!q.remotas);
    assert(q.ms===q.minuto*60000);
    assert.deepEqual(q.gl.formatos,{});
    if(planes){
      assert(q.planes.guardados>0 && q.planes.guardados<=q.planes.vivos && q.planes.vivos<=q.planes.creados);
      assert(q.planes.guardados<=(planes==='uno'?1:6));
    }
  }
  const resumen=[];
  for(let i=1;i<=noches;i++){
    const a=cortes[i*2-1],b=cortes[i*2],m=muestras[i-1];
    assert.equal(m.noche,i);
    assert.equal(a.minuto,388+1440*(i-1));
    assert.equal(b.minuto,a.minuto+4);
    assert.equal(a.dias,i-1);assert.equal(b.dias,i);
    assert.notEqual(a.fecha,b.fecha);
    assert(a.cuadros3d>cortes[i*2-2].cuadros3d&&b.cuadros3d>a.cuadros3d);
    resumen.push({noche:i,antes:mib(a.js),despues:mib(b.js),incremento:mib(b.js-a.js),externa:mib(b.externa),
      estimacion:mib(m.total),geometrias:b.geometrias,texturas:b.texturas,programas:b.programas,oyentes:b.oyentes,
      planes:b.planes});
  }
  const resultado={mundo,noches,version,intervencion:planes||'ninguna',resumen};
  if(planes==='final'){
    const x=cortes.at(-1),a=filas.find(q=>q.fase==='control-seis'),b=filas.find(q=>q.fase==='control-uno');
    for(const k of ['cuadros3d','minuto','geometrias','texturas','programas','relevos','oyentes']){
      assert.equal(x[k],a[k],k);assert.equal(a[k],b[k],k);
    }
    assert.equal(a.planes.guardados,6);assert.equal(b.planes.guardados,1);
    resultado.control={jsSeis:mib(a.js),jsUno:mib(b.js),caida:mib(a.js-b.js),variacionPrevia:mib(a.js-x.js),
      externa:mib(a.externa-b.externa),antes:a.planes,despues:b.planes};
  }
  console.log(JSON.stringify(resultado));
}
