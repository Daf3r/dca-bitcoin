import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const files=process.argv.slice(2);
assert(files.length>0);
for(const file of files){
  const r=readFileSync(file,'utf8').trim().split('\n').map(t=>JSON.parse(t));
  const {mundo,version,vueltas,intervalo}=r[0];
  assert.equal(r[0].fase,'madrugadas');
  assert.equal(r.at(-1).fase,'fin-madrugadas');
  const datos=r.filter(q=>q.fase==='corte');
  const vigias=r.filter(q=>q.fase==='estrenos');
  assert.equal(datos.length,1+11*vueltas);
  assert.equal(vigias.length,datos.length-1);
  assert(datos.every(q=>!q.fallos&&!q.remotas&&!q.perdidas&&q.relevos===1&&q.tv&&!q.duerme&&!q.oculta&&q.mapa===mundo));
  let instante=0;
  for(let n=1;n<=vueltas;n++){
    const controles=[];
    for(let k=0;k<=10;k++){
      const i=11*(n-1)+k,registro=datos[i+1],guardia=vigias[i],franja=420+30*k;
      const t=1440*(n-1)+franja;
      assert.equal(guardia.v,n);
      assert.equal(guardia.franja,franja);
      assert.equal(guardia.minuto,t);assert.equal(registro.minuto,t);
      assert.equal(registro.ms,t*60000);assert(registro.cuadros3d>instante);
      assert.deepEqual(registro.gl.formatos,{});
      instante=registro.cuadros3d;
      assert(Number.isFinite(guardia.va)&&guardia.va>=0&&guardia.va<=1);
      controles.push({franja,va:guardia.va,vistas:guardia.vistas,geometrias:registro.geometrias,texturas:registro.texturas,
        programas:registro.programas,formas:registro.formas,materiales:registro.materiales,
        tex:registro.gl.bytes.Texture,buf:registro.gl.bytes.Buffer,
        pieles:guardia.grupos.huesos||{n:0,bytes:0},muestras:guardia.huesos});
    }
    const a=controles[1],b=controles.at(-1);
    const cambio=Object.fromEntries(['geometrias','texturas','programas','formas','materiales','tex','buf'].map(k=>[k,b[k]-a[k]]));
    console.log(JSON.stringify({mundo,version,intervalo,n,cambio,controles}));
  }
}
